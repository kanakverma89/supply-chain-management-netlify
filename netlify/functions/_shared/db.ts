import { createClient } from "@supabase/supabase-js";
import { requireEnv } from "./env";

type Json = string | number | boolean | null | { [key: string]: Json } | Json[];

export type Database = {
  public: {
    Tables: {
      user_profiles: {
        Row: {
          id: string;
          email: string;
          full_name: string;
          role: "admin" | "supplier" | "warehouse_manager";
          company_name: string | null;
          created_at: string;
        };
        Insert: {
          id: string;
          email: string;
          full_name: string;
          role: "admin" | "supplier" | "warehouse_manager";
          company_name?: string | null;
        };
        Update: Partial<{
          email: string;
          full_name: string;
          role: "admin" | "supplier" | "warehouse_manager";
          company_name: string | null;
        }>;
      };
      warehouses: {
        Row: {
          id: string;
          name: string;
          location: string;
          manager_id: string | null;
          created_at: string;
        };
      };
      products: {
        Row: {
          id: string;
          name: string;
          sku: string;
          category: string;
          price: number;
          description: string | null;
          reorder_threshold: number;
          supplier_id: string | null;
          created_by: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          name: string;
          sku: string;
          category: string;
          price: number;
          description?: string | null;
          reorder_threshold?: number;
          supplier_id?: string | null;
          created_by: string;
        };
        Update: Partial<{
          name: string;
          sku: string;
          category: string;
          price: number;
          description: string | null;
          reorder_threshold: number;
          supplier_id: string | null;
        }>;
      };
      inventory: {
        Row: {
          id: string;
          product_id: string;
          warehouse_id: string;
          quantity: number;
          reserved_quantity: number;
          updated_at: string;
        };
        Insert: {
          product_id: string;
          warehouse_id: string;
          quantity: number;
          reserved_quantity?: number;
        };
        Update: Partial<{
          product_id: string;
          warehouse_id: string;
          quantity: number;
          reserved_quantity: number;
        }>;
      };
      orders: {
        Row: {
          id: string;
          order_number: string;
          product_id: string;
          supplier_id: string;
          warehouse_id: string;
          quantity: number;
          unit_cost: number;
          status: "pending" | "shipped" | "delivered";
          expected_delivery: string | null;
          notes: string | null;
          created_by: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          order_number: string;
          product_id: string;
          supplier_id: string;
          warehouse_id: string;
          quantity: number;
          unit_cost: number;
          status?: "pending" | "shipped" | "delivered";
          expected_delivery?: string | null;
          notes?: string | null;
          created_by: string;
        };
        Update: Partial<{
          product_id: string;
          supplier_id: string;
          warehouse_id: string;
          quantity: number;
          unit_cost: number;
          status: "pending" | "shipped" | "delivered";
          expected_delivery: string | null;
          notes: string | null;
        }>;
      };
      shipments: {
        Row: {
          id: string;
          order_id: string;
          tracking_number: string;
          carrier: string;
          status: "pending" | "in_transit" | "delivered";
          dispatched_at: string | null;
          delivered_at: string | null;
          timeline: Json;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          order_id: string;
          tracking_number: string;
          carrier: string;
          status?: "pending" | "in_transit" | "delivered";
          dispatched_at?: string | null;
          delivered_at?: string | null;
          timeline?: Json;
        };
        Update: Partial<{
          tracking_number: string;
          carrier: string;
          status: "pending" | "in_transit" | "delivered";
          dispatched_at: string | null;
          delivered_at: string | null;
          timeline: Json;
        }>;
      };
      audit_logs: {
        Row: {
          id: string;
          actor_id: string;
          actor_role: string;
          entity_type: string;
          entity_id: string;
          action: string;
          metadata: Json;
          created_at: string;
        };
        Insert: {
          actor_id: string;
          actor_role: string;
          entity_type: string;
          entity_id: string;
          action: string;
          metadata?: Json;
        };
      };
    };
    Views: {
      inventory_summary: {
        Row: {
          product_id: string;
          product_name: string;
          sku: string;
          category: string;
          reorder_threshold: number;
          total_quantity: number;
          available_quantity: number;
          low_stock: boolean;
        };
      };
      dashboard_kpis: {
        Row: {
          total_inventory: number;
          pending_orders: number;
          delivered_shipments: number;
          low_stock_items: number;
        };
      };
    };
  };
};

export const createServiceClient = () =>
  createClient<Database>(
    requireEnv("SUPABASE_URL"),
    requireEnv("SUPABASE_SERVICE_ROLE_KEY"),
    {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    },
  );

export const createAnonClient = () =>
  createClient<Database>(
    requireEnv("SUPABASE_URL"),
    requireEnv("SUPABASE_ANON_KEY"),
    {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    },
  );
