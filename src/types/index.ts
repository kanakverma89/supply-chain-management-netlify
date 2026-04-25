export type UserRole = "admin" | "supplier" | "warehouse_manager";

export type AuthProfile = {
  id: string;
  email: string;
  full_name: string;
  role: UserRole;
  company_name: string | null;
};

export type SessionPayload = {
  accessToken: string;
  refreshToken: string;
  expiresAt: number | null;
  user: {
    id: string;
    email?: string;
  };
};

export type AuthResponse = {
  session: SessionPayload | null;
  profile: AuthProfile;
};

export type SupplierOption = {
  id: string;
  full_name: string;
  company_name: string | null;
};

export type WarehouseOption = {
  id: string;
  name: string;
  location: string;
};

export type Product = {
  id: string;
  name: string;
  sku: string;
  category: string;
  price: number;
  description: string | null;
  reorder_threshold: number;
  supplier_id: string | null;
  supplier?: SupplierOption | null;
  created_at: string;
  updated_at: string;
};

export type InventoryRecord = {
  id: string;
  quantity: number;
  reserved_quantity: number;
  updated_at: string;
  product: Pick<Product, "id" | "name" | "sku" | "category" | "reorder_threshold">;
  warehouse: WarehouseOption;
};

export type OrderStatus = "pending" | "shipped" | "delivered";
export type ShipmentStatus = "pending" | "in_transit" | "delivered";

export type TimelineEntry = {
  label: string;
  timestamp: string;
  note?: string;
};

export type Shipment = {
  id: string;
  order_id: string;
  tracking_number: string;
  carrier: string;
  status: ShipmentStatus;
  dispatched_at: string | null;
  delivered_at: string | null;
  timeline: TimelineEntry[];
  order?: {
    id: string;
    order_number: string;
    status: OrderStatus;
    quantity: number;
    product: Pick<Product, "id" | "name" | "sku">;
    warehouse: Pick<WarehouseOption, "id" | "name">;
  };
};

export type Order = {
  id: string;
  order_number: string;
  product_id: string;
  supplier_id: string;
  warehouse_id: string;
  quantity: number;
  unit_cost: number;
  status: OrderStatus;
  expected_delivery: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
  product?: Pick<Product, "id" | "name" | "sku">;
  warehouse?: Pick<WarehouseOption, "id" | "name">;
  supplier?: SupplierOption;
  shipment?: Shipment | null;
};

export type AuditLog = {
  id: string;
  actor_id: string;
  actor_role: UserRole;
  entity_type: string;
  entity_id: string;
  action: string;
  metadata: Record<string, unknown>;
  created_at: string;
  actor?: {
    id: string;
    full_name: string;
    role: UserRole;
  };
};

export type DashboardKpis = {
  total_inventory: number;
  pending_orders: number;
  delivered_shipments: number;
  low_stock_items: number;
};

export type ChartDatum = {
  name: string;
  value?: number;
  available?: number;
  lowStock?: boolean;
};

export type DashboardResponse = {
  kpis: DashboardKpis;
  charts: {
    orderStatus: ChartDatum[];
    inventoryByCategory: ChartDatum[];
    stockLevels: ChartDatum[];
  };
};

export type ReferenceData = {
  suppliers: SupplierOption[];
  warehouses: WarehouseOption[];
};
