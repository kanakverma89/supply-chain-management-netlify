import type { PropsWithChildren } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { Loader } from "@/components/ui/Loader";
import { useAuthStore } from "@/store/authStore";
import type { UserRole } from "@/types";

export const ProtectedRoute = ({
  children,
  roles,
}: PropsWithChildren<{ roles?: UserRole[] }>) => {
  const initialized = useAuthStore((state) => state.initialized);
  const loading = useAuthStore((state) => state.loading);
  const profile = useAuthStore((state) => state.profile);
  const location = useLocation();

  if (!initialized || loading) {
    return <Loader label="Preparing your workspace..." />;
  }

  if (!profile) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  if (roles && !roles.includes(profile.role)) {
    return <Navigate to="/" replace />;
  }

  return children;
};
