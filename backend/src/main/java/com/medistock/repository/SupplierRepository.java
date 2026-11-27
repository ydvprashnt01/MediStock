package com.medistock.repository;

import com.medistock.entity.Supplier;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.util.List;

@Repository
public interface SupplierRepository extends JpaRepository<Supplier, Long> {

    @Query("SELECT s FROM Supplier s WHERE " +
           "LOWER(s.name) LIKE LOWER(CONCAT('%', :query, '%')) OR " +
           "LOWER(s.contactPerson) LIKE LOWER(CONCAT('%', :query, '%')) OR " +
           "s.contactNumber LIKE CONCAT('%', :query, '%') OR " +
           "s.gstNumber LIKE CONCAT('%', :query, '%')")
    List<Supplier> searchSuppliers(@Param("query") String query);

    @Query("SELECT COALESCE(SUM(s.balanceDue), 0) FROM Supplier s")
    BigDecimal getTotalPendingSupplierBalance();
}
