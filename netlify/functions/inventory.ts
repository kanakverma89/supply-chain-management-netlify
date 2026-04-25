import type { Config } from "@netlify/functions";
import { createServiceClient } from "./_shared/db";
import { createAuditLog } from "./_shared/audit";
import { requireAuth, requireRole } from "./_shared/auth";
import { errorResponse, handleOptions, json, parseJson } from "./_shared/http";

type InventoryPayload = {
  id?: string;
  product_id: string;
  warehouse_id: string;
  quantity: number;
  reserved_quantity?: number;
};

export default async (req: Request) => {
  const preflight = handleOptions(req);
  if (preflight) return preflight;

  try {
    const auth = await requireAuth(req);
    const supabase = createServiceClient();

    if (req.method === "GET") {
      const { data, error } = await supabase
        .from("inventory")
        .select(
          "id, quantity, reserved_quantity, updated_at, product:products(id, name, sku, category, reorder_threshold), warehouse:warehouses(id, name, location)",
        )
        .order("updated_at", { ascending: false });

      if (error) {
        return errorResponse(error.message, 500);
      }

      return json({ inventory: data });
    }

    requireRole(auth.profile.role, ["admin", "warehouse_manager"]);

    if (req.method === "POST") {
      const body = await parseJson<InventoryPayload>(req);
      const { data, error } = await supabase
        .from("inventory")
        .insert({
          product_id: body.product_id,
          warehouse_id: body.warehouse_id,
          quantity: body.quantity,
          reserved_quantity: body.reserved_quantity ?? 0,
        })
        .select()
        .single();

      if (error || !data) {
        return errorResponse(error?.message ?? "Could not create inventory record", 400);
      }

      await createAuditLog({
        actorId: auth.profile.id,
        actorRole: auth.profile.role,
        entityType: "inventory",
        entityId: data.id,
        action: "create",
        metadata: { quantity: data.quantity },
      });

      return json({ inventory: data }, 201);
    }

    if (req.method === "PUT") {
      const body = await parseJson<InventoryPayload>(req);

      if (!body.id) {
        return errorResponse("Inventory id is required", 400);
      }

      const { data, error } = await supabase
        .from("inventory")
        .update({
          product_id: body.product_id,
          warehouse_id: body.warehouse_id,
          quantity: body.quantity,
          reserved_quantity: body.reserved_quantity ?? 0,
        })
        .eq("id", body.id)
        .select()
        .single();

      if (error || !data) {
        return errorResponse(error?.message ?? "Could not update inventory", 400);
      }

      await createAuditLog({
        actorId: auth.profile.id,
        actorRole: auth.profile.role,
        entityType: "inventory",
        entityId: data.id,
        action: "update",
        metadata: { quantity: data.quantity },
      });

      return json({ inventory: data });
    }

    return errorResponse("Method not allowed", 405);
  } catch (error) {
    if (error instanceof Response) return error;
    return errorResponse(
      "Inventory request failed",
      500,
      error instanceof Error ? error.message : "Unknown error",
    );
  }
};

export const config: Config = {
  path: "/api/inventory",
};
