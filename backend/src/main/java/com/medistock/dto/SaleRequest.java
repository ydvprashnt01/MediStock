package com.medistock.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class SaleRequest {
    private Long customerId;
    private String customerName;
    private String customerPhone;
    private String doctorName;

    @NotBlank(message = "Payment method is required (CASH, UPI, CARD)")
    private String paymentMethod;

    @Builder.Default
    private BigDecimal discountAmount = BigDecimal.ZERO;

    @Builder.Default
    private BigDecimal taxAmount = BigDecimal.ZERO;

    private String notes;

    @NotEmpty(message = "Sale must contain at least one medicine item")
    @Valid
    private List<SaleItemRequest> items;
}
