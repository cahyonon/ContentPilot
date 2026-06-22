import React from "react";
import { createBrowserRouter, Navigate } from "react-router-dom";
import { useAuthStore } from "../stores/auth.store";

// Layouts
import { AuthLayout } from "../layouts/AuthLayout";
import { AppLayout } from "../layouts/AppLayout";
import { AdminLayout } from "../layouts/AdminLayout";

// Pages
import { LoginPage } from "../pages/LoginPage";
import { RegisterPage } from "../pages/RegisterPage";
import { DashboardPage } from "../pages/DashboardPage";
import { CalendarPage } from "../pages/CalendarPage";
import { QueuePage } from "../pages/QueuePage";
import { SocialAccountsPage } from "../pages/SocialAccountsPage";
import { GalleryPage } from "../pages/GalleryPage";
import { PostsPage } from "../pages/PostsPage";
import { PostDetailPage } from "../pages/PostDetailPage";
import { UsagePage } from "../pages/UsagePage";
import { SubscriptionPage } from "../pages/SubscriptionPage";
import { BillingPage } from "../pages/BillingPage";
import { InvoicePage } from "../pages/InvoicePage";
import { AuditPage } from "../pages/AuditPage";
import { SettingsPage } from "../pages/SettingsPage";
import { AdminPage } from "../pages/AdminPage";
import { WizardPage } from "../pages/WizardPage";
import { WizardSuccessPage } from "../pages/WizardSuccessPage";

// Original Mockup Prototype Reference App
import PrototypeApp from "../App";

// Route Guards
const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  return isAuthenticated ? <>{children}</> : <Navigate to="/login" replace />;
};

const GuestRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  return !isAuthenticated ? <>{children}</> : <Navigate to="/dashboard" replace />;
};

export const router = createBrowserRouter([
  // Guest Routes
  {
    element: (
      <GuestRoute>
        <AuthLayout />
      </GuestRoute>
    ),
    children: [
      { path: "/login", element: <LoginPage /> },
      { path: "/register", element: <RegisterPage /> },
    ]
  },
  
  // Logged In App Routes
  {
    element: (
      <ProtectedRoute>
        <AppLayout />
      </ProtectedRoute>
    ),
    children: [
      { path: "/", element: <Navigate to="/dashboard" replace /> },
      { path: "/dashboard", element: <DashboardPage /> },
      { path: "/calendar", element: <CalendarPage /> },
      { path: "/queue", element: <QueuePage /> },
      { path: "/social", element: <SocialAccountsPage /> },
      { path: "/gallery", element: <GalleryPage /> },
      { path: "/posts", element: <PostsPage /> },
      { path: "/posts/:id", element: <PostDetailPage /> },
      { path: "/usage", element: <UsagePage /> },
      { path: "/subscription", element: <SubscriptionPage /> },
      { path: "/billing", element: <BillingPage /> },
      { path: "/billing/invoices/:id", element: <InvoicePage /> },
      { path: "/audit", element: <AuditPage /> },
      { path: "/settings", element: <SettingsPage /> },
      { path: "/wizard", element: <WizardPage /> },
      { path: "/wizard-success", element: <WizardSuccessPage /> },
    ]
  },

  // Admin Routes
  {
    element: (
      <ProtectedRoute>
        <AdminLayout />
      </ProtectedRoute>
    ),
    children: [
      { path: "/admin", element: <AdminPage /> },
    ]
  },

  // Interactive Prototype SSOT Reference
  {
    path: "/prototype",
    element: <PrototypeApp />
  },

  // Fallback Catchall
  {
    path: "*",
    element: <Navigate to="/login" replace />
  }
]);
