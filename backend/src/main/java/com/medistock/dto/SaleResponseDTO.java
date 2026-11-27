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
public class SaleResponseDTO {
    private Long id;
    private String invoiceNumber;
    private Long customerId;
    private String customerName;
    private String customerPhone;
    private String doctorName;
    private LocalDate saleDate;
    private BigDecimal subtotal;
    private BigDecimal discountAmount;
    private BigDecimal taxAmount;
    private BigDecimal totalAmount;
    private BigDecimal totalProfit;
    private String paymentMethod;
    private String paymentStatus;
    private String notes;
    private Integer totalItems;
    private List<SaleItemResponseDTO> items;
    private LocalDateTime createdAt;

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class SaleItemResponseDTO {
        private Long id;
        private Long medicineId;
        private String medicineName;
        private String genericName;
        private String dosageForm;
        private Long batchId;
        private String batchNumber;
        private LocalDate expiryDate;
        private Integer quantity;
        private BigDecimal unitPrice;
        private BigDecimal mrp;
        private BigDecimal discount;
        private BigDecimal totalPrice;
        private BigDecimal profit;
    }
}
