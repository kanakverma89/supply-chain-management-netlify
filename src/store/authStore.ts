import { create } from "zustand";
import { persist } from "zustand/middleware";
import {
  getCurrentUserRequest,
  loginRequest,
  signupRequest,
} from "@/services/authService";
import type { AuthProfile, SessionPayload, UserRole } from "@/types";

type AuthState = {
  profile: AuthProfile | null;
  session: SessionPayload | null;
  loading: boolean;
  initialized: boolean;
  error: string | null;
  setAuth: (session: SessionPayload, profile: AuthProfile) => void;
  initialize: () => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  signup: (
    email: string,
    password: string,
    fullName: string,
    role: UserRole,
    companyName?: string,
  ) => Promise<void>;
  logout: () => void;
};

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      profile: null,
      session: null,
      loading: false,
      initialized: false,
      error: null,
      setAuth: (session, profile) => set({ session, profile, error: null }),
      initialize: async () => {
        const session = get().session;

        if (!session?.accessToken) {
          set({ initialized: true });
          return;
        }

        set({ loading: true });
        try {
          const response = await getCurrentUserRequest(session.accessToken);
          set({ profile: response.profile, loading: false, initialized: true });
        } catch {
          set({ profile: null, session: null, loading: false, initialized: true });
        }
      },
      login: async (email, password) => {
        set({ loading: true, error: null });
        try {
          const response = await loginRequest({ email, password });
          set({
            session: response.session,
            profile: response.profile,
            loading: false,
            initialized: true,
          });
        } catch (error) {
          set({
            loading: false,
            error: error instanceof Error ? error.message : "Login failed",
          });
          throw error;
        }
      },
      signup: async (email, password, fullName, role, companyName) => {
        set({ loading: true, error: null });
        try {
          const response = await signupRequest({ email, password, fullName, role, companyName });
          set({
            session: response.session,
            profile: response.profile,
            loading: false,
            initialized: true,
          });
        } catch (error) {
          set({
            loading: false,
            error: error instanceof Error ? error.message : "Signup failed",
          });
          throw error;
        }
      },
      logout: () => set({ profile: null, session: null, initialized: true, error: null }),
    }),
    {
      name: "scm-auth",
      partialize: (state) => ({
        profile: state.profile,
        session: state.session,
      }),
    },
  ),
);
