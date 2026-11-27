package com.medistock.service;

import com.medistock.dto.BatchDTO;
import com.medistock.dto.StockAdjustmentRequest;
import com.medistock.entity.Batch;
import com.medistock.entity.Medicine;
import com.medistock.entity.StockAdjustment;
import com.medistock.exception.BadRequestException;
import com.medistock.exception.ResourceNotFoundException;
import com.medistock.repository.BatchRepository;
import com.medistock.repository.MedicineRepository;
import com.medistock.repository.StockAdjustmentRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class InventoryService {

    private final BatchRepository batchRepository;
    private final MedicineRepository medicineRepository;
    private final StockAdjustmentRepository stockAdjustmentRepository;

    @Transactional(readOnly = true)
    public List<BatchDTO> getBatches(Long medicineId, String status) {
        String cleanStatus = (status != null && !status.trim().isEmpty() && !status.equalsIgnoreCase("ALL")) ? status.trim() : null;
        List<Batch> batches = batchRepository.findBatchesFiltered(medicineId, cleanStatus);
        LocalDate today = LocalDate.now();

        return batches.stream()
                .map(b -> mapToDTO(b, today))
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<BatchDTO> getFefoBatches(Long medicineId) {
        LocalDate today = LocalDate.now();
        List<Batch> batches = batchRepository.findFefoBatches(medicineId, today);
        return batches.stream()
                .map(b -> mapToDTO(b, today))
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<BatchDTO> getExpiringSoonBatches(int days) {
        LocalDate today = LocalDate.now();
        LocalDate threshold = today.plusDays(days > 0 ? days : 60);
        List<Batch> batches = batchRepository.findExpiringSoonBatches(today, threshold);
        return batches.stream()
                .map(b -> mapToDTO(b, today))
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<BatchDTO> getExpiredBatches() {
        LocalDate today = LocalDate.now();
        List<Batch> batches = batchRepository.findExpiredBatchesWithStock(today);
        return batches.stream()
                .map(b -> mapToDTO(b, today))
                .collect(Collectors.toList());
    }

    @Transactional
    public BatchDTO adjustStock(StockAdjustmentRequest request) {
        Batch batch = batchRepository.findById(request.getBatchId())
                .orElseThrow(() -> new ResourceNotFoundException("Batch not found with id: " + request.getBatchId()));

        Medicine medicine = medicineRepository.findById(request.getMedicineId())
                .orElseThrow(() -> new ResourceNotFoundException("Medicine not found with id: " + request.getMedicineId()));

        if (!batch.getMedicine().getId().equals(medicine.getId())) {
            throw new BadRequestException("Batch " + batch.getBatchNumber() + " does not belong to medicine " + medicine.getName());
        }

        int currentQty = batch.getQuantity();
        int adjustQty = request.getQuantity();
        String type = request.getAdjustmentType().toUpperCase();

        int newQty = currentQty;
        if ("ADDITION".equals(type) || "CORRECTION_ADD".equals(type)) {
            newQty = currentQty + adjustQty;
        } else if ("REDUCTION".equals(type) || "DAMAGE".equals(type) || "EXPIRY".equals(type) || "CORRECTION_SUB".equals(type)) {
            if (currentQty < adjustQty) {
                throw new BadRequestException("Cannot reduce " + adjustQty + " units; available quantity is " + currentQty);
            }
            newQty = currentQty - adjustQty;
        } else {
            throw new BadRequestException("Invalid adjustment type: " + type);
        }

        batch.setQuantity(newQty);
        batch.updateStatus();
        Batch savedBatch = batchRepository.save(batch);

        StockAdjustment adjustment = StockAdjustment.builder()
                .medicine(medicine)
                .batch(batch)
                .adjustmentType(type)
                .quantity(adjustQty)
                .reason(request.getReason())
                .adjustedBy(request.getAdjustedBy() != null ? request.getAdjustedBy() : "Store Owner")
                .build();
        stockAdjustmentRepository.save(adjustment);

        return mapToDTO(savedBatch, LocalDate.now());
    }

    @Transactional(readOnly = true)
    public List<StockAdjustment> getAdjustmentHistory(Long medicineId) {
        if (medicineId != null) {
            return stockAdjustmentRepository.findByMedicineIdOrderByCreatedAtDesc(medicineId);
        }
        return stockAdjustmentRepository.findAllByOrderByCreatedAtDesc();
    }

    public BatchDTO mapToDTO(Batch batch, LocalDate today) {
        long daysUntilExpiry = ChronoUnit.DAYS.between(today, batch.getExpiryDate());
        boolean isExpired = batch.getExpiryDate().isBefore(today);
        boolean isExpiringSoon = !isExpired && daysUntilExpiry <= 60;
        BigDecimal totalVal = batch.getPurchasePrice().multiply(BigDecimal.valueOf(batch.getQuantity()));

        return BatchDTO.builder()
                .id(batch.getId())
                .medicineId(batch.getMedicine().getId())
                .medicineName(batch.getMedicine().getName())
                .genericName(batch.getMedicine().getGenericName())
                .dosageForm(batch.getMedicine().getDosageForm())
                .batchNumber(batch.getBatchNumber())
                .expiryDate(batch.getExpiryDate())
                .quantity(batch.getQuantity())
                .purchasePrice(batch.getPurchasePrice())
                .mrp(batch.getMrp())
                .sellingPrice(batch.getSellingPrice())
                .supplierId(batch.getSupplier() != null ? batch.getSupplier().getId() : null)
                .supplierName(batch.getSupplier() != null ? batch.getSupplier().getName() : "Direct / Initial")
                .status(batch.getStatus())
                .daysUntilExpiry(daysUntilExpiry)
                .isExpiringSoon(isExpiringSoon)
                .isExpired(isExpired)
                .totalValue(totalVal)
                .createdAt(batch.getCreatedAt())
                .build();
    }
}
