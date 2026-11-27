package com.medistock.service;

import com.medistock.dto.MedicineDTO;
import com.medistock.entity.Category;
import com.medistock.entity.Medicine;
import com.medistock.exception.BadRequestException;
import com.medistock.exception.ResourceNotFoundException;
import com.medistock.repository.BatchRepository;
import com.medistock.repository.CategoryRepository;
import com.medistock.repository.MedicineRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class MedicineService {

    private final MedicineRepository medicineRepository;
    private final CategoryRepository categoryRepository;
    private final BatchRepository batchRepository;

    @Transactional(readOnly = true)
    public List<MedicineDTO> getMedicines(Long categoryId, String status, String search) {
        String cleanSearch = (search != null && !search.trim().isEmpty()) ? search.trim() : null;
        String cleanStatus = (status != null && !status.trim().isEmpty() && !status.equalsIgnoreCase("ALL")) ? status.trim() : null;

        List<Medicine> medicines = medicineRepository.findWithFilters(categoryId, cleanStatus, cleanSearch);
        LocalDate today = LocalDate.now();

        return medicines.stream()
                .map(m -> mapToDTO(m, today))
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public MedicineDTO getMedicineById(Long id) {
        Medicine medicine = medicineRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Medicine not found with id: " + id));
        return mapToDTO(medicine, LocalDate.now());
    }

    @Transactional(readOnly = true)
    public MedicineDTO getMedicineByBarcode(String barcode) {
        Medicine medicine = medicineRepository.findByBarcode(barcode)
                .orElseThrow(() -> new ResourceNotFoundException("Medicine not found with barcode: " + barcode));
        return mapToDTO(medicine, LocalDate.now());
    }

    @Transactional
    public MedicineDTO createMedicine(MedicineDTO dto) {
        if (dto.getBarcode() != null && !dto.getBarcode().trim().isEmpty()) {
            if (medicineRepository.findByBarcode(dto.getBarcode().trim()).isPresent()) {
                throw new BadRequestException("Medicine with barcode '" + dto.getBarcode() + "' already exists");
            }
        }

        Category category = null;
        if (dto.getCategoryId() != null) {
            category = categoryRepository.findById(dto.getCategoryId())
                    .orElseThrow(() -> new ResourceNotFoundException("Category not found with id: " + dto.getCategoryId()));
        }

        Medicine medicine = Medicine.builder()
                .name(dto.getName().trim())
                .genericName(dto.getGenericName())
                .category(category)
                .manufacturer(dto.getManufacturer())
                .dosageForm(dto.getDosageForm())
                .strength(dto.getStrength())
                .barcode(dto.getBarcode() != null && !dto.getBarcode().trim().isEmpty() ? dto.getBarcode().trim() : null)
                .mrp(dto.getMrp())
                .minStock(dto.getMinStock() != null ? dto.getMinStock() : 10)
                .prescriptionRequired(dto.getPrescriptionRequired() != null ? dto.getPrescriptionRequired() : false)
                .status(dto.getStatus() != null ? dto.getStatus() : "ACTIVE")
                .build();

        Medicine saved = medicineRepository.save(medicine);
        return mapToDTO(saved, LocalDate.now());
    }

    @Transactional
    public MedicineDTO updateMedicine(Long id, MedicineDTO dto) {
        Medicine medicine = medicineRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Medicine not found with id: " + id));

        if (dto.getBarcode() != null && !dto.getBarcode().trim().isEmpty()) {
            medicineRepository.findByBarcode(dto.getBarcode().trim())
                    .ifPresent(existing -> {
                        if (!existing.getId().equals(id)) {
                            throw new BadRequestException("Medicine with barcode '" + dto.getBarcode() + "' already exists");
                        }
                    });
            medicine.setBarcode(dto.getBarcode().trim());
        } else {
            medicine.setBarcode(null);
        }

        Category category = null;
        if (dto.getCategoryId() != null) {
            category = categoryRepository.findById(dto.getCategoryId())
                    .orElseThrow(() -> new ResourceNotFoundException("Category not found with id: " + dto.getCategoryId()));
        }

        medicine.setName(dto.getName().trim());
        medicine.setGenericName(dto.getGenericName());
        medicine.setCategory(category);
        medicine.setManufacturer(dto.getManufacturer());
        medicine.setDosageForm(dto.getDosageForm());
        medicine.setStrength(dto.getStrength());
        medicine.setMrp(dto.getMrp());
        medicine.setMinStock(dto.getMinStock() != null ? dto.getMinStock() : 10);
        medicine.setPrescriptionRequired(dto.getPrescriptionRequired() != null ? dto.getPrescriptionRequired() : false);
        if (dto.getStatus() != null) {
            medicine.setStatus(dto.getStatus());
        }

        Medicine updated = medicineRepository.save(medicine);
        return mapToDTO(updated, LocalDate.now());
    }

    @Transactional
    public void deleteMedicine(Long id) {
        Medicine medicine = medicineRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Medicine not found with id: " + id));

        long batchesCount = batchRepository.findByMedicineId(id).size();
        if (batchesCount > 0) {
            // Soft delete/deactivate if batches exist
            medicine.setStatus("INACTIVE");
            medicineRepository.save(medicine);
        } else {
            medicineRepository.delete(medicine);
        }
    }

    public MedicineDTO mapToDTO(Medicine medicine, LocalDate today) {
        Integer totalStock = batchRepository.getTotalStockForMedicine(medicine.getId(), today);
        int batchCount = batchRepository.findFefoBatches(medicine.getId(), today).size();

        return MedicineDTO.builder()
                .id(medicine.getId())
                .name(medicine.getName())
                .genericName(medicine.getGenericName())
                .categoryId(medicine.getCategory() != null ? medicine.getCategory().getId() : null)
                .categoryName(medicine.getCategory() != null ? medicine.getCategory().getName() : "Uncategorized")
                .manufacturer(medicine.getManufacturer())
                .dosageForm(medicine.getDosageForm())
                .strength(medicine.getStrength())
                .barcode(medicine.getBarcode())
                .mrp(medicine.getMrp())
                .minStock(medicine.getMinStock())
                .prescriptionRequired(medicine.getPrescriptionRequired())
                .status(medicine.getStatus())
                .totalStock(totalStock != null ? totalStock : 0)
                .batchCount(batchCount)
                .createdAt(medicine.getCreatedAt())
                .updatedAt(medicine.getUpdatedAt())
                .build();
    }
}
