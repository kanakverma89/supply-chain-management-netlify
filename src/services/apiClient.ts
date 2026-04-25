import { refreshSessionRequest } from "@/services/authService";
import { useAuthStore } from "@/store/authStore";

type RequestOptions = {
  method?: "GET" | "POST" | "PUT" | "DELETE";
  body?: unknown;
};

const doFetch = async <T>(path: string, options: RequestOptions, token?: string): Promise<T> => {
  const response = await fetch(path, {
    method: options.method ?? "GET",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    ...(options.body ? { body: JSON.stringify(options.body) } : {}),
  });

  const payload = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(payload.error ?? "Request failed");
  }

  return payload as T;
};

export const apiClient = {
  async request<T>(path: string, options: RequestOptions = {}): Promise<T> {
    const { session, setAuth, logout } = useAuthStore.getState();
    const token = session?.accessToken;

    try {
      return await doFetch<T>(path, options, token);
    } catch (error) {
      if (!(error instanceof Error) || !error.message.toLowerCase().includes("expired")) {
        throw error;
      }

      if (!session?.refreshToken) {
        logout();
        throw error;
      }

      const refreshed = await refreshSessionRequest(session.refreshToken);
      if (!refreshed.session) {
        logout();
        throw error;
      }

      setAuth(refreshed.session, refreshed.profile);
      return doFetch<T>(path, options, refreshed.session.accessToken);
    }
  },
};
