package com.medistock.repository;

import com.medistock.entity.Batch;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface BatchRepository extends JpaRepository<Batch, Long> {

    List<Batch> findByMedicineId(Long medicineId);

    Optional<Batch> findByMedicineIdAndBatchNumber(Long medicineId, String batchNumber);

    // FEFO: First Expiry, First Out: non-expired with stock > 0 sorted by expiryDate ASC
    @Query("SELECT b FROM Batch b WHERE b.medicine.id = :medicineId AND b.quantity > 0 AND b.expiryDate >= :today ORDER BY b.expiryDate ASC")
    List<Batch> findFefoBatches(@Param("medicineId") Long medicineId, @Param("today") LocalDate today);

    // All active batches for inventory listing
    @Query("SELECT b FROM Batch b WHERE (:medicineId IS NULL OR b.medicine.id = :medicineId) " +
           "AND (:status IS NULL OR b.status = :status) ORDER BY b.expiryDate ASC")
    List<Batch> findBatchesFiltered(@Param("medicineId") Long medicineId, @Param("status") String status);

    // Expired batches with remaining quantity
    @Query("SELECT b FROM Batch b WHERE b.expiryDate < :today AND b.quantity > 0")
    List<Batch> findExpiredBatchesWithStock(@Param("today") LocalDate today);

    // Expiring soon (within given end date, e.g., next 60 days) with remaining quantity
    @Query("SELECT b FROM Batch b WHERE b.expiryDate >= :today AND b.expiryDate <= :expiryThreshold AND b.quantity > 0 ORDER BY b.expiryDate ASC")
    List<Batch> findExpiringSoonBatches(@Param("today") LocalDate today, @Param("expiryThreshold") LocalDate expiryThreshold);

    // Total valuation: sum of (quantity * purchase_price)
    @Query("SELECT COALESCE(SUM(b.quantity * b.purchasePrice), 0) FROM Batch b WHERE b.quantity > 0 AND b.expiryDate >= :today")
    BigDecimal calculateTotalActiveInventoryValue(@Param("today") LocalDate today);

    // Total retail valuation: sum of (quantity * mrp)
    @Query("SELECT COALESCE(SUM(b.quantity * b.mrp), 0) FROM Batch b WHERE b.quantity > 0 AND b.expiryDate >= :today")
    BigDecimal calculateTotalActiveInventoryRetailValue(@Param("today") LocalDate today);

    // Total potential loss due to expired stock
    @Query("SELECT COALESCE(SUM(b.quantity * b.purchasePrice), 0) FROM Batch b WHERE b.quantity > 0 AND b.expiryDate < :today")
    BigDecimal calculateExpiredStockLoss(@Param("today") LocalDate today);

    // Total stock quantity for a medicine
    @Query("SELECT COALESCE(SUM(b.quantity), 0) FROM Batch b WHERE b.medicine.id = :medicineId AND b.quantity > 0 AND b.expiryDate >= :today")
    Integer getTotalStockForMedicine(@Param("medicineId") Long medicineId, @Param("today") LocalDate today);

    // Medicines with stock <= minStock
    @Query("SELECT b.medicine.id, COALESCE(SUM(b.quantity), 0) FROM Batch b " +
           "WHERE b.expiryDate >= :today GROUP BY b.medicine.id")
    List<Object[]> getStockTotalsByMedicine(@Param("today") LocalDate today);
}
