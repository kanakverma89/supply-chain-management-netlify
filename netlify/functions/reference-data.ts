import type { Config } from "@netlify/functions";
import { createServiceClient } from "./_shared/db";
import { requireAuth } from "./_shared/auth";
import { errorResponse, handleOptions, json } from "./_shared/http";

export default async (req: Request) => {
  const preflight = handleOptions(req);
  if (preflight) return preflight;

  try {
    await requireAuth(req);

    if (req.method !== "GET") {
      return errorResponse("Method not allowed", 405);
    }

    const supabase = createServiceClient();
    const [{ data: suppliers, error: suppliersError }, { data: warehouses, error: warehousesError }] =
      await Promise.all([
        supabase
          .from("user_profiles")
          .select("id, full_name, company_name")
          .eq("role", "supplier")
          .order("full_name", { ascending: true }),
        supabase.from("warehouses").select("id, name, location").order("name", { ascending: true }),
      ]);

    if (suppliersError || warehousesError) {
      return errorResponse(
        suppliersError?.message ?? warehousesError?.message ?? "Could not load reference data",
        500,
      );
    }

    return json({
      suppliers: suppliers ?? [],
      warehouses: warehouses ?? [],
    });
  } catch (error) {
    if (error instanceof Response) return error;
    return errorResponse(
      "Reference data request failed",
      500,
      error instanceof Error ? error.message : "Unknown error",
    );
  }
};

export const config: Config = {
  path: "/api/reference-data",
};
