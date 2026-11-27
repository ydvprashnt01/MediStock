package com.medistock.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PurchaseResponseDTO {
    private Long id;
    private Long supplierId;
    private String supplierName;
    private String invoiceNumber;
    private LocalDate purchaseDate;
    private BigDecimal totalAmount;
    private BigDecimal paidAmount;
    private BigDecimal balanceDue;
    private String paymentStatus;
    private String paymentMethod;
    private String notes;
    private Integer totalItems;
    private List<PurchaseItemResponseDTO> items;
    private LocalDateTime createdAt;

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class PurchaseItemResponseDTO {
        private Long id;
        private Long medicineId;
        private String medicineName;
        private String dosageForm;
        private String batchNumber;
        private LocalDate expiryDate;
        private Integer quantity;
        private BigDecimal purchaseRate;
        private BigDecimal mrp;
        private BigDecimal sellingPrice;
        private BigDecimal totalAmount;
    }
}
