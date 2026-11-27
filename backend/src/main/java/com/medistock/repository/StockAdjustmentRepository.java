package com.medistock.repository;

import com.medistock.entity.StockAdjustment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface StockAdjustmentRepository extends JpaRepository<StockAdjustment, Long> {
    List<StockAdjustment> findByMedicineIdOrderByCreatedAtDesc(Long medicineId);
    List<StockAdjustment> findAllByOrderByCreatedAtDesc();
}
