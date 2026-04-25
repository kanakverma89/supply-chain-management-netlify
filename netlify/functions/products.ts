import type { Config } from "@netlify/functions";
import { createServiceClient } from "./_shared/db";
import { createAuditLog } from "./_shared/audit";
import { requireAuth, requireRole } from "./_shared/auth";
import { errorResponse, handleOptions, json, parseJson } from "./_shared/http";

type ProductPayload = {
  id?: string;
  name: string;
  sku: string;
  category: string;
  price: number;
  description?: string | null;
  reorder_threshold?: number;
  supplier_id?: string | null;
};

export default async (req: Request) => {
  const preflight = handleOptions(req);
  if (preflight) return preflight;

  try {
    const auth = await requireAuth(req);
    const supabase = createServiceClient();

    if (req.method === "GET") {
      const { data, error } = await supabase
        .from("products")
        .select("*, supplier:user_profiles!products_supplier_id_fkey(id, full_name, company_name)")
        .order("created_at", { ascending: false });

      if (error) {
        return errorResponse(error.message, 500);
      }

      return json({ products: data });
    }

    requireRole(auth.profile.role, ["admin"]);

    if (req.method === "POST") {
      const body = await parseJson<ProductPayload>(req);

      const { data, error } = await supabase
        .from("products")
        .insert({
          name: body.name,
          sku: body.sku,
          category: body.category,
          price: body.price,
          description: body.description ?? null,
          reorder_threshold: body.reorder_threshold ?? 20,
          supplier_id: body.supplier_id ?? null,
          created_by: auth.profile.id,
        })
        .select()
        .single();

      if (error || !data) {
        return errorResponse(error?.message ?? "Could not create product", 400);
      }

      await createAuditLog({
        actorId: auth.profile.id,
        actorRole: auth.profile.role,
        entityType: "product",
        entityId: data.id,
        action: "create",
        metadata: { sku: data.sku, name: data.name },
      });

      return json({ product: data }, 201);
    }

    if (req.method === "PUT") {
      const body = await parseJson<ProductPayload>(req);
      if (!body.id) {
        return errorResponse("Product id is required", 400);
      }

      const { data, error } = await supabase
        .from("products")
        .update({
          name: body.name,
          sku: body.sku,
          category: body.category,
          price: body.price,
          description: body.description ?? null,
          reorder_threshold: body.reorder_threshold ?? 20,
          supplier_id: body.supplier_id ?? null,
        })
        .eq("id", body.id)
        .select()
        .single();

      if (error || !data) {
        return errorResponse(error?.message ?? "Could not update product", 400);
      }

      await createAuditLog({
        actorId: auth.profile.id,
        actorRole: auth.profile.role,
        entityType: "product",
        entityId: data.id,
        action: "update",
        metadata: { sku: data.sku, name: data.name },
      });

      return json({ product: data });
    }

    if (req.method === "DELETE") {
      const url = new URL(req.url);
      const id = url.searchParams.get("id");

      if (!id) {
        return errorResponse("Product id is required", 400);
      }

      const { error } = await supabase.from("products").delete().eq("id", id);

      if (error) {
        return errorResponse(error.message, 400);
      }

      await createAuditLog({
        actorId: auth.profile.id,
        actorRole: auth.profile.role,
        entityType: "product",
        entityId: id,
        action: "delete",
      });

      return json({ success: true });
    }

    return errorResponse("Method not allowed", 405);
  } catch (error) {
    if (error instanceof Response) return error;
    return errorResponse(
      "Products request failed",
      500,
      error instanceof Error ? error.message : "Unknown error",
    );
  }
};

export const config: Config = {
  path: "/api/products",
};
