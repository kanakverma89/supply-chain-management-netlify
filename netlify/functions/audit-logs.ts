import type { Config } from "@netlify/functions";
import { createServiceClient } from "./_shared/db";
import { requireAuth, requireRole } from "./_shared/auth";
import { errorResponse, handleOptions, json } from "./_shared/http";

export default async (req: Request) => {
  const preflight = handleOptions(req);
  if (preflight) return preflight;

  try {
    const auth = await requireAuth(req);
    requireRole(auth.profile.role, ["admin"]);

    if (req.method !== "GET") {
      return errorResponse("Method not allowed", 405);
    }

    const supabase = createServiceClient();
    const { data, error } = await supabase
      .from("audit_logs")
      .select("*, actor:user_profiles!audit_logs_actor_id_fkey(id, full_name, role)")
      .order("created_at", { ascending: false })
      .limit(100);

    if (error) {
      return errorResponse(error.message, 500);
    }

    return json({ logs: data });
  } catch (error) {
    if (error instanceof Response) return error;
    return errorResponse(
      "Audit logs request failed",
      500,
      error instanceof Error ? error.message : "Unknown error",
    );
  }
};

export const config: Config = {
  path: "/api/audit-logs",
};
