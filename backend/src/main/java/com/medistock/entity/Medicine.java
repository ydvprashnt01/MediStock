package com.medistock.entity;

import jakarta.persistence.*;
import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "medicines")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Medicine {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 150)
    private String name;

    @Column(name = "generic_name", length = 150)
    private String genericName;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "category_id")
    private Category category;

    @Column(length = 150)
    private String manufacturer;

    @Column(name = "dosage_form", length = 50)
    private String dosageForm; // Tablet, Syrup, Capsule, Injection, Ointment, Drops

    @Column(length = 50)
    private String strength; // 500mg, 650mg, 100ml, 5ml

    @Column(unique = true, length = 50)
    private String barcode;

    @Column(precision = 10, scale = 2)
    private BigDecimal mrp;

    @Column(name = "min_stock")
    @Builder.Default
    private Integer minStock = 10;

    @Column(name = "prescription_required")
    @Builder.Default
    private Boolean prescriptionRequired = false;

    @Column(length = 20)
    @Builder.Default
    private String status = "ACTIVE"; // ACTIVE, INACTIVE

    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    @PrePersist
    protected void onCreate() {
        this.createdAt = LocalDateTime.now();
        this.updatedAt = LocalDateTime.now();
    }

    @PreUpdate
    protected void onUpdate() {
        this.updatedAt = LocalDateTime.now();
    }
}
