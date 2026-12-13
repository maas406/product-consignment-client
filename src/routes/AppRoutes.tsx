import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { ProtectedRoute } from './ProtectedRoute';
import { RoleRoute } from './RoleRoute';
import { AuthLayout } from '../layouts/AuthLayout';
import { DashboardLayout } from '../layouts/DashboardLayout';

// Public pages
import { LandingPage } from '../pages/public/LandingPage';
import { LoginPage } from '../pages/public/LoginPage';
import { RegisterPage } from '../pages/public/RegisterPage';

// Shared category management
import { CategoryManagementPage } from '../pages/shared/CategoryManagementPage';

// Consignor pages
import { ConsignorDashboard } from '../pages/consignor/ConsignorDashboard';
import { MyProductsPage } from '../pages/consignor/MyProductsPage';
import { AddProductPage } from '../pages/consignor/AddProductPage';
import { MyConsignmentsPage } from '../pages/consignor/MyConsignmentsPage';
import { ConsignorPaymentsPage } from '../pages/consignor/ConsignorPaymentsPage';
import { ConsignorReturnsPage } from '../pages/consignor/ConsignorReturnsPage';
import { ConsignorProfilePage } from '../pages/consignor/ConsignorProfilePage';

// Consignee pages
import { ConsigneeDashboard } from '../pages/consignee/ConsigneeDashboard';
import { ConsigneeBrowseProductsPage } from '../pages/consignee/ConsigneeBrowseProductsPage';
import { ConsigneeRequestsPage } from '../pages/consignee/ConsigneeRequestsPage';
import { ConsigneeInventoryPage } from '../pages/consignee/ConsigneeInventoryPage';
import { ConsigneePaymentsPage } from '../pages/consignee/ConsigneePaymentsPage';
import { ConsigneeReturnsPage } from '../pages/consignee/ConsigneeReturnsPage';
import { ConsigneeProfilePage } from '../pages/consignee/ConsigneeProfilePage';

export const AppRoutes: React.FC = () => {
  return (
    <Routes>
      {/* Public Landing Page */}
      <Route path="/" element={<LandingPage />} />

      {/* Auth Routes */}
      <Route element={<AuthLayout />}>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
      </Route>

      {/* Protected Routes */}
      <Route element={<ProtectedRoute />}>
        <Route element={<DashboardLayout />}>
          {/* CONSIGNOR PORTAL */}
          <Route element={<RoleRoute allowedRoles={['CONSIGNOR']} />}>
            <Route path="/consignor/dashboard" element={<ConsignorDashboard />} />
            <Route path="/consignor/products" element={<MyProductsPage />} />
            <Route path="/consignor/products/new" element={<AddProductPage />} />
            <Route path="/consignor/categories" element={<CategoryManagementPage />} />
            <Route path="/consignor/consignments" element={<MyConsignmentsPage />} />
            <Route path="/consignor/payments" element={<ConsignorPaymentsPage />} />
            <Route path="/consignor/returns" element={<ConsignorReturnsPage />} />
            <Route path="/consignor/profile" element={<ConsignorProfilePage />} />
          </Route>

          {/* CONSIGNEE PORTAL */}
          <Route element={<RoleRoute allowedRoles={['CONSIGNEE']} />}>
            <Route path="/consignee/dashboard" element={<ConsigneeDashboard />} />
            <Route path="/consignee/browse" element={<ConsigneeBrowseProductsPage />} />
            <Route path="/consignee/requests" element={<ConsigneeRequestsPage />} />
            <Route path="/consignee/inventory" element={<ConsigneeInventoryPage />} />
            <Route path="/consignee/payments" element={<ConsigneePaymentsPage />} />
            <Route path="/consignee/returns" element={<ConsigneeReturnsPage />} />
            <Route path="/consignee/profile" element={<ConsigneeProfilePage />} />
          </Route>
        </Route>
      </Route>

      {/* Fallback redirect */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};
