import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Layout from './components/layout/Layout';
import DashboardPage from './pages/DashboardPage';
import MedicineManagementPage from './pages/MedicineManagementPage';
import PurchaseManagementPage from './pages/PurchaseManagementPage';
import InventoryPage from './pages/InventoryPage';
import SalesPOSPage from './pages/SalesPOSPage';
import SalesHistoryPage from './pages/SalesHistoryPage';
import SupplierManagementPage from './pages/SupplierManagementPage';
import CustomerManagementPage from './pages/CustomerManagementPage';
import ExpenseManagementPage from './pages/ExpenseManagementPage';
import ReportsPage from './pages/ReportsPage';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Pharmacy Dashboard Direct Layout - No Login Required */}
          <Route path="/" element={<Layout />}>
            <Route index element={<Navigate to="/dashboard" replace />} />
            <Route path="login" element={<Navigate to="/dashboard" replace />} />
            <Route path="dashboard" element={<DashboardPage />} />
            <Route path="pos" element={<SalesPOSPage />} />
            <Route path="medicines" element={<MedicineManagementPage />} />
            <Route path="purchases" element={<PurchaseManagementPage />} />
            <Route path="inventory" element={<InventoryPage />} />
            <Route path="sales" element={<SalesHistoryPage />} />
            <Route path="suppliers" element={<SupplierManagementPage />} />
            <Route path="customers" element={<CustomerManagementPage />} />
            <Route path="expenses" element={<ExpenseManagementPage />} />
            <Route path="reports" element={<ReportsPage />} />
          </Route>

          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
