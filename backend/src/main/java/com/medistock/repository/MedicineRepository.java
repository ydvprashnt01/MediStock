package com.medistock.repository;

import com.medistock.entity.Medicine;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface MedicineRepository extends JpaRepository<Medicine, Long> {

    Optional<Medicine> findByBarcode(String barcode);

    List<Medicine> findByCategoryId(Long categoryId);

    @Query("SELECT m FROM Medicine m WHERE " +
           "LOWER(m.name) LIKE LOWER(CONCAT('%', :query, '%')) OR " +
           "LOWER(m.genericName) LIKE LOWER(CONCAT('%', :query, '%')) OR " +
           "LOWER(m.manufacturer) LIKE LOWER(CONCAT('%', :query, '%')) OR " +
           "m.barcode = :query")
    List<Medicine> searchMedicines(@Param("query") String query);

    @Query("SELECT m FROM Medicine m WHERE " +
           "(:categoryId IS NULL OR m.category.id = :categoryId) AND " +
           "(:status IS NULL OR m.status = :status) AND " +
           "(:search IS NULL OR LOWER(m.name) LIKE LOWER(CONCAT('%', :search, '%')) OR LOWER(m.genericName) LIKE LOWER(CONCAT('%', :search, '%')))")
    List<Medicine> findWithFilters(@Param("categoryId") Long categoryId, 
                                   @Param("status") String status, 
                                   @Param("search") String search);

    Long countByStatus(String status);
}
