import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Layout from './components/layout/Layout';
import LoginPage from './pages/LoginPage';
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

const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-900">
        <div className="w-8 h-8 border-3 border-teal-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return children;
};

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />

          {/* Protected Pharmacy Dashboard Layout */}
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <Layout />
              </ProtectedRoute>
            }
          >
            <Route index element={<Navigate to="/dashboard" replace />} />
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
