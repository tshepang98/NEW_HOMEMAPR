"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useAuthStore } from "@/shared/store/auth.store";
import type { UserRole } from "@/shared/store/auth.store";
import { useAuth } from "@/modules/auth/hooks/useAuth";

interface AuthGuardProps {
  children:      React.ReactNode;
  requiredRole?: UserRole;
  /**
   * When the guard checks for a non-admin `requiredRole`, admins are allowed
   * to bypass by default. Some routes (e.g. agent dashboard) must opt out.
   */
  allowAdminOverride?: boolean;
}

function Spinner() {
  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="w-6 h-6 border-2 border-gray-900 border-t-transparent rounded-full animate-spin" />
    </div>
  );
}

export default function AuthGuard({
  children,
  requiredRole,
  allowAdminOverride = true,
}: AuthGuardProps) {
  const _hydrated  = useAuthStore((s) => s._hydrated);
  const isLoggedIn = useAuthStore((s) => s.isLoggedIn);
  const user       = useAuthStore((s) => s.user);
  const router     = useRouter();
  const pathname   = usePathname();
  const { restoreSession } = useAuth();

  const [sessionSynced, setSessionSynced] = useState(false);

  useEffect(() => {
    // Reset sync state on logout/login changes (async to satisfy lint).
    if (!_hydrated || !isLoggedIn) {
      Promise.resolve().then(() => setSessionSynced(false));
      if (_hydrated && !isLoggedIn) {
        router.replace(`/login?next=${encodeURIComponent(pathname)}`);
      }
      return;
    }

    if (!sessionSynced) {
      // Important: sync role/agentId from backend (via token refresh) before enforcing role guards.
      // This fixes "verified -> agent after refresh" scenarios.
      void restoreSession()
        .catch(() => {})
        .finally(() => setSessionSynced(true));
      return;
    }

    // Role gate (no state updates here; we only route).
    if (requiredRole && user?.role !== requiredRole) {
      const isAdmin = user?.role === "ADMIN";
      const adminAllowed = isAdmin && allowAdminOverride;
      if (!adminAllowed) router.replace("/");
    }
  }, [
    _hydrated,
    isLoggedIn,
    user?.role,
    requiredRole,
    allowAdminOverride,
    pathname,
    router,
    sessionSynced,
    restoreSession,
  ]);

  const roleOk = !requiredRole || user?.role === requiredRole || (allowAdminOverride && user?.role === "ADMIN");
  const canRender = _hydrated && isLoggedIn && sessionSynced && roleOk;

  if (!canRender) return <Spinner />;

  return <>{children}</>;
}