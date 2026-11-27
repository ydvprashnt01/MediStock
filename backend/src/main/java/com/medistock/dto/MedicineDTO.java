package com.medistock.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;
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
public class MedicineDTO {
    private Long id;

    @NotBlank(message = "Medicine name is required")
    private String name;

    private String genericName;

    private Long categoryId;
    private String categoryName;

    private String manufacturer;
    private String dosageForm; // Tablet, Syrup, Capsule, etc.
    private String strength; // 500mg, 650mg, etc.
    private String barcode;

    @NotNull(message = "MRP is required")
    @PositiveOrZero(message = "MRP must be positive or zero")
    private BigDecimal mrp;

    @NotNull(message = "Minimum stock threshold is required")
    @PositiveOrZero(message = "Minimum stock must be positive or zero")
    private Integer minStock;

    @Builder.Default
    private Boolean prescriptionRequired = false;

    @Builder.Default
    private String status = "ACTIVE";

    // Computed stock information
    @Builder.Default
    private Integer totalStock = 0;

    @Builder.Default
    private Integer batchCount = 0;

    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
