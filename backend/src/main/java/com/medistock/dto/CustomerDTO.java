package com.medistock.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CustomerDTO {
    private Long id;

    @NotBlank(message = "Customer name is required")
    private String name;

    private String mobileNumber;
    private String email;
    private String address;

    @Builder.Default
    private BigDecimal totalPurchases = BigDecimal.ZERO;

    private Integer purchaseCount;
    private LocalDateTime createdAt;
}
