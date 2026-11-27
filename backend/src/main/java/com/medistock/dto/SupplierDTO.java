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
public class SupplierDTO {
    private Long id;

    @NotBlank(message = "Supplier name is required")
    private String name;

    private String contactPerson;

    @NotBlank(message = "Contact number is required")
    private String contactNumber;

    private String email;
    private String address;
    private String gstNumber;
    private String drugLicenceNumber;

    @Builder.Default
    private BigDecimal balanceDue = BigDecimal.ZERO;

    private Integer purchaseCount;
    private LocalDateTime createdAt;
}
