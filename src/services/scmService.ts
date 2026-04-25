import { apiClient } from "@/services/apiClient";
import type {
  AuditLog,
  DashboardResponse,
  InventoryRecord,
  Order,
  Product,
  ReferenceData,
  Shipment,
} from "@/types";

export const scmService = {
  getDashboard: () => apiClient.request<DashboardResponse>("/api/dashboard"),
  getProducts: async () => (await apiClient.request<{ products: Product[] }>("/api/products")).products,
  saveProduct: async (payload: Partial<Product>) =>
    (await apiClient.request<{ product: Product }>("/api/products", {
      method: payload.id ? "PUT" : "POST",
      body: payload,
    })).product,
  deleteProduct: async (id: string) =>
    apiClient.request<{ success: boolean }>(`/api/products?id=${id}`, { method: "DELETE" }),
  getInventory: async () =>
    (await apiClient.request<{ inventory: InventoryRecord[] }>("/api/inventory")).inventory,
  saveInventory: async (payload: Partial<InventoryRecord> & Record<string, unknown>) =>
    (await apiClient.request<{ inventory: InventoryRecord }>("/api/inventory", {
      method: payload.id ? "PUT" : "POST",
      body: payload,
    })).inventory,
  getOrders: async () => (await apiClient.request<{ orders: Order[] }>("/api/orders")).orders,
  saveOrder: async (payload: Partial<Order> & Record<string, unknown>) =>
    (await apiClient.request<{ order: Order }>("/api/orders", {
      method: payload.id ? "PUT" : "POST",
      body: payload,
    })).order,
  getShipments: async () =>
    (await apiClient.request<{ shipments: Shipment[] }>("/api/shipments")).shipments,
  saveShipment: async (payload: Partial<Shipment> & Record<string, unknown>) =>
    (await apiClient.request<{ shipment: Shipment }>("/api/shipments", {
      method: payload.id ? "PUT" : "POST",
      body: payload,
    })).shipment,
  getAuditLogs: async () =>
    (await apiClient.request<{ logs: AuditLog[] }>("/api/audit-logs")).logs,
  getReferenceData: () => apiClient.request<ReferenceData>("/api/reference-data"),
};
