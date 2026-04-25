import type { Config } from "@netlify/functions";
import { createServiceClient } from "./_shared/db";
import { createAuditLog } from "./_shared/audit";
import { requireAuth, requireRole } from "./_shared/auth";
import { errorResponse, handleOptions, json, parseJson } from "./_shared/http";

type TimelineEntry = {
  label: string;
  timestamp: string;
  note?: string;
};

type ShipmentPayload = {
  id?: string;
  order_id: string;
  tracking_number: string;
  carrier: string;
  status?: "pending" | "in_transit" | "delivered";
  dispatched_at?: string | null;
  delivered_at?: string | null;
  timeline?: TimelineEntry[];
};

export default async (req: Request) => {
  const preflight = handleOptions(req);
  if (preflight) return preflight;

  try {
    const auth = await requireAuth(req);
    const supabase = createServiceClient();

    if (req.method === "GET") {
      const { data, error } = await supabase
        .from("shipments")
        .select(
          "*, order:orders(id, order_number, status, quantity, product:products(id, name, sku), warehouse:warehouses(id, name))",
        )
        .order("updated_at", { ascending: false });

      if (error) {
        return errorResponse(error.message, 500);
      }

      return json({ shipments: data });
    }

    requireRole(auth.profile.role, ["admin", "warehouse_manager"]);

    if (req.method === "POST") {
      const body = await parseJson<ShipmentPayload>(req);
      const { data, error } = await supabase
        .from("shipments")
        .insert({
          order_id: body.order_id,
          tracking_number: body.tracking_number,
          carrier: body.carrier,
          status: body.status ?? "pending",
          dispatched_at: body.dispatched_at ?? null,
          delivered_at: body.delivered_at ?? null,
          timeline: body.timeline ?? [],
        })
        .select()
        .single();

      if (error || !data) {
        return errorResponse(error?.message ?? "Could not create shipment", 400);
      }

      await createAuditLog({
        actorId: auth.profile.id,
        actorRole: auth.profile.role,
        entityType: "shipment",
        entityId: data.id,
        action: "create",
        metadata: { tracking_number: data.tracking_number, status: data.status },
      });

      return json({ shipment: data }, 201);
    }

    if (req.method === "PUT") {
      const body = await parseJson<ShipmentPayload>(req);
      if (!body.id) {
        return errorResponse("Shipment id is required", 400);
      }

      const { data, error } = await supabase
        .from("shipments")
        .update({
          order_id: body.order_id,
          tracking_number: body.tracking_number,
          carrier: body.carrier,
          status: body.status ?? "pending",
          dispatched_at: body.dispatched_at ?? null,
          delivered_at: body.delivered_at ?? null,
          timeline: body.timeline ?? [],
        })
        .eq("id", body.id)
        .select()
        .single();

      if (error || !data) {
        return errorResponse(error?.message ?? "Could not update shipment", 400);
      }

      await createAuditLog({
        actorId: auth.profile.id,
        actorRole: auth.profile.role,
        entityType: "shipment",
        entityId: data.id,
        action: "update",
        metadata: { tracking_number: data.tracking_number, status: data.status },
      });

      return json({ shipment: data });
    }

    return errorResponse("Method not allowed", 405);
  } catch (error) {
    if (error instanceof Response) return error;
    return errorResponse(
      "Shipments request failed",
      500,
      error instanceof Error ? error.message : "Unknown error",
    );
  }
};

export const config: Config = {
  path: "/api/shipments",
};
