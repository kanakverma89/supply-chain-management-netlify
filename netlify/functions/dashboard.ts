import type { Config } from "@netlify/functions";
import { createServiceClient } from "./_shared/db";
import { requireAuth } from "./_shared/auth";
import { errorResponse, handleOptions, json } from "./_shared/http";

export default async (req: Request) => {
  const preflight = handleOptions(req);
  if (preflight) return preflight;

  try {
    await requireAuth(req);
    const supabase = createServiceClient();

    const [{ data: kpis, error: kpiError }, { data: orderStatus, error: orderError }, { data: categoryBreakdown, error: categoryError }, { data: stockSeries, error: stockError }] =
      await Promise.all([
        supabase.from("dashboard_kpis").select("*").single(),
        supabase.from("orders").select("status"),
        supabase.from("inventory_summary").select("category, total_quantity"),
        supabase.from("inventory_summary").select("product_name, available_quantity, low_stock"),
      ]);

    if (kpiError || orderError || categoryError || stockError) {
      return errorResponse(
        kpiError?.message ?? orderError?.message ?? categoryError?.message ?? stockError?.message ?? "Failed to load dashboard",
        500,
      );
    }

    const statusCounts = orderStatus.reduce<Record<string, number>>((acc, item) => {
      acc[item.status] = (acc[item.status] ?? 0) + 1;
      return acc;
    }, {});

    const categoryMap = categoryBreakdown.reduce<Record<string, number>>((acc, item) => {
      acc[item.category] = (acc[item.category] ?? 0) + item.total_quantity;
      return acc;
    }, {});

    return json({
      kpis,
      charts: {
        orderStatus: Object.entries(statusCounts).map(([name, value]) => ({ name, value })),
        inventoryByCategory: Object.entries(categoryMap).map(([name, value]) => ({ name, value })),
        stockLevels: stockSeries.map((item) => ({
          name: item.product_name,
          available: item.available_quantity,
          lowStock: item.low_stock,
        })),
      },
    });
  } catch (error) {
    if (error instanceof Response) return error;
    return errorResponse(
      "Dashboard request failed",
      500,
      error instanceof Error ? error.message : "Unknown error",
    );
  }
};

export const config: Config = {
  path: "/api/dashboard",
};
