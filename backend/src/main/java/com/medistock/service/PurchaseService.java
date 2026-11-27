package com.medistock.service;

import com.medistock.dto.PurchaseItemRequest;
import com.medistock.dto.PurchaseRequest;
import com.medistock.dto.PurchaseResponseDTO;
import com.medistock.entity.*;
import com.medistock.exception.BadRequestException;
import com.medistock.exception.ResourceNotFoundException;
import com.medistock.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class PurchaseService {

    private final PurchaseRepository purchaseRepository;
    private final PurchaseItemRepository purchaseItemRepository;
    private final SupplierRepository supplierRepository;
    private final MedicineRepository medicineRepository;
    private final BatchRepository batchRepository;

    @Transactional(readOnly = true)
    public List<PurchaseResponseDTO> getPurchases(Long supplierId, LocalDate startDate, LocalDate endDate) {
        List<Purchase> purchases = purchaseRepository.findPurchasesFiltered(supplierId, startDate, endDate);
        return purchases.stream().map(this::mapToDTO).collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public PurchaseResponseDTO getPurchaseById(Long id) {
        Purchase purchase = purchaseRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Purchase not found with id: " + id));
        return mapToDTO(purchase);
    }

    @Transactional
    public PurchaseResponseDTO createPurchase(PurchaseRequest request) {
        Supplier supplier = supplierRepository.findById(request.getSupplierId())
                .orElseThrow(() -> new ResourceNotFoundException("Supplier not found with id: " + request.getSupplierId()));

        if (purchaseRepository.findByInvoiceNumber(request.getInvoiceNumber().trim()).isPresent()) {
            throw new BadRequestException("Purchase with invoice number '" + request.getInvoiceNumber() + "' already exists");
        }

        BigDecimal calculatedTotal = BigDecimal.ZERO;
        for (PurchaseItemRequest item : request.getItems()) {
            // Validation: selling price must never exceed MRP
            if (item.getSellingPrice().compareTo(item.getMrp()) > 0) {
                throw new BadRequestException("Selling price (" + item.getSellingPrice() + ") cannot exceed MRP (" + item.getMrp() + ")");
            }
            if (item.getExpiryDate().isBefore(LocalDate.now())) {
                throw new BadRequestException("Cannot purchase expired medicine with batch " + item.getBatchNumber());
            }

            BigDecimal itemTotal = item.getPurchaseRate().multiply(BigDecimal.valueOf(item.getQuantity()));
            calculatedTotal = calculatedTotal.add(itemTotal);
        }

        BigDecimal paidAmount = request.getPaidAmount() != null ? request.getPaidAmount() : calculatedTotal;
        String paymentStatus = request.getPaymentStatus();
        if (paymentStatus == null) {
            if (paidAmount.compareTo(calculatedTotal) >= 0) {
                paymentStatus = "PAID";
            } else if (paidAmount.compareTo(BigDecimal.ZERO) > 0) {
                paymentStatus = "PARTIAL";
            } else {
                paymentStatus = "PENDING";
            }
        }

        Purchase purchase = Purchase.builder()
                .supplier(supplier)
                .invoiceNumber(request.getInvoiceNumber().trim())
                .purchaseDate(request.getPurchaseDate())
                .totalAmount(calculatedTotal)
                .paidAmount(paidAmount)
                .paymentStatus(paymentStatus)
                .paymentMethod(request.getPaymentMethod() != null ? request.getPaymentMethod() : "BANK_TRANSFER")
                .notes(request.getNotes())
                .items(new ArrayList<>())
                .build();

        Purchase savedPurchase = purchaseRepository.save(purchase);

        for (PurchaseItemRequest itemReq : request.getItems()) {
            Medicine medicine = medicineRepository.findById(itemReq.getMedicineId())
                    .orElseThrow(() -> new ResourceNotFoundException("Medicine not found with id: " + itemReq.getMedicineId()));

            BigDecimal itemTotal = itemReq.getPurchaseRate().multiply(BigDecimal.valueOf(itemReq.getQuantity()));

            // Update or create batch
            Optional<Batch> existingBatchOpt = batchRepository.findByMedicineIdAndBatchNumber(
                    medicine.getId(), itemReq.getBatchNumber().trim()
            );

            Batch batch;
            if (existingBatchOpt.isPresent()) {
                batch = existingBatchOpt.get();
                batch.setQuantity(batch.getQuantity() + itemReq.getQuantity());
                batch.setPurchasePrice(itemReq.getPurchaseRate());
                batch.setMrp(itemReq.getMrp());
                batch.setSellingPrice(itemReq.getSellingPrice());
                batch.setExpiryDate(itemReq.getExpiryDate());
                batch.updateStatus();
            } else {
                batch = Batch.builder()
                        .medicine(medicine)
                        .batchNumber(itemReq.getBatchNumber().trim())
                        .expiryDate(itemReq.getExpiryDate())
                        .quantity(itemReq.getQuantity())
                        .purchasePrice(itemReq.getPurchaseRate())
                        .mrp(itemReq.getMrp())
                        .sellingPrice(itemReq.getSellingPrice())
                        .supplier(supplier)
                        .status("ACTIVE")
                        .build();
            }
            batchRepository.save(batch);

            // Update medicine MRP if needed
            if (medicine.getMrp() == null || medicine.getMrp().compareTo(itemReq.getMrp()) != 0) {
                medicine.setMrp(itemReq.getMrp());
                medicineRepository.save(medicine);
            }

            // Create purchase item
            PurchaseItem purchaseItem = PurchaseItem.builder()
                    .purchase(savedPurchase)
                    .medicine(medicine)
                    .batchNumber(itemReq.getBatchNumber().trim())
                    .expiryDate(itemReq.getExpiryDate())
                    .quantity(itemReq.getQuantity())
                    .purchaseRate(itemReq.getPurchaseRate())
                    .mrp(itemReq.getMrp())
                    .sellingPrice(itemReq.getSellingPrice())
                    .totalAmount(itemTotal)
                    .build();

            savedPurchase.getItems().add(purchaseItem);
        }

        // Update supplier balance if pending payment
        BigDecimal unpaid = calculatedTotal.subtract(paidAmount);
        if (unpaid.compareTo(BigDecimal.ZERO) > 0) {
            supplier.setBalanceDue(supplier.getBalanceDue().add(unpaid));
            supplierRepository.save(supplier);
        }

        Purchase finalSaved = purchaseRepository.save(savedPurchase);
        return mapToDTO(finalSaved);
    }

    public PurchaseResponseDTO mapToDTO(Purchase purchase) {
        BigDecimal balance = purchase.getTotalAmount().subtract(
                purchase.getPaidAmount() != null ? purchase.getPaidAmount() : BigDecimal.ZERO
        );

        List<PurchaseResponseDTO.PurchaseItemResponseDTO> itemDTOs = purchase.getItems().stream()
                .map(item -> PurchaseResponseDTO.PurchaseItemResponseDTO.builder()
                        .id(item.getId())
                        .medicineId(item.getMedicine().getId())
                        .medicineName(item.getMedicine().getName())
                        .dosageForm(item.getMedicine().getDosageForm())
                        .batchNumber(item.getBatchNumber())
                        .expiryDate(item.getExpiryDate())
                        .quantity(item.getQuantity())
                        .purchaseRate(item.getPurchaseRate())
                        .mrp(item.getMrp())
                        .sellingPrice(item.getSellingPrice())
                        .totalAmount(item.getTotalAmount())
                        .build())
                .collect(Collectors.toList());

        return PurchaseResponseDTO.builder()
                .id(purchase.getId())
                .supplierId(purchase.getSupplier().getId())
                .supplierName(purchase.getSupplier().getName())
                .invoiceNumber(purchase.getInvoiceNumber())
                .purchaseDate(purchase.getPurchaseDate())
                .totalAmount(purchase.getTotalAmount())
                .paidAmount(purchase.getPaidAmount())
                .balanceDue(balance.compareTo(BigDecimal.ZERO) > 0 ? balance : BigDecimal.ZERO)
                .paymentStatus(purchase.getPaymentStatus())
                .paymentMethod(purchase.getPaymentMethod())
                .notes(purchase.getNotes())
                .totalItems(purchase.getItems().size())
                .items(itemDTOs)
                .createdAt(purchase.getCreatedAt())
                .build();
    }
}
