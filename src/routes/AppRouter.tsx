/**
 * App Router — All routes and layout composition.
 */

import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Provider } from 'react-redux';
import { PersistGate } from 'redux-persist/integration/react';
import { store, persistor } from '../app/store';
import { ToastProvider } from '../hooks/useToast';
import ProtectedRoute from './ProtectedRoute';
import Navbar from '../components/layout/Navbar';
import { Spinner } from '../components/ui';

// Lazy-loaded pages
const HomePage = lazy(() => import('../pages/HomePage'));
const LoginPage = lazy(() => import('../features/auth/components/LoginPage'));
const RegisterPage = lazy(() => import('../features/auth/components/RegisterPage'));
const ProfilePage = lazy(() => import('../features/auth/components/ProfilePage'));
const ProductsPage = lazy(() => import('../features/products/components/ProductsPage'));
const ProductDetailPage = lazy(() => import('../features/products/components/ProductDetailPage'));
const AdminProductsPage = lazy(() => import('../features/products/components/AdminProductsPage'));
const CartPage = lazy(() => import('../features/cart/components/CartPage'));
const OrdersPage = lazy(() => import('../features/orders/components/OrdersPage'));
const ReportsPage = lazy(() => import('../features/reports/components/ReportsPage'));

const LoadingFallback = () => (
  <div className="flex justify-center items-center h-64">
    <Spinner size="lg" />
  </div>
);

const AppLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="min-h-screen bg-ink-50">
    <Navbar />
    <main>
      <Suspense fallback={<LoadingFallback />}>
        {children}
      </Suspense>
    </main>
  </div>
);

const AppRouter: React.FC = () => (
  <Provider store={store}>
    <PersistGate loading={<LoadingFallback />} persistor={persistor}>
      <ToastProvider>
        <BrowserRouter>
          <AppLayout>
            <Routes>
              {/* Public routes */}
              <Route path="/" element={<HomePage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/products" element={<ProductsPage />} />
              <Route path="/products/:id" element={<ProductDetailPage />} />

              {/* Protected — any authenticated user */}
              <Route path="/cart" element={<ProtectedRoute><CartPage /></ProtectedRoute>} />
              <Route path="/orders" element={<ProtectedRoute><OrdersPage /></ProtectedRoute>} />
              <Route path="/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />

              {/* Protected — admin only */}
              <Route path="/admin/products" element={<ProtectedRoute requireAdmin><AdminProductsPage /></ProtectedRoute>} />
              <Route path="/reports" element={<ProtectedRoute requireAdmin><ReportsPage /></ProtectedRoute>} />

              {/* Catch-all */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </AppLayout>
        </BrowserRouter>
      </ToastProvider>
    </PersistGate>
  </Provider>
);

export default AppRouter;
