package com.medistock.service;

import com.medistock.dto.ReportSummaryDTO;
import com.medistock.dto.SalesChartDTO;
import com.medistock.dto.TopMedicineDTO;
import com.medistock.entity.Batch;
import com.medistock.entity.Purchase;
import com.medistock.entity.Sale;
import com.medistock.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.PrintWriter;
import java.math.BigDecimal;
import java.nio.charset.StandardCharsets;
import java.time.LocalDate;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ReportService {

    private final SaleRepository saleRepository;
    private final SaleItemRepository saleItemRepository;
    private final PurchaseRepository purchaseRepository;
    private final ExpenseRepository expenseRepository;
    private final BatchRepository batchRepository;
    private final DashboardService dashboardService;

    @Transactional(readOnly = true)
    public ReportSummaryDTO getReportSummary(String period, LocalDate customStart, LocalDate customEnd) {
        LocalDate today = LocalDate.now();
        LocalDate startDate;
        LocalDate endDate = today;

        if ("daily".equalsIgnoreCase(period)) {
            startDate = today;
        } else if ("weekly".equalsIgnoreCase(period)) {
            startDate = today.minusDays(7);
        } else if ("monthly".equalsIgnoreCase(period)) {
            startDate = today.minusMonths(1);
        } else if ("yearly".equalsIgnoreCase(period)) {
            startDate = today.minusYears(1);
        } else {
            startDate = customStart != null ? customStart : today.minusMonths(1);
            endDate = customEnd != null ? customEnd : today;
        }

        BigDecimal totalSales = saleRepository.sumTotalSalesBetween(startDate, endDate);
        BigDecimal totalGrossProfit = saleRepository.sumTotalProfitBetween(startDate, endDate);
        BigDecimal totalExpenses = expenseRepository.sumTotalExpensesBetween(startDate, endDate);
        BigDecimal netProfit = totalGrossProfit.subtract(totalExpenses);
        BigDecimal totalPurchases = purchaseRepository.sumTotalPurchasesBetween(startDate, endDate);

        BigDecimal currentInventoryValuation = batchRepository.calculateTotalActiveInventoryValue(today);
        BigDecimal expiredStockLoss = batchRepository.calculateExpiredStockLoss(today);

        List<SalesChartDTO> salesTrend = dashboardService.getSalesChartData(startDate, endDate);
        List<TopMedicineDTO> medicineProfits = getMedicineWiseProfitReport(startDate, endDate);

        // Payment method breakdown
        List<Object[]> paymentRows = saleRepository.getSalesByPaymentMethod(startDate, endDate);
        Map<String, BigDecimal> paymentMap = new HashMap<>();
        for (Object[] row : paymentRows) {
            paymentMap.put((String) row[0], (BigDecimal) row[1]);
        }

        // Expenses by category
        Map<String, BigDecimal> expensesByCategory = expenseRepository.getExpensesByCategory(startDate, endDate).stream()
                .collect(Collectors.toMap(r -> (String) r[0], r -> (BigDecimal) r[1], (a, b) -> a));

        return ReportSummaryDTO.builder()
                .period(period != null ? period : "custom")
                .startDate(startDate.toString())
                .endDate(endDate.toString())
                .totalSales(totalSales)
                .totalGrossProfit(totalGrossProfit)
                .totalExpenses(totalExpenses)
                .netProfit(netProfit)
                .totalPurchases(totalPurchases)
                .currentInventoryValuation(currentInventoryValuation)
                .expiredStockLoss(expiredStockLoss)
                .salesTrend(salesTrend)
                .medicineProfits(medicineProfits)
                .expensesByCategory(expensesByCategory)
                .salesByPaymentMethod(paymentMap)
                .build();
    }

    @Transactional(readOnly = true)
    public List<TopMedicineDTO> getMedicineWiseProfitReport(LocalDate startDate, LocalDate endDate) {
        List<Object[]> rows = saleItemRepository.getMedicineWiseProfitReport(startDate, endDate);
        List<TopMedicineDTO> dtos = new ArrayList<>();
        for (Object[] row : rows) {
            dtos.add(TopMedicineDTO.builder()
                    .id((Long) row[0])
                    .name((String) row[1])
                    .dosageForm((String) row[2]) // used for generic name
                    .totalQuantitySold(((Number) row[3]).longValue())
                    .totalRevenue((BigDecimal) row[4])
                    .totalProfit((BigDecimal) row[6])
                    .build());
        }
        return dtos;
    }

    @Transactional(readOnly = true)
    public ByteArrayInputStream exportSalesToCSV(LocalDate startDate, LocalDate endDate) {
        List<Sale> sales = saleRepository.findSalesFiltered(startDate, endDate, null);

        ByteArrayOutputStream out = new ByteArrayOutputStream();
        try (PrintWriter writer = new PrintWriter(out, true, StandardCharsets.UTF_8)) {
            writer.println("Invoice Number,Sale Date,Customer Name,Customer Phone,Doctor Name,Payment Method,Subtotal,Discount,Tax,Total Amount,Gross Profit");

            for (Sale s : sales) {
                writer.printf("\"%s\",\"%s\",\"%s\",\"%s\",\"%s\",\"%s\",%.2f,%.2f,%.2f,%.2f,%.2f%n",
                        escapeCsv(s.getInvoiceNumber()),
                        s.getSaleDate(),
                        escapeCsv(s.getCustomerName() != null ? s.getCustomerName() : "Walk-in"),
                        escapeCsv(s.getCustomerPhone() != null ? s.getCustomerPhone() : ""),
                        escapeCsv(s.getDoctorName() != null ? s.getDoctorName() : ""),
                        s.getPaymentMethod(),
                        s.getSubtotal(),
                        s.getDiscountAmount(),
                        s.getTaxAmount(),
                        s.getTotalAmount(),
                        s.getTotalProfit()
                );
            }
        }
        return new ByteArrayInputStream(out.toByteArray());
    }

    @Transactional(readOnly = true)
    public ByteArrayInputStream exportInventoryToCSV() {
        LocalDate today = LocalDate.now();
        List<Batch> batches = batchRepository.findBatchesFiltered(null, null);

        ByteArrayOutputStream out = new ByteArrayOutputStream();
        try (PrintWriter writer = new PrintWriter(out, true, StandardCharsets.UTF_8)) {
            writer.println("Medicine Name,Generic Name,Dosage Form,Batch Number,Expiry Date,Available Qty,Purchase Rate,MRP,Selling Price,Total Valuation,Status");

            for (Batch b : batches) {
                BigDecimal valuation = b.getPurchasePrice().multiply(BigDecimal.valueOf(b.getQuantity()));
                writer.printf("\"%s\",\"%s\",\"%s\",\"%s\",\"%s\",%d,%.2f,%.2f,%.2f,%.2f,\"%s\"%n",
                        escapeCsv(b.getMedicine().getName()),
                        escapeCsv(b.getMedicine().getGenericName() != null ? b.getMedicine().getGenericName() : ""),
                        escapeCsv(b.getMedicine().getDosageForm() != null ? b.getMedicine().getDosageForm() : ""),
                        escapeCsv(b.getBatchNumber()),
                        b.getExpiryDate(),
                        b.getQuantity(),
                        b.getPurchasePrice(),
                        b.getMrp(),
                        b.getSellingPrice(),
                        valuation,
                        b.getStatus()
                );
            }
        }
        return new ByteArrayInputStream(out.toByteArray());
    }

    @Transactional(readOnly = true)
    public ByteArrayInputStream exportPurchasesToCSV(LocalDate startDate, LocalDate endDate) {
        List<Purchase> purchases = purchaseRepository.findPurchasesFiltered(null, startDate, endDate);

        ByteArrayOutputStream out = new ByteArrayOutputStream();
        try (PrintWriter writer = new PrintWriter(out, true, StandardCharsets.UTF_8)) {
            writer.println("Invoice Number,Supplier Name,Purchase Date,Total Amount,Paid Amount,Balance Due,Payment Status,Payment Method");

            for (Purchase p : purchases) {
                BigDecimal bal = p.getTotalAmount().subtract(p.getPaidAmount() != null ? p.getPaidAmount() : BigDecimal.ZERO);
                writer.printf("\"%s\",\"%s\",\"%s\",%.2f,%.2f,%.2f,\"%s\",\"%s\"%n",
                        escapeCsv(p.getInvoiceNumber()),
                        escapeCsv(p.getSupplier().getName()),
                        p.getPurchaseDate(),
                        p.getTotalAmount(),
                        p.getPaidAmount(),
                        bal.compareTo(BigDecimal.ZERO) > 0 ? bal : BigDecimal.ZERO,
                        p.getPaymentStatus(),
                        p.getPaymentMethod()
                );
            }
        }
        return new ByteArrayInputStream(out.toByteArray());
    }

    private String escapeCsv(String value) {
        if (value == null) return "";
        return value.replace("\"", "\"\"");
    }
}
