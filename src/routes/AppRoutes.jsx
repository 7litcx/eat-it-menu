import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';

// Layouts
import MenuLayout from '../layouts/MenuLayout';
import DashboardLayout from '../layouts/DashboardLayout';

// Customer Pages
import MenuPage from '../pages/menu/MenuPage';
import ProductPage from '../pages/menu/ProductPage';
import CheckoutPage from '../pages/menu/CheckoutPage';
import OrderPage from '../pages/menu/OrderPage';

// Auth Pages
import LoginPage from '../pages/auth/LoginPage';

// Dashboard Pages
import DashboardPage from '../pages/dashboard/DashboardPage';
import OrdersPage from '../pages/dashboard/OrdersPage';
import ProductsPage from '../pages/dashboard/ProductsPage';
import CategoriesPage from '../pages/dashboard/CategoriesPage';
import OptionsPage from '../pages/dashboard/OptionsPage';
import ReportsPage from '../pages/dashboard/ReportsPage';
import SettingsPage from '../pages/dashboard/SettingsPage';
import StaffPage from '../pages/dashboard/StaffPage';

export default function AppRoutes() {
  return (
    <Routes>
      {/* Root redirect to menu */}
      <Route path="/" element={<Navigate to="/menu" replace />} />

      {/* Customer Menu Routes */}
      <Route path="/menu" element={<MenuLayout />}>
        <Route index element={<MenuPage />} />
        <Route path="product/:id" element={<ProductPage />} />
        <Route path="cart" element={<Navigate to="/menu/checkout" replace />} />
        <Route path="checkout" element={<CheckoutPage />} />
        <Route path="order/:id" element={<OrderPage />} />
      </Route>

      {/* Auth Route */}
      <Route path="/admin/login" element={<LoginPage />} />

      {/* Dashboard Routes (Unified for Admin & Cashier) */}
      <Route path="/admin" element={<DashboardLayout />}>
        <Route index element={<DashboardPage />} />
        <Route path="orders" element={<OrdersPage />} />
        <Route path="products" element={<ProductsPage />} />
        <Route path="categories" element={<CategoriesPage />} />
        <Route path="options" element={<OptionsPage />} />
        <Route path="reports" element={<ReportsPage />} />
        <Route path="settings" element={<SettingsPage />} />
        <Route path="staff" element={<StaffPage />} />
      </Route>

      {/* Catch-all */}
      <Route path="*" element={<Navigate to="/menu" replace />} />
    </Routes>
  );
}
