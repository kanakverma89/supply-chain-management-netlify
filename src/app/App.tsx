import { Route, Routes } from "react-router-dom";
import { AppShell } from "@/components/layout/AppShell";
import { ProtectedRoute } from "@/components/layout/ProtectedRoute";
import { AuditLogsPage } from "@/pages/AuditLogsPage";
import { DashboardPage } from "@/pages/DashboardPage";
import { InventoryPage } from "@/pages/InventoryPage";
import { LoginPage } from "@/pages/LoginPage";
import { OrdersPage } from "@/pages/OrdersPage";
import { ProductsPage } from "@/pages/ProductsPage";
import { ShipmentsPage } from "@/pages/ShipmentsPage";
import { NotFoundPage } from "@/pages/NotFoundPage";

export const App = () => (
  <Routes>
    <Route path="/login" element={<LoginPage />} />
    <Route
      path="/"
      element={
        <ProtectedRoute>
          <AppShell>
            <DashboardPage />
          </AppShell>
        </ProtectedRoute>
      }
    />
    <Route
      path="/products"
      element={
        <ProtectedRoute>
          <AppShell>
            <ProductsPage />
          </AppShell>
        </ProtectedRoute>
      }
    />
    <Route
      path="/inventory"
      element={
        <ProtectedRoute>
          <AppShell>
            <InventoryPage />
          </AppShell>
        </ProtectedRoute>
      }
    />
    <Route
      path="/orders"
      element={
        <ProtectedRoute>
          <AppShell>
            <OrdersPage />
          </AppShell>
        </ProtectedRoute>
      }
    />
    <Route
      path="/shipments"
      element={
        <ProtectedRoute>
          <AppShell>
            <ShipmentsPage />
          </AppShell>
        </ProtectedRoute>
      }
    />
    <Route
      path="/audit-logs"
      element={
        <ProtectedRoute roles={["admin"]}>
          <AppShell>
            <AuditLogsPage />
          </AppShell>
        </ProtectedRoute>
      }
    />
    <Route path="*" element={<NotFoundPage />} />
  </Routes>
);
