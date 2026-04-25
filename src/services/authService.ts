import type { AuthProfile, AuthResponse, SessionPayload, UserRole } from "@/types";

type LoginInput = {
  email: string;
  password: string;
};

type SignupInput = LoginInput & {
  fullName: string;
  role: UserRole;
  companyName?: string;
};

const request = async <T>(body?: unknown, method = "POST", token?: string): Promise<T> => {
  const response = await fetch("/api/auth", {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });

  const payload = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(payload.error ?? "Authentication request failed");
  }

  return payload as T;
};

export const loginRequest = (input: LoginInput) =>
  request<AuthResponse>({ action: "login", ...input });

export const signupRequest = (input: SignupInput) =>
  request<{ message: string; session: SessionPayload | null }>(
    { action: "signup", ...input },
  );

export const refreshSessionRequest = (refreshToken: string) =>
  request<AuthResponse>({ action: "refresh", refreshToken });

export const getCurrentUserRequest = (token: string) =>
  request<{ profile: AuthProfile }>(undefined, "GET", token);
