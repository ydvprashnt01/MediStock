package com.medistock.service;

import com.medistock.dto.SaleItemRequest;
import com.medistock.dto.SaleRequest;
import com.medistock.dto.SaleResponseDTO;
import com.medistock.entity.*;
import com.medistock.exception.BadRequestException;
import com.medistock.exception.InsufficientStockException;
import com.medistock.exception.ResourceNotFoundException;
import com.medistock.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class SaleService {

    private final SaleRepository saleRepository;
    private final SaleItemRepository saleItemRepository;
    private final BatchRepository batchRepository;
    private final MedicineRepository medicineRepository;
    private final CustomerRepository customerRepository;

    @Transactional(readOnly = true)
    public List<SaleResponseDTO> getSales(LocalDate startDate, LocalDate endDate, String paymentMethod) {
        String cleanPayment = (paymentMethod != null && !paymentMethod.trim().isEmpty() && !paymentMethod.equalsIgnoreCase("ALL")) ? paymentMethod.trim() : null;
        List<Sale> sales = saleRepository.findSalesFiltered(startDate, endDate, cleanPayment);
        return sales.stream().map(this::mapToDTO).collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<SaleResponseDTO> getRecentSales(int limit) {
        List<Sale> sales = saleRepository.findRecentSales(PageRequest.of(0, limit > 0 ? limit : 10));
        return sales.stream().map(this::mapToDTO).collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public SaleResponseDTO getSaleById(Long id) {
        Sale sale = saleRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Sale not found with id: " + id));
        return mapToDTO(sale);
    }

    @Transactional(readOnly = true)
    public SaleResponseDTO getSaleByInvoiceNumber(String invoiceNumber) {
        Sale sale = saleRepository.findByInvoiceNumber(invoiceNumber)
                .orElseThrow(() -> new ResourceNotFoundException("Sale not found with invoice number: " + invoiceNumber));
        return mapToDTO(sale);
    }

    @Transactional
    public SaleResponseDTO createSale(SaleRequest request) {
        LocalDate today = LocalDate.now();

        Customer customer = null;
        if (request.getCustomerId() != null) {
            customer = customerRepository.findById(request.getCustomerId()).orElse(null);
        } else if (request.getCustomerPhone() != null && !request.getCustomerPhone().trim().isEmpty()) {
            customer = customerRepository.findByMobileNumber(request.getCustomerPhone().trim()).orElse(null);
            if (customer == null && request.getCustomerName() != null && !request.getCustomerName().trim().isEmpty()) {
                // Auto create customer record for recurring tracking
                customer = Customer.builder()
                        .name(request.getCustomerName().trim())
                        .mobileNumber(request.getCustomerPhone().trim())
                        .totalPurchases(BigDecimal.ZERO)
                        .build();
                customer = customerRepository.save(customer);
            }
        }

        String invoiceNumber = generateInvoiceNumber();

        BigDecimal subtotal = BigDecimal.ZERO;
        BigDecimal totalProfit = BigDecimal.ZERO;

        Sale sale = Sale.builder()
                .invoiceNumber(invoiceNumber)
                .customer(customer)
                .customerName(customer != null ? customer.getName() : request.getCustomerName())
                .customerPhone(customer != null ? customer.getMobileNumber() : request.getCustomerPhone())
                .doctorName(request.getDoctorName())
                .saleDate(today)
                .subtotal(BigDecimal.ZERO)
                .discountAmount(request.getDiscountAmount() != null ? request.getDiscountAmount() : BigDecimal.ZERO)
                .taxAmount(request.getTaxAmount() != null ? request.getTaxAmount() : BigDecimal.ZERO)
                .totalAmount(BigDecimal.ZERO)
                .totalProfit(BigDecimal.ZERO)
                .paymentMethod(request.getPaymentMethod() != null ? request.getPaymentMethod().toUpperCase() : "CASH")
                .paymentStatus("PAID")
                .notes(request.getNotes())
                .items(new ArrayList<>())
                .build();

        Sale savedSale = saleRepository.save(sale);

        for (SaleItemRequest itemReq : request.getItems()) {
            Batch batch = batchRepository.findById(itemReq.getBatchId())
                    .orElseThrow(() -> new ResourceNotFoundException("Batch not found with id: " + itemReq.getBatchId()));

            Medicine medicine = medicineRepository.findById(itemReq.getMedicineId())
                    .orElseThrow(() -> new ResourceNotFoundException("Medicine not found with id: " + itemReq.getMedicineId()));

            // 1. Validate Expiry
            if (batch.getExpiryDate().isBefore(today)) {
                throw new BadRequestException("BLOCKED: Batch " + batch.getBatchNumber() + " for " + medicine.getName() + " expired on " + batch.getExpiryDate());
            }

            // 2. Validate Stock
            if (batch.getQuantity() < itemReq.getQuantity()) {
                throw new InsufficientStockException("Insufficient stock for " + medicine.getName() + " (Batch " + batch.getBatchNumber() + "). Available: " + batch.getQuantity() + ", requested: " + itemReq.getQuantity());
            }

            // 3. Validate Selling Price <= MRP
            if (itemReq.getUnitPrice().compareTo(batch.getMrp()) > 0) {
                throw new BadRequestException("Selling price (" + itemReq.getUnitPrice() + ") cannot exceed MRP (" + batch.getMrp() + ") for " + medicine.getName());
            }

            // 4. Reduce Batch Inventory
            batch.setQuantity(batch.getQuantity() - itemReq.getQuantity());
            batch.updateStatus();
            batchRepository.save(batch);

            // 5. Calculate Line Financials
            BigDecimal itemDiscount = itemReq.getDiscount() != null ? itemReq.getDiscount() : BigDecimal.ZERO;
            BigDecimal lineTotal = itemReq.getUnitPrice().multiply(BigDecimal.valueOf(itemReq.getQuantity())).subtract(itemDiscount);
            if (lineTotal.compareTo(BigDecimal.ZERO) < 0) {
                lineTotal = BigDecimal.ZERO;
            }

            // Profit = Selling Amount - Purchase Cost
            BigDecimal lineCost = batch.getPurchasePrice().multiply(BigDecimal.valueOf(itemReq.getQuantity()));
            BigDecimal lineProfit = lineTotal.subtract(lineCost);

            subtotal = subtotal.add(lineTotal);
            totalProfit = totalProfit.add(lineProfit);

            SaleItem saleItem = SaleItem.builder()
                    .sale(savedSale)
                    .medicine(medicine)
                    .batch(batch)
                    .quantity(itemReq.getQuantity())
                    .unitPrice(itemReq.getUnitPrice())
                    .purchaseCost(batch.getPurchasePrice())
                    .mrp(batch.getMrp())
                    .discount(itemDiscount)
                    .totalPrice(lineTotal)
                    .profit(lineProfit)
                    .build();

            savedSale.getItems().add(saleItem);
        }

        BigDecimal discount = request.getDiscountAmount() != null ? request.getDiscountAmount() : BigDecimal.ZERO;
        BigDecimal tax = request.getTaxAmount() != null ? request.getTaxAmount() : BigDecimal.ZERO;

        BigDecimal totalAmount = subtotal.subtract(discount).add(tax);
        if (totalAmount.compareTo(BigDecimal.ZERO) < 0) {
            totalAmount = BigDecimal.ZERO;
        }

        // Net profit from this sale adjusted for overall order discount
        BigDecimal finalSaleProfit = totalProfit.subtract(discount);

        savedSale.setSubtotal(subtotal);
        savedSale.setTotalAmount(totalAmount);
        savedSale.setTotalProfit(finalSaleProfit);

        if (customer != null) {
            customer.setTotalPurchases(customer.getTotalPurchases().add(totalAmount));
            customerRepository.save(customer);
        }

        Sale finalSaved = saleRepository.save(savedSale);
        return mapToDTO(finalSaved);
    }

    private String generateInvoiceNumber() {
        String dateStr = LocalDate.now().format(DateTimeFormatter.ofPattern("yyyyMMdd"));
        String shortId = UUID.randomUUID().toString().substring(0, 4).toUpperCase();
        return "INV-" + dateStr + "-" + shortId;
    }

    public SaleResponseDTO mapToDTO(Sale sale) {
        List<SaleResponseDTO.SaleItemResponseDTO> itemDTOs = sale.getItems().stream()
                .map(item -> SaleResponseDTO.SaleItemResponseDTO.builder()
                        .id(item.getId())
                        .medicineId(item.getMedicine().getId())
                        .medicineName(item.getMedicine().getName())
                        .genericName(item.getMedicine().getGenericName())
                        .dosageForm(item.getMedicine().getDosageForm())
                        .batchId(item.getBatch().getId())
                        .batchNumber(item.getBatch().getBatchNumber())
                        .expiryDate(item.getBatch().getExpiryDate())
                        .quantity(item.getQuantity())
                        .unitPrice(item.getUnitPrice())
                        .mrp(item.getMrp())
                        .discount(item.getDiscount())
                        .totalPrice(item.getTotalPrice())
                        .profit(item.getProfit())
                        .build())
                .collect(Collectors.toList());

        return SaleResponseDTO.builder()
                .id(sale.getId())
                .invoiceNumber(sale.getInvoiceNumber())
                .customerId(sale.getCustomer() != null ? sale.getCustomer().getId() : null)
                .customerName(sale.getCustomerName() != null ? sale.getCustomerName() : "Walk-in Customer")
                .customerPhone(sale.getCustomerPhone())
                .doctorName(sale.getDoctorName())
                .saleDate(sale.getSaleDate())
                .subtotal(sale.getSubtotal())
                .discountAmount(sale.getDiscountAmount())
                .taxAmount(sale.getTaxAmount())
                .totalAmount(sale.getTotalAmount())
                .totalProfit(sale.getTotalProfit())
                .paymentMethod(sale.getPaymentMethod())
                .paymentStatus(sale.getPaymentStatus())
                .notes(sale.getNotes())
                .totalItems(sale.getItems().size())
                .items(itemDTOs)
                .createdAt(sale.getCreatedAt())
                .build();
    }
}
