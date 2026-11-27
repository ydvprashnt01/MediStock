package com.medistock.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class TopMedicineDTO {
    private Long id;
    private String name;
    private String dosageForm;
    private Long totalQuantitySold;
    private BigDecimal totalRevenue;
    private BigDecimal totalProfit;
}
