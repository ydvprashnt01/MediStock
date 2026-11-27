package com.medistock.config;

import com.medistock.entity.*;
import com.medistock.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

@Component
@RequiredArgsConstructor
@Slf4j
public class DataInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final CategoryRepository categoryRepository;
    private final SupplierRepository supplierRepository;
    private final MedicineRepository medicineRepository;
    private final BatchRepository batchRepository;
    private final CustomerRepository customerRepository;
    private final SaleRepository saleRepository;
    private final SaleItemRepository saleItemRepository;
    private final ExpenseRepository expenseRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) {
        if (userRepository.count() == 0) {
            log.info("Initializing MediStock database with realistic pharmacy data...");

            // 1. Create Default Admin User
            User admin = User.builder()
                    .username("admin")
                    .password(passwordEncoder.encode("Admin@123"))
                    .fullName("Dr. Rajesh Mehta (Owner)")
                    .email("owner@medistock.com")
                    .phone("+91 98230 45678")
                    .role("ROLE_ADMIN")
                    .active(true)
                    .build();
            userRepository.save(admin);

            // 2. Categories
            Category c1 = categoryRepository.save(Category.builder().name("Antibiotics").description("Broad and narrow spectrum bacterial infection treatments").build());
            Category c2 = categoryRepository.save(Category.builder().name("Analgesics & Antipyretics").description("Pain relievers and fever management medications").build());
            Category c3 = categoryRepository.save(Category.builder().name("Cardiovascular").description("Blood pressure, heart health and cholesterol controls").build());
            Category c4 = categoryRepository.save(Category.builder().name("Antidiabetic").description("Type 1 and Type 2 diabetes oral agents and insulin").build());
            Category c5 = categoryRepository.save(Category.builder().name("Gastrointestinal").description("Antacids, PPIs, anti-emetics, and gut motility regulators").build());
            Category c6 = categoryRepository.save(Category.builder().name("Respiratory").description("Cough syrups, anti-allergics, inhalers, and bronchodilators").build());
            Category c7 = categoryRepository.save(Category.builder().name("Vitamins & Supplements").description("Immunity boosters, minerals, calcium, and multivitamins").build());

            // 3. Suppliers
            Supplier s1 = supplierRepository.save(Supplier.builder()
                    .name("Sun Pharma Distribution Hub")
                    .contactPerson("Vikas Kulkarni")
                    .contactNumber("+91 98221 11223")
                    .email("orders@sunpharmadist.com")
                    .address("Gala 4, MIDC Bhosari, Pune, MH")
                    .gstNumber("27AAACS1234E1Z1")
                    .drugLicenceNumber("MH-PUN-20B-10101")
                    .balanceDue(new BigDecimal("12500.00"))
                    .build());

            Supplier s2 = supplierRepository.save(Supplier.builder()
                    .name("Cipla Direct Agency")
                    .contactPerson("Anand Deshmukh")
                    .contactNumber("+91 98902 33445")
                    .email("agency@cipladirect.com")
                    .address("Plot 18, Transport Nagar, Nigdi, Pune, MH")
                    .gstNumber("27AACCC5678F1Z8")
                    .drugLicenceNumber("MH-PUN-20B-20202")
                    .balanceDue(new BigDecimal("0.00"))
                    .build());

            Supplier s3 = supplierRepository.save(Supplier.builder()
                    .name("Mankind Healthcare Logistics")
                    .contactPerson("Ramesh Patil")
                    .contactNumber("+91 97654 55667")
                    .email("support@mankindlogistics.in")
                    .address("Shop 9, Commercial Complex, Swargate, Pune")
                    .gstNumber("27AABCM9012G1Z3")
                    .drugLicenceNumber("MH-PUN-20B-30303")
                    .balanceDue(new BigDecimal("4800.00"))
                    .build());

            // 4. Medicines
            Medicine m1 = medicineRepository.save(Medicine.builder()
                    .name("Augmentin 625 Duo Tablet")
                    .genericName("Amoxycillin (500mg) + Clavulanic Acid (125mg)")
                    .category(c1)
                    .manufacturer("GSK Pharmaceuticals")
                    .dosageForm("Tablet")
                    .strength("625mg")
                    .barcode("890123456001")
                    .mrp(new BigDecimal("223.50"))
                    .minStock(20)
                    .prescriptionRequired(true)
                    .status("ACTIVE")
                    .build());

            Medicine m2 = medicineRepository.save(Medicine.builder()
                    .name("Dolo 650 Tablet")
                    .genericName("Paracetamol / Acetaminophen")
                    .category(c2)
                    .manufacturer("Micro Labs Ltd")
                    .dosageForm("Tablet")
                    .strength("650mg")
                    .barcode("890123456002")
                    .mrp(new BigDecimal("33.50"))
                    .minStock(50)
                    .prescriptionRequired(false)
                    .status("ACTIVE")
                    .build());

            Medicine m3 = medicineRepository.save(Medicine.builder()
                    .name("Telma 40 Tablet")
                    .genericName("Telmisartan")
                    .category(c3)
                    .manufacturer("Glenmark Pharmaceuticals")
                    .dosageForm("Tablet")
                    .strength("40mg")
                    .barcode("890123456003")
                    .mrp(new BigDecimal("145.00"))
                    .minStock(30)
                    .prescriptionRequired(true)
                    .status("ACTIVE")
                    .build());

            Medicine m4 = medicineRepository.save(Medicine.builder()
                    .name("Glycomet 500 SR Tablet")
                    .genericName("Metformin Hydrochloride (Sustained Release)")
                    .category(c4)
                    .manufacturer("USV Ltd")
                    .dosageForm("Tablet")
                    .strength("500mg")
                    .barcode("890123456004")
                    .mrp(new BigDecimal("48.00"))
                    .minStock(40)
                    .prescriptionRequired(true)
                    .status("ACTIVE")
                    .build());

            Medicine m5 = medicineRepository.save(Medicine.builder()
                    .name("Pan-D Capsule")
                    .genericName("Pantoprazole (40mg) + Domperidone (30mg)")
                    .category(c5)
                    .manufacturer("Alkem Laboratories")
                    .dosageForm("Capsule")
                    .strength("40mg/30mg")
                    .barcode("890123456005")
                    .mrp(new BigDecimal("198.00"))
                    .minStock(25)
                    .prescriptionRequired(false)
                    .status("ACTIVE")
                    .build());

            Medicine m6 = medicineRepository.save(Medicine.builder()
                    .name("Ascoril D Plus Syrup")
                    .genericName("Dextromethorphan + Chlorpheniramine + Phenylephrine")
                    .category(c6)
                    .manufacturer("Glenmark Pharmaceuticals")
                    .dosageForm("Syrup")
                    .strength("100ml")
                    .barcode("890123456006")
                    .mrp(new BigDecimal("128.00"))
                    .minStock(15)
                    .prescriptionRequired(false)
                    .status("ACTIVE")
                    .build());

            Medicine m7 = medicineRepository.save(Medicine.builder()
                    .name("Becosules Z Capsule")
                    .genericName("B-Complex Forte with Vitamin C and Zinc")
                    .category(c7)
                    .manufacturer("Pfizer Ltd")
                    .dosageForm("Capsule")
                    .strength("Standard")
                    .barcode("890123456007")
                    .mrp(new BigDecimal("55.00"))
                    .minStock(30)
                    .prescriptionRequired(false)
                    .status("ACTIVE")
                    .build());

            Medicine m8 = medicineRepository.save(Medicine.builder()
                    .name("Azithral 500 Tablet")
                    .genericName("Azithromycin")
                    .category(c1)
                    .manufacturer("Alembic Pharmaceuticals")
                    .dosageForm("Tablet")
                    .strength("500mg")
                    .barcode("890123456008")
                    .mrp(new BigDecimal("132.00"))
                    .minStock(15)
                    .prescriptionRequired(true)
                    .status("ACTIVE")
                    .build());

            // 5. Batches (including active, expiring soon, expired, and low-stock)
            LocalDate today = LocalDate.now();

            // Augmentin batches
            batchRepository.save(Batch.builder()
                    .medicine(m1)
                    .batchNumber("AUG-2024-B1")
                    .expiryDate(today.plusMonths(14))
                    .quantity(150)
                    .purchasePrice(new BigDecimal("165.00"))
                    .mrp(new BigDecimal("223.50"))
                    .sellingPrice(new BigDecimal("210.00"))
                    .supplier(s1)
                    .status("ACTIVE")
                    .build());

            // Dolo 650 batches
            batchRepository.save(Batch.builder()
                    .medicine(m2)
                    .batchNumber("DL-9942")
                    .expiryDate(today.plusMonths(18))
                    .quantity(350)
                    .purchasePrice(new BigDecimal("22.00"))
                    .mrp(new BigDecimal("33.50"))
                    .sellingPrice(new BigDecimal("32.00"))
                    .supplier(s2)
                    .status("ACTIVE")
                    .build());

            // Telma 40 batch
            batchRepository.save(Batch.builder()
                    .medicine(m3)
                    .batchNumber("TLM-882")
                    .expiryDate(today.plusMonths(12))
                    .quantity(80)
                    .purchasePrice(new BigDecimal("105.00"))
                    .mrp(new BigDecimal("145.00"))
                    .sellingPrice(new BigDecimal("140.00"))
                    .supplier(s1)
                    .status("ACTIVE")
                    .build());

            // Glycomet 500 SR batch
            batchRepository.save(Batch.builder()
                    .medicine(m4)
                    .batchNumber("GLY-441")
                    .expiryDate(today.plusMonths(20))
                    .quantity(120)
                    .purchasePrice(new BigDecimal("32.00"))
                    .mrp(new BigDecimal("48.00"))
                    .sellingPrice(new BigDecimal("45.00"))
                    .supplier(s3)
                    .status("ACTIVE")
                    .build());

            // Pan-D batch (Expiring soon: 25 days left)
            batchRepository.save(Batch.builder()
                    .medicine(m5)
                    .batchNumber("PAND-EXP-SOON")
                    .expiryDate(today.plusDays(25))
                    .quantity(40)
                    .purchasePrice(new BigDecimal("138.00"))
                    .mrp(new BigDecimal("198.00"))
                    .sellingPrice(new BigDecimal("185.00"))
                    .supplier(s2)
                    .status("ACTIVE")
                    .build());

            // Ascoril D Plus Syrup (Low stock: only 4 left against minStock 15)
            batchRepository.save(Batch.builder()
                    .medicine(m6)
                    .batchNumber("ASC-091")
                    .expiryDate(today.plusMonths(8))
                    .quantity(4)
                    .purchasePrice(new BigDecimal("88.00"))
                    .mrp(new BigDecimal("128.00"))
                    .sellingPrice(new BigDecimal("120.00"))
                    .supplier(s1)
                    .status("ACTIVE")
                    .build());

            // Becosules Z (Expired batch for blocking test: expired 15 days ago)
            batchRepository.save(Batch.builder()
                    .medicine(m7)
                    .batchNumber("BCZ-OLD-EXPIRED")
                    .expiryDate(today.minusDays(15))
                    .quantity(12)
                    .purchasePrice(new BigDecimal("35.00"))
                    .mrp(new BigDecimal("55.00"))
                    .sellingPrice(new BigDecimal("52.00"))
                    .supplier(s3)
                    .status("EXPIRED")
                    .build());

            // Becosules Z (Fresh batch)
            Batch freshBecosules = batchRepository.save(Batch.builder()
                    .medicine(m7)
                    .batchNumber("BCZ-FRESH-2027")
                    .expiryDate(today.plusMonths(24))
                    .quantity(95)
                    .purchasePrice(new BigDecimal("38.00"))
                    .mrp(new BigDecimal("55.00"))
                    .sellingPrice(new BigDecimal("52.00"))
                    .supplier(s3)
                    .status("ACTIVE")
                    .build());

            // Azithral 500 batch
            batchRepository.save(Batch.builder()
                    .medicine(m8)
                    .batchNumber("AZI-771")
                    .expiryDate(today.plusMonths(15))
                    .quantity(60)
                    .purchasePrice(new BigDecimal("92.00"))
                    .mrp(new BigDecimal("132.00"))
                    .sellingPrice(new BigDecimal("125.00"))
                    .supplier(s2)
                    .status("ACTIVE")
                    .build());

            // 6. Customers
            Customer cust1 = customerRepository.save(Customer.builder()
                    .name("Ramesh K. Joshi")
                    .mobileNumber("9822012345")
                    .email("ramesh.joshi@gmail.com")
                    .address("Flat 302, Sai Residency, Model Colony, Pune")
                    .totalPurchases(new BigDecimal("1850.00"))
                    .build());

            Customer cust2 = customerRepository.save(Customer.builder()
                    .name("Sunita S. Kulkarni")
                    .mobileNumber("9890145678")
                    .email("sunita.k@outlook.com")
                    .address("Bungalow 7, Mayur Colony, Kothrud, Pune")
                    .totalPurchases(new BigDecimal("940.00"))
                    .build());

            // 7. Historical Sales (Past 5 days + Today)
            createHistoricalSale(cust1, today.minusDays(4), "INV-20261116-001", "CASH", m1, 2, new BigDecimal("210.00"), new BigDecimal("165.00"), new BigDecimal("223.50"));
            createHistoricalSale(cust2, today.minusDays(3), "INV-20261117-002", "UPI", m2, 5, new BigDecimal("32.00"), new BigDecimal("22.00"), new BigDecimal("33.50"));
            createHistoricalSale(null, today.minusDays(2), "INV-20261118-003", "CARD", m3, 1, new BigDecimal("140.00"), new BigDecimal("105.00"), new BigDecimal("145.00"));
            createHistoricalSale(cust1, today.minusDays(1), "INV-20261119-004", "UPI", m5, 2, new BigDecimal("185.00"), new BigDecimal("138.00"), new BigDecimal("198.00"));
            createHistoricalSale(null, today, "INV-20261120-005", "CASH", m2, 3, new BigDecimal("32.00"), new BigDecimal("22.00"), new BigDecimal("33.50"));

            // 8. Monthly Expenses
            expenseRepository.save(Expense.builder()
                    .category("RENT")
                    .title("Shop Commercial Rent - Health Plaza")
                    .amount(new BigDecimal("18000.00"))
                    .expenseDate(today.withDayOfMonth(1))
                    .paymentMethod("BANK_TRANSFER")
                    .notes("Monthly rent paid via NEFT to landlord")
                    .build());

            expenseRepository.save(Expense.builder()
                    .category("ELECTRICITY")
                    .title("MSEDCL Pharmacy Commercial Power Bill")
                    .amount(new BigDecimal("3450.00"))
                    .expenseDate(today.withDayOfMonth(5))
                    .paymentMethod("UPI")
                    .notes("Includes cold storage / medicine refrigerator power")
                    .build());

            expenseRepository.save(Expense.builder()
                    .category("SALARY")
                    .title("Assistant Pharmacist Monthly Salary")
                    .amount(new BigDecimal("15000.00"))
                    .expenseDate(today.withDayOfMonth(7))
                    .paymentMethod("BANK_TRANSFER")
                    .notes("Salary for D.Pharm assistant")
                    .build());

            expenseRepository.save(Expense.builder()
                    .category("OTHER")
                    .title("Sanitization & Packaging Supplies")
                    .amount(new BigDecimal("850.00"))
                    .expenseDate(today.minusDays(3))
                    .paymentMethod("CASH")
                    .notes("Paper medicine bags and thermal receipt rolls")
                    .build());

            log.info("MediStock sample data successfully seeded!");
        }
    }

    private void createHistoricalSale(Customer customer, LocalDate date, String invNo, String paymentMethod,
                                      Medicine med, int qty, BigDecimal unitPrice, BigDecimal cost, BigDecimal mrp) {
        BigDecimal total = unitPrice.multiply(BigDecimal.valueOf(qty));
        BigDecimal profit = (unitPrice.subtract(cost)).multiply(BigDecimal.valueOf(qty));

        List<Batch> batches = batchRepository.findByMedicineId(med.getId());
        Batch batch = batches.isEmpty() ? null : batches.get(0);

        Sale sale = Sale.builder()
                .invoiceNumber(invNo)
                .customer(customer)
                .customerName(customer != null ? customer.getName() : "Walk-in Customer")
                .customerPhone(customer != null ? customer.getMobileNumber() : "9800000000")
                .doctorName("Dr. S. Patil")
                .saleDate(date)
                .subtotal(total)
                .discountAmount(BigDecimal.ZERO)
                .taxAmount(BigDecimal.ZERO)
                .totalAmount(total)
                .totalProfit(profit)
                .paymentMethod(paymentMethod)
                .paymentStatus("PAID")
                .items(new ArrayList<>())
                .build();

        Sale saved = saleRepository.save(sale);

        if (batch != null) {
            SaleItem item = SaleItem.builder()
                    .sale(saved)
                    .medicine(med)
                    .batch(batch)
                    .quantity(qty)
                    .unitPrice(unitPrice)
                    .purchaseCost(cost)
                    .mrp(mrp)
                    .discount(BigDecimal.ZERO)
                    .totalPrice(total)
                    .profit(profit)
                    .build();
            saleItemRepository.save(item);
        }
    }
}
