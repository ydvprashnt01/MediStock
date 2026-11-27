# MediStock – Smart Medical Store Management System

MediStock is a comprehensive, production-oriented Medical Store Management System tailored specifically for independent and retail pharmacies in India. It manages medicines, wholesale purchases, batch-wise inventory (FEFO), Point of Sale (POS) counter billing with printable tax invoices, suppliers, customers, expenses, and net profit analytics.

---

## Technology Stack

- **Frontend**: React.js (v19) + Vite + Tailwind CSS (v4)
- **Icons**: Lucide React
- **Data Visualizations & Charts**: Recharts
- **API Client**: Axios (with JWT Interceptor)
- **Backend**: Java 25 (LTS) + Spring Boot 3.5.16
- **Security**: Spring Security 6 + JJWT (JSON Web Token)
- **ORM / Database**: Spring Data JPA / Hibernate + MySQL 8.0
- **Build Tools**: Apache Maven 3.9 + Node.js 20 & npm 10

---

## Key Modules & Features

1. **Dashboard**
   - Real-time KPIs: Today's Sales, Today's Gross Profit, Today's Net Profit, Monthly Revenue, Total Inventory Valuation, Retail Worth.
   - Dynamic alert cards for Low Stock, Expiring within 60 Days, and Expired Stock.
   - Recharts visual trend graphs for sales vs. profit over the last 7 days.
   - Top selling medicines list and recent counter bills.

2. **Medicine Catalog Management**
   - Fields: Brand Name, Generic / Salt Name, Category, Manufacturer, Dosage Form (Tablet, Syrup, Capsule, etc.), Strength, Barcode / EAN, MRP, Min Stock Threshold, Prescription Required (Rx).
   - Fast live search by brand, salt, barcode, or manufacturer.
   - Category and status filters.
   - View stock breakdown with live FEFO batch details.

3. **Purchase Management**
   - Record medicine wholesale deliveries from distributors.
   - Dynamic multi-item bill entry: select medicine, specify batch number, expiry date, quantity, purchase rate, MRP, and retail selling price.
   - Automatically creates or increments inventory batches, increases medicine stock, and updates supplier balance due.
   - View full distributor invoices.

4. **Batch Inventory & FEFO (First Expiry, First Out)**
   - Strict batch-level inventory tracking.
   - Color-coded badges for Active, Expiring Soon, and Expired.
   - **Automatic Blocking**: Expired medicines cannot be sold at the POS counter under any circumstance.
   - **Stock Adjustment**: Reconcile stock discrepancies (Breakage, Damaged, Expired write-off, Physical count surplus).
   - Audit trail history for every stock change.

5. **Point of Sale (POS) Counter Billing**
   - Instant search by brand, salt, or barcode scanner.
   - Automatic FEFO batch suggestion (dispenses the earliest expiring non-expired batch first) with manual override.
   - Real-time inventory boundary check (never permits selling more than available batch stock).
   - Dynamic item discount, bill discount, and GST calculation.
   - Multi-payment support: Cash, UPI / QR, Card POS.
   - Generates unique tax invoice numbers (e.g. `INV-YYYYMMDD-XXXX`).
   - Professional Pharmacy Printable Tax Invoice with store details, Drug License numbers (20B/21B), GSTIN, batch/expiry breakdown, and print styling.

6. **Suppliers & Wholesalers**
   - Supplier directory with GSTIN and Drug License details.
   - Purchase history tracking.
   - Outstanding balance due tracker and "Pay Due" ledger recording.

7. **Customers / Patients**
   - Customer profile database (Name, Mobile, Address).
   - Automatic customer profile creation from POS checkout.
   - Lifetime order value and past purchase receipts.

8. **Business Expense Tracker**
   - Track categorized operating costs: Shop Rent, Electricity Bills, Staff Salaries, Delivery/Transport, and Other Expenses.
   - Automatically computes Net Profit = Gross Profit - Operating Expenses.

9. **Reports & Business Intelligence**
   - Period filters: Today, Last 7 Days, This Month, Annual, or Custom Date Range.
   - Gross vs. Net Profit analytics.
   - Current inventory asset valuation and expired stock loss tracking.
   - Payment method share (Cash vs. UPI vs. Card).
   - Medicine-wise profit margin rankings.
   - **One-click CSV exports** for Sales Invoices, Purchase Orders, and Inventory Valuations.

---

## Default Seed Credentials

- **Username**: `admin`
- **Password**: `Admin@123`
*(A convenient 1-click "Fill Demo Admin Credentials" button is provided on the Login page)*

---

## How to Run the Application

### 1. Database
Make sure MySQL is running on `localhost:3306`. The application automatically uses the `medistock_db` database configured in `backend/src/main/resources/application.properties`.

### 2. Backend (Spring Boot)
Open a terminal in the `backend` folder:
```bash
cd backend
mvn spring-boot:run
```
Backend API will start at: `http://localhost:8080`

### 3. Frontend (React + Vite)
Open a terminal in the `frontend` folder:
```bash
cd frontend
npm run dev
```
Frontend dashboard will be accessible at: `http://localhost:5173`
