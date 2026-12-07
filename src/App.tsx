import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppProvider, useApp } from './context/AppContext';
import { LoginPage } from './pages/LoginPage';
import { ForgotPasswordPage } from './pages/ForgotPasswordPage';
import { PortalSelectorPage } from './pages/PortalSelectorPage';
import { SuperAdminPortal } from './pages/super-admin/SuperAdminPortal';
import { SellerPortal } from './pages/seller/SellerPortal';

function RequireAuth({ children }: { children: React.ReactNode }) {
  const { user, loading } = useApp();
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FAFAF8] text-[13px] font-medium text-[#6B6B6B]">
        Loading New Heliouse...
      </div>
    );
  }
  if (!user) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

function AppRoutes() {
  const { user } = useApp();
  return (
    <Routes>
      <Route path="/" element={<Navigate to={user ? '/portals' : '/login'} replace />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      <Route
        path="/portals"
        element={
          <RequireAuth>
            <PortalSelectorPage />
          </RequireAuth>
        }
      />
      <Route
        path="/portal/super-admin"
        element={
          <RequireAuth>
            <SuperAdminPortal />
          </RequireAuth>
        }
      />
      <Route
        path="/portal/seller"
        element={
          <RequireAuth>
            <SellerPortal />
          </RequireAuth>
        }
      />
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AppProvider>
  );
}
