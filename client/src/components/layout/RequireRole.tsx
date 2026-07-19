import { Navigate, Outlet } from "react-router-dom";
import { useAuthStore } from "@/features/auth/store/authStore";
import type { PublicUser } from "@/features/auth/types";

interface RequireRoleProps {
  roles: PublicUser["role"][];
}

/** Gates nested routes to signed-in users whose role is in `roles`; everyone else bounces to home. */
export function RequireRole({ roles }: RequireRoleProps) {
  const { status, user } = useAuthStore();

  if (status === "loading") {
    return <div className="flex min-h-screen items-center justify-center bg-canvas text-ink-muted">Loading…</div>;
  }

  if (status !== "authenticated" || !user || !roles.includes(user.role)) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}
