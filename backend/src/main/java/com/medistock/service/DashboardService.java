package com.medistock.service;

import com.medistock.dto.*;
import com.medistock.entity.Batch;
import com.medistock.entity.Medicine;
import com.medistock.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.time.temporal.TemporalAdjusters;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class DashboardService {

    private final SaleRepository saleRepository;
    private final SaleItemRepository saleItemRepository;
    private final MedicineRepository medicineRepository;
    private final BatchRepository batchRepository;
    private final SupplierRepository supplierRepository;
    private final CustomerRepository customerRepository;
    private final ExpenseRepository expenseRepository;
    private final SaleService saleService;
    private final InventoryService inventoryService;

    @Transactional(readOnly = true)
    public DashboardSummaryDTO getDashboardSummary() {
        LocalDate today = LocalDate.now();
        LocalDate firstDayOfMonth = today.with(TemporalAdjusters.firstDayOfMonth());
        LocalDate lastDayOfMonth = today.with(TemporalAdjusters.lastDayOfMonth());

        // 1. Today's figures
        BigDecimal todaySales = saleRepository.sumTotalSalesByDate(today);
        BigDecimal todayGrossProfit = saleRepository.sumTotalProfitByDate(today);
        BigDecimal todayExpenses = expenseRepository.sumTotalExpensesBetween(today, today);
        BigDecimal todayNetProfit = todayGrossProfit.subtract(todayExpenses);

        List<SaleResponseDTO> recentSales = saleService.getRecentSales(8);

        // 2. Month figures
        BigDecimal monthlyRevenue = saleRepository.sumTotalSalesBetween(firstDayOfMonth, lastDayOfMonth);
        BigDecimal monthlyGrossProfit = saleRepository.sumTotalProfitBetween(firstDayOfMonth, lastDayOfMonth);
        BigDecimal monthlyExpenses = expenseRepository.sumTotalExpensesBetween(firstDayOfMonth, lastDayOfMonth);
        BigDecimal monthlyNetProfit = monthlyGrossProfit.subtract(monthlyExpenses);

        // 3. Inventory valuation & alerts
        long totalMedicines = medicineRepository.countByStatus("ACTIVE");
        BigDecimal totalInventoryValue = batchRepository.calculateTotalActiveInventoryValue(today);
        BigDecimal totalRetailValue = batchRepository.calculateTotalActiveInventoryRetailValue(today);
        BigDecimal expiredLoss = batchRepository.calculateExpiredStockLoss(today);

        // Expired & Expiring batches
        List<BatchDTO> expiredBatches = inventoryService.getExpiredBatches();
        List<BatchDTO> expiringBatches = inventoryService.getExpiringSoonBatches(60);

        // Low stock calculation: check medicines where total active stock <= minStock
        List<Object[]> stockTotals = batchRepository.getStockTotalsByMedicine(today);
        Map<Long, Integer> stockMap = new HashMap<>();
        for (Object[] row : stockTotals) {
            stockMap.put((Long) row[0], ((Number) row[1]).intValue());
        }

        List<Medicine> allActiveMedicines = medicineRepository.findAll();
        List<BatchDTO> lowStockMedicines = new ArrayList<>();
        for (Medicine med : allActiveMedicines) {
            if ("ACTIVE".equalsIgnoreCase(med.getStatus())) {
                int stock = stockMap.getOrDefault(med.getId(), 0);
                if (stock <= med.getMinStock()) {
                    lowStockMedicines.add(BatchDTO.builder()
                            .medicineId(med.getId())
                            .medicineName(med.getName())
                            .genericName(med.getGenericName())
                            .dosageForm(med.getDosageForm())
                            .quantity(stock)
                            .mrp(med.getMrp())
                            .status(stock == 0 ? "OUT_OF_STOCK" : "LOW_STOCK")
                            .build());
                }
            }
        }

        // 4. Counts
        long totalSuppliers = supplierRepository.count();
        BigDecimal pendingBalance = supplierRepository.getTotalPendingSupplierBalance();
        long totalCustomers = customerRepository.count();

        // 5. Top selling medicines (last 30 days)
        List<TopMedicineDTO> topSelling = getTopSellingMedicines(today.minusDays(30), today, 5);

        // 6. Last 7 days chart
        List<SalesChartDTO> salesChart = getSalesChartData(today.minusDays(6), today);

        return DashboardSummaryDTO.builder()
                .todaySales(todaySales)
                .todayProfit(todayGrossProfit)
                .todayNetProfit(todayNetProfit)
                .todaySalesCount(recentSales.size())
                .monthlyRevenue(monthlyRevenue)
                .monthlyProfit(monthlyGrossProfit)
                .monthlyExpenses(monthlyExpenses)
                .monthlyNetProfit(monthlyNetProfit)
                .totalMedicines(totalMedicines)
                .totalInventoryValue(totalInventoryValue)
                .totalRetailValue(totalRetailValue)
                .lowStockCount(lowStockMedicines.size())
                .expiringCount(expiringBatches.size())
                .expiredCount(expiredBatches.size())
                .expiredLossValue(expiredLoss)
                .totalSuppliers(totalSuppliers)
                .pendingSupplierBalance(pendingBalance)
                .totalCustomers(totalCustomers)
                .recentSales(recentSales)
                .topSellingMedicines(topSelling)
                .salesChart(salesChart)
                .lowStockMedicines(lowStockMedicines)
                .expiringMedicines(expiringBatches)
                .expiredMedicines(expiredBatches)
                .build();
    }

    @Transactional(readOnly = true)
    public List<TopMedicineDTO> getTopSellingMedicines(LocalDate startDate, LocalDate endDate, int limit) {
        List<Object[]> rows = saleItemRepository.getTopSellingMedicines(startDate, endDate, PageRequest.of(0, limit));
        List<TopMedicineDTO> dtos = new ArrayList<>();
        for (Object[] row : rows) {
            dtos.add(TopMedicineDTO.builder()
                    .id((Long) row[0])
                    .name((String) row[1])
                    .dosageForm((String) row[2])
                    .totalQuantitySold(((Number) row[3]).longValue())
                    .totalRevenue((BigDecimal) row[4])
                    .totalProfit((BigDecimal) row[5])
                    .build());
        }
        return dtos;
    }

    @Transactional(readOnly = true)
    public List<SalesChartDTO> getSalesChartData(LocalDate startDate, LocalDate endDate) {
        List<Object[]> salesData = saleRepository.getDailySalesAndProfitBetween(startDate, endDate);
        Map<LocalDate, BigDecimal[]> salesMap = new HashMap<>();
        for (Object[] row : salesData) {
            LocalDate date = (LocalDate) row[0];
            BigDecimal sales = (BigDecimal) row[1];
            BigDecimal profit = (BigDecimal) row[2];
            salesMap.put(date, new BigDecimal[]{sales, profit});
        }

        DateTimeFormatter formatter = DateTimeFormatter.ofPattern("dd MMM");
        List<SalesChartDTO> chart = new ArrayList<>();

        LocalDate current = startDate;
        while (!current.isAfter(endDate)) {
            BigDecimal[] vals = salesMap.getOrDefault(current, new BigDecimal[]{BigDecimal.ZERO, BigDecimal.ZERO});
            BigDecimal dailyExpenses = expenseRepository.sumTotalExpensesBetween(current, current);

            chart.add(SalesChartDTO.builder()
                    .date(current)
                    .label(current.format(formatter))
                    .sales(vals[0])
                    .profit(vals[1])
                    .expenses(dailyExpenses)
                    .build());

            current = current.plusDays(1);
        }

        return chart;
    }
}
