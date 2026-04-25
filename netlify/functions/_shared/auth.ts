import type { User } from "@supabase/supabase-js";
import { createAnonClient, createServiceClient } from "./db";
import { errorResponse } from "./http";

export type AppRole = "admin" | "supplier" | "warehouse_manager";

export type AuthenticatedUser = {
  user: User;
  profile: {
    id: string;
    email: string;
    full_name: string;
    role: AppRole;
    company_name: string | null;
  };
};

const getBearerToken = (req: Request) => {
  const authorization = req.headers.get("authorization");
  if (!authorization?.startsWith("Bearer ")) {
    return null;
  }

  return authorization.replace("Bearer ", "").trim();
};

export const requireAuth = async (req: Request): Promise<AuthenticatedUser> => {
  const token = getBearerToken(req);

  if (!token) {
    throw errorResponse("Unauthorized", 401);
  }

  const anonClient = createAnonClient();
  const {
    data: { user },
    error: authError,
  } = await anonClient.auth.getUser(token);

  if (authError || !user) {
    throw errorResponse("Invalid or expired token", 401);
  }

  const supabase = createServiceClient();
  const { data: profile, error: profileError } = await supabase
    .from("user_profiles")
    .select("id, email, full_name, role, company_name")
    .eq("id", user.id)
    .single();

  if (profileError || !profile) {
    throw errorResponse("Profile not found", 403);
  }

  return {
    user,
    profile,
  };
};

export const requireRole = (profileRole: AppRole, allowed: AppRole[]) => {
  if (!allowed.includes(profileRole)) {
    throw errorResponse("Forbidden", 403);
  }
};
