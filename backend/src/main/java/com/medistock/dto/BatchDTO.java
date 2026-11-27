package com.medistock.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class BatchDTO {
    private Long id;
    private Long medicineId;
    private String medicineName;
    private String genericName;
    private String dosageForm;
    private String batchNumber;
    private LocalDate expiryDate;
    private Integer quantity;
    private BigDecimal purchasePrice;
    private BigDecimal mrp;
    private BigDecimal sellingPrice;
    private Long supplierId;
    private String supplierName;
    private String status; // ACTIVE, EXPIRED, OUT_OF_STOCK
    private Long daysUntilExpiry;
    private Boolean isExpiringSoon;
    private Boolean isExpired;
    private BigDecimal totalValue; // quantity * purchasePrice
    private LocalDateTime createdAt;
}
