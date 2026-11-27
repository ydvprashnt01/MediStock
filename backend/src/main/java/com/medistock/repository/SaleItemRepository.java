package com.medistock.repository;

import com.medistock.entity.SaleItem;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface SaleItemRepository extends JpaRepository<SaleItem, Long> {

    List<SaleItem> findBySaleId(Long saleId);

    // Top selling medicines (medicineId, medicineName, totalQtySold, totalRevenue, totalProfit)
    @Query("SELECT si.medicine.id, si.medicine.name, si.medicine.dosageForm, SUM(si.quantity), SUM(si.totalPrice), SUM(si.profit) " +
           "FROM SaleItem si WHERE si.sale.saleDate BETWEEN :startDate AND :endDate " +
           "GROUP BY si.medicine.id, si.medicine.name, si.medicine.dosageForm " +
           "ORDER BY SUM(si.quantity) DESC")
    List<Object[]> getTopSellingMedicines(@Param("startDate") LocalDate startDate, 
                                          @Param("endDate") LocalDate endDate, 
                                          Pageable pageable);

    // Medicine-wise profit analysis
    @Query("SELECT si.medicine.id, si.medicine.name, si.medicine.genericName, " +
           "SUM(si.quantity), SUM(si.totalPrice), SUM(si.purchaseCost * si.quantity), SUM(si.profit) " +
           "FROM SaleItem si WHERE si.sale.saleDate BETWEEN :startDate AND :endDate " +
           "GROUP BY si.medicine.id, si.medicine.name, si.medicine.genericName " +
           "ORDER BY SUM(si.profit) DESC")
    List<Object[]> getMedicineWiseProfitReport(@Param("startDate") LocalDate startDate, 
                                              @Param("endDate") LocalDate endDate);
}
