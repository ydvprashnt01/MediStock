package com.medistock.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ReportSummaryDTO {
    private String period; // daily, weekly, monthly, yearly, custom
    private String startDate;
    private String endDate;

    // Financial Overview
    private BigDecimal totalSales;
    private BigDecimal totalGrossProfit;
    private BigDecimal totalExpenses;
    private BigDecimal netProfit;
    private BigDecimal totalPurchases;
    private BigDecimal currentInventoryValuation;
    private BigDecimal expiredStockLoss;

    // Breakdowns
    private List<SalesChartDTO> salesTrend;
    private List<TopMedicineDTO> medicineProfits;
    private Map<String, BigDecimal> expensesByCategory;
    private Map<String, BigDecimal> salesByPaymentMethod;
}
