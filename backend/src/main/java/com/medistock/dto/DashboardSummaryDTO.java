package com.medistock.dto;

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
public class DashboardSummaryDTO {
    // Today's metrics
    private BigDecimal todaySales;
    private BigDecimal todayProfit;
    private BigDecimal todayNetProfit;
    private Integer todaySalesCount;

    // Monthly metrics
    private BigDecimal monthlyRevenue;
    private BigDecimal monthlyProfit;
    private BigDecimal monthlyExpenses;
    private BigDecimal monthlyNetProfit;

    // Inventory metrics
    private Long totalMedicines;
    private BigDecimal totalInventoryValue;
    private BigDecimal totalRetailValue;
    private Integer lowStockCount;
    private Integer expiringCount;
    private Integer expiredCount;
    private BigDecimal expiredLossValue;

    // Entity counts
    private Long totalSuppliers;
    private BigDecimal pendingSupplierBalance;
    private Long totalCustomers;

    // Recent items & charts
    private List<SaleResponseDTO> recentSales;
    private List<TopMedicineDTO> topSellingMedicines;
    private List<SalesChartDTO> salesChart;
    private List<BatchDTO> lowStockMedicines;
    private List<BatchDTO> expiringMedicines;
    private List<BatchDTO> expiredMedicines;
}
