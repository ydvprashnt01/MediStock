package com.medistock.service;

import com.medistock.dto.SupplierDTO;
import com.medistock.entity.Supplier;
import com.medistock.exception.BadRequestException;
import com.medistock.exception.ResourceNotFoundException;
import com.medistock.repository.PurchaseRepository;
import com.medistock.repository.SupplierRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class SupplierService {

    private final SupplierRepository supplierRepository;
    private final PurchaseRepository purchaseRepository;

    @Transactional(readOnly = true)
    public List<SupplierDTO> getAllSuppliers(String query) {
        List<Supplier> suppliers;
        if (query != null && !query.trim().isEmpty()) {
            suppliers = supplierRepository.searchSuppliers(query.trim());
        } else {
            suppliers = supplierRepository.findAll();
        }
        return suppliers.stream().map(this::mapToDTO).collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public SupplierDTO getSupplierById(Long id) {
        Supplier supplier = supplierRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Supplier not found with id: " + id));
        return mapToDTO(supplier);
    }

    @Transactional
    public SupplierDTO createSupplier(SupplierDTO dto) {
        Supplier supplier = Supplier.builder()
                .name(dto.getName().trim())
                .contactPerson(dto.getContactPerson())
                .contactNumber(dto.getContactNumber().trim())
                .email(dto.getEmail())
                .address(dto.getAddress())
                .gstNumber(dto.getGstNumber())
                .drugLicenceNumber(dto.getDrugLicenceNumber())
                .balanceDue(dto.getBalanceDue() != null ? dto.getBalanceDue() : BigDecimal.ZERO)
                .build();

        Supplier saved = supplierRepository.save(supplier);
        return mapToDTO(saved);
    }

    @Transactional
    public SupplierDTO updateSupplier(Long id, SupplierDTO dto) {
        Supplier supplier = supplierRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Supplier not found with id: " + id));

        supplier.setName(dto.getName().trim());
        supplier.setContactPerson(dto.getContactPerson());
        supplier.setContactNumber(dto.getContactNumber().trim());
        supplier.setEmail(dto.getEmail());
        supplier.setAddress(dto.getAddress());
        supplier.setGstNumber(dto.getGstNumber());
        supplier.setDrugLicenceNumber(dto.getDrugLicenceNumber());
        if (dto.getBalanceDue() != null) {
            supplier.setBalanceDue(dto.getBalanceDue());
        }

        Supplier updated = supplierRepository.save(supplier);
        return mapToDTO(updated);
    }

    @Transactional
    public void deleteSupplier(Long id) {
        Supplier supplier = supplierRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Supplier not found with id: " + id));

        int purchaseCount = purchaseRepository.findBySupplierIdOrderByPurchaseDateDesc(id).size();
        if (purchaseCount > 0) {
            throw new BadRequestException("Cannot delete supplier with existing purchase records (" + purchaseCount + " purchases)");
        }

        supplierRepository.delete(supplier);
    }

    @Transactional
    public SupplierDTO recordPayment(Long id, BigDecimal amount) {
        Supplier supplier = supplierRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Supplier not found with id: " + id));

        if (amount == null || amount.compareTo(BigDecimal.ZERO) <= 0) {
            throw new BadRequestException("Payment amount must be greater than zero");
        }

        BigDecimal newBalance = supplier.getBalanceDue().subtract(amount);
        supplier.setBalanceDue(newBalance.compareTo(BigDecimal.ZERO) < 0 ? BigDecimal.ZERO : newBalance);

        Supplier saved = supplierRepository.save(supplier);
        return mapToDTO(saved);
    }

    public SupplierDTO mapToDTO(Supplier supplier) {
        int count = purchaseRepository.findBySupplierIdOrderByPurchaseDateDesc(supplier.getId()).size();
        return SupplierDTO.builder()
                .id(supplier.getId())
                .name(supplier.getName())
                .contactPerson(supplier.getContactPerson())
                .contactNumber(supplier.getContactNumber())
                .email(supplier.getEmail())
                .address(supplier.getAddress())
                .gstNumber(supplier.getGstNumber())
                .drugLicenceNumber(supplier.getDrugLicenceNumber())
                .balanceDue(supplier.getBalanceDue())
                .purchaseCount(count)
                .createdAt(supplier.getCreatedAt())
                .build();
    }
}
