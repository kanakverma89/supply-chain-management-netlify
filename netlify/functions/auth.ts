import type { Config } from "@netlify/functions";
import type { Session } from "@supabase/supabase-js";
import { createAnonClient, createServiceClient } from "./_shared/db";
import { errorResponse, handleOptions, json, parseJson } from "./_shared/http";
import { requireAuth } from "./_shared/auth";

type AuthBody = {
  action?: "login" | "signup" | "refresh";
  email?: string;
  password?: string;
  fullName?: string;
  role?: "admin" | "supplier" | "warehouse_manager";
  companyName?: string;
  refreshToken?: string;
};

const serializeSession = (session: Session) => ({
  accessToken: session.access_token,
  refreshToken: session.refresh_token,
  expiresAt: session.expires_at,
  user: session.user,
});

export default async (req: Request) => {
  const preflight = handleOptions(req);
  if (preflight) return preflight;

  try {
    if (req.method === "GET") {
      const auth = await requireAuth(req);
      return json({ profile: auth.profile, user: auth.user });
    }

    if (req.method !== "POST") {
      return errorResponse("Method not allowed", 405);
    }

    const body = await parseJson<AuthBody>(req);
    const anonClient = createAnonClient();
    const serviceClient = createServiceClient();

    if (body.action === "login") {
      if (!body.email || !body.password) {
        return errorResponse("Email and password are required", 400);
      }

      const { data, error } = await anonClient.auth.signInWithPassword({
        email: body.email,
        password: body.password,
      });

      if (error || !data.session || !data.user) {
        return errorResponse(error?.message ?? "Login failed", 401);
      }

      const { data: profile, error: profileError } = await serviceClient
        .from("user_profiles")
        .select("id, email, full_name, role, company_name")
        .eq("id", data.user.id)
        .single();

      if (profileError || !profile) {
        return errorResponse("User profile not found", 404);
      }

      return json({ session: serializeSession(data.session), profile });
    }

    if (body.action === "signup") {
      if (!body.email || !body.password || !body.fullName || !body.role) {
        return errorResponse("Missing signup fields", 400);
      }

      // Create a pre-confirmed user via the admin API so no email verification is needed.
      let userId: string;
      const { data: createData, error: createError } = await serviceClient.auth.admin.createUser({
        email: body.email,
        password: body.password,
        email_confirm: true,
        user_metadata: {
          full_name: body.fullName,
          role: body.role,
          company_name: body.companyName ?? null,
        },
      });

      if (createError) {
        // Recovery path: account was previously created in the unconfirmed state.
        // Confirm it and update the password so sign-in succeeds.
        if (
          createError.message.toLowerCase().includes("already") ||
          (createError as { code?: string }).code === "email_exists"
        ) {
          const { data: listData } = await serviceClient.auth.admin.listUsers();
          const existing = listData?.users?.find((u) => u.email === body.email);
          if (!existing) {
            return errorResponse(createError.message, 400);
          }
          await serviceClient.auth.admin.updateUserById(existing.id, {
            email_confirm: true,
            password: body.password,
          });
          userId = existing.id;
        } else {
          return errorResponse(createError.message, 400);
        }
      } else if (!createData.user) {
        return errorResponse("Signup failed", 400);
      } else {
        userId = createData.user.id;
      }

      const { error: profileError } = await serviceClient.from("user_profiles").upsert({
        id: userId,
        email: body.email,
        full_name: body.fullName,
        role: body.role,
        company_name: body.companyName ?? null,
      });

      if (profileError) {
        return errorResponse(profileError.message, 500);
      }

      // Sign in immediately so the client gets a live session.
      const { data: signInData, error: signInError } = await anonClient.auth.signInWithPassword({
        email: body.email,
        password: body.password,
      });

      if (signInError || !signInData.session || !signInData.user) {
        return errorResponse(signInError?.message ?? "Sign-in after signup failed", 401);
      }

      const { data: profile, error: profileFetchError } = await serviceClient
        .from("user_profiles")
        .select("id, email, full_name, role, company_name")
        .eq("id", signInData.user.id)
        .single();

      if (profileFetchError || !profile) {
        return errorResponse("User profile not found after signup", 404);
      }

      return json({ session: serializeSession(signInData.session), profile }, 201);
    }

    if (body.action === "refresh") {
      if (!body.refreshToken) {
        return errorResponse("Refresh token is required", 400);
      }

      const { data, error } = await anonClient.auth.refreshSession({
        refresh_token: body.refreshToken,
      });

      if (error || !data.session || !data.user) {
        return errorResponse(error?.message ?? "Could not refresh session", 401);
      }

      const { data: profile, error: profileError } = await serviceClient
        .from("user_profiles")
        .select("id, email, full_name, role, company_name")
        .eq("id", data.user.id)
        .single();

      if (profileError || !profile) {
        return errorResponse("Profile not found", 404);
      }

      return json({ session: serializeSession(data.session), profile });
    }

    return errorResponse("Unsupported auth action", 400);
  } catch (error) {
    if (error instanceof Response) {
      return error;
    }

    return errorResponse(
      "Authentication request failed",
      500,
      error instanceof Error ? error.message : "Unknown error",
    );
  }
};

export const config: Config = {
  path: "/api/auth",
};
