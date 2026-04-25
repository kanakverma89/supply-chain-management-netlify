import type { Config } from "@netlify/functions";
import { createServiceClient } from "./_shared/db";
import { createAuditLog } from "./_shared/audit";
import { requireAuth, requireRole } from "./_shared/auth";
import { errorResponse, handleOptions, json, parseJson } from "./_shared/http";

type OrderPayload = {
  id?: string;
  order_number: string;
  product_id: string;
  supplier_id: string;
  warehouse_id: string;
  quantity: number;
  unit_cost: number;
  status?: "pending" | "shipped" | "delivered";
  expected_delivery?: string | null;
  notes?: string | null;
};

export default async (req: Request) => {
  const preflight = handleOptions(req);
  if (preflight) return preflight;

  try {
    const auth = await requireAuth(req);
    const supabase = createServiceClient();

    if (req.method === "GET") {
      let query = supabase
        .from("orders")
        .select(
          "*, product:products(id, name, sku), warehouse:warehouses(id, name), supplier:user_profiles!orders_supplier_id_fkey(id, full_name, company_name), shipment:shipments(id, tracking_number, carrier, status, dispatched_at, delivered_at, timeline)",
        )
        .order("created_at", { ascending: false });

      if (auth.profile.role === "supplier") {
        query = query.eq("supplier_id", auth.profile.id);
      }

      const { data, error } = await query;

      if (error) {
        return errorResponse(error.message, 500);
      }

      return json({ orders: data });
    }

    requireRole(auth.profile.role, ["admin", "warehouse_manager"]);

    if (req.method === "POST") {
      const body = await parseJson<OrderPayload>(req);
      const { data, error } = await supabase
        .from("orders")
        .insert({
          order_number: body.order_number,
          product_id: body.product_id,
          supplier_id: body.supplier_id,
          warehouse_id: body.warehouse_id,
          quantity: body.quantity,
          unit_cost: body.unit_cost,
          status: body.status ?? "pending",
          expected_delivery: body.expected_delivery ?? null,
          notes: body.notes ?? null,
          created_by: auth.profile.id,
        })
        .select()
        .single();

      if (error || !data) {
        return errorResponse(error?.message ?? "Could not create order", 400);
      }

      await createAuditLog({
        actorId: auth.profile.id,
        actorRole: auth.profile.role,
        entityType: "order",
        entityId: data.id,
        action: "create",
        metadata: { order_number: data.order_number, status: data.status },
      });

      return json({ order: data }, 201);
    }

    if (req.method === "PUT") {
      const body = await parseJson<OrderPayload>(req);
      if (!body.id) {
        return errorResponse("Order id is required", 400);
      }

      const { data, error } = await supabase
        .from("orders")
        .update({
          order_number: body.order_number,
          product_id: body.product_id,
          supplier_id: body.supplier_id,
          warehouse_id: body.warehouse_id,
          quantity: body.quantity,
          unit_cost: body.unit_cost,
          status: body.status ?? "pending",
          expected_delivery: body.expected_delivery ?? null,
          notes: body.notes ?? null,
        })
        .eq("id", body.id)
        .select()
        .single();

      if (error || !data) {
        return errorResponse(error?.message ?? "Could not update order", 400);
      }

      await createAuditLog({
        actorId: auth.profile.id,
        actorRole: auth.profile.role,
        entityType: "order",
        entityId: data.id,
        action: "update",
        metadata: { order_number: data.order_number, status: data.status },
      });

      return json({ order: data });
    }

    return errorResponse("Method not allowed", 405);
  } catch (error) {
    if (error instanceof Response) return error;
    return errorResponse(
      "Orders request failed",
      500,
      error instanceof Error ? error.message : "Unknown error",
    );
  }
};

export const config: Config = {
  path: "/api/orders",
};
