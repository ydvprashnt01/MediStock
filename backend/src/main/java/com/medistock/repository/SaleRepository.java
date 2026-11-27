package com.medistock.repository;

import com.medistock.entity.Sale;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface SaleRepository extends JpaRepository<Sale, Long> {

    Optional<Sale> findByInvoiceNumber(String invoiceNumber);

    List<Sale> findByCustomerIdOrderBySaleDateDesc(Long customerId);

    @Query("SELECT s FROM Sale s ORDER BY s.createdAt DESC")
    List<Sale> findRecentSales(Pageable pageable);

    @Query("SELECT s FROM Sale s WHERE " +
           "(:startDate IS NULL OR s.saleDate >= :startDate) AND " +
           "(:endDate IS NULL OR s.saleDate <= :endDate) AND " +
           "(:paymentMethod IS NULL OR s.paymentMethod = :paymentMethod) " +
           "ORDER BY s.saleDate DESC, s.createdAt DESC")
    List<Sale> findSalesFiltered(@Param("startDate") LocalDate startDate,
                                 @Param("endDate") LocalDate endDate,
                                 @Param("paymentMethod") String paymentMethod);

    // Today's total sales revenue
    @Query("SELECT COALESCE(SUM(s.totalAmount), 0) FROM Sale s WHERE s.saleDate = :date")
    BigDecimal sumTotalSalesByDate(@Param("date") LocalDate date);

    // Today's total gross profit
    @Query("SELECT COALESCE(SUM(s.totalProfit), 0) FROM Sale s WHERE s.saleDate = :date")
    BigDecimal sumTotalProfitByDate(@Param("date") LocalDate date);

    // Total sales between date range
    @Query("SELECT COALESCE(SUM(s.totalAmount), 0) FROM Sale s WHERE s.saleDate BETWEEN :startDate AND :endDate")
    BigDecimal sumTotalSalesBetween(@Param("startDate") LocalDate startDate, @Param("endDate") LocalDate endDate);

    // Total profit between date range
    @Query("SELECT COALESCE(SUM(s.totalProfit), 0) FROM Sale s WHERE s.saleDate BETWEEN :startDate AND :endDate")
    BigDecimal sumTotalProfitBetween(@Param("startDate") LocalDate startDate, @Param("endDate") LocalDate endDate);

    // Group sales and profit by day for chart
    @Query("SELECT s.saleDate, COALESCE(SUM(s.totalAmount), 0), COALESCE(SUM(s.totalProfit), 0) " +
           "FROM Sale s WHERE s.saleDate BETWEEN :startDate AND :endDate " +
           "GROUP BY s.saleDate ORDER BY s.saleDate ASC")
    List<Object[]> getDailySalesAndProfitBetween(@Param("startDate") LocalDate startDate, @Param("endDate") LocalDate endDate);

    // Group sales by payment method
    @Query("SELECT s.paymentMethod, COALESCE(SUM(s.totalAmount), 0), COUNT(s) " +
           "FROM Sale s WHERE s.saleDate BETWEEN :startDate AND :endDate " +
           "GROUP BY s.paymentMethod")
    List<Object[]> getSalesByPaymentMethod(@Param("startDate") LocalDate startDate, @Param("endDate") LocalDate endDate);
}
