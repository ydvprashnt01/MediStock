package com.medistock.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class SalesChartDTO {
    private LocalDate date;
    private String label; // "Mon", "15 Nov", etc.
    private BigDecimal sales;
    private BigDecimal profit;
    private BigDecimal expenses;
}
