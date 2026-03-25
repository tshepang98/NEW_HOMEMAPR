"use client";

// src/shared/components/auth/AuthGuard.tsx
// ─────────────────────────────────────────────────────────────────────────────
// Single Responsibility: ONLY handles route protection.
// Open/Closed: add new role checks without modifying existing ones.
// Usage:
//   <AuthGuard roles={["AGENT", "ADMIN"]}>  — agent dashboard
//   <AuthGuard roles={["OWNER"]}>           — owner dashboard
//   <AuthGuard roles={["ADMIN"]}>           — admin panel
//   <AuthGuard>                             — any logged-in user
// ─────────────────────────────────────────────────────────────────────────────

import { useEffect }    from "react";
import { useRouter }    from "next/navigation";
import { Loader2 }      from "lucide-react";
import { useAuthStore } from "@/shared/store/auth.store";
import type { UserRole } from "@/shared/store/auth.store";

interface AuthGuardProps {
  /** Roles allowed to access this route. Empty = any authenticated user. */
  roles?:        UserRole[];
  /** Where to send unauthenticated users. Default: /login */
  redirectTo?:   string;
  /** Loading indicator colour */
  loaderColor?:  string;
  children:      React.ReactNode;
}

export default function AuthGuard({
  roles = [],
  redirectTo,
  loaderColor = "#1B4332",
  children,
}: AuthGuardProps) {
  const router     = useRouter();
  const hydrated   = useAuthStore((s) => s._hydrated);
  const isLoggedIn = useAuthStore((s) => s.isLoggedIn);
  const user       = useAuthStore((s) => s.user);

  useEffect(() => {
    if (!hydrated) return;

    if (!isLoggedIn) {
      const next = typeof window !== "undefined"
        ? encodeURIComponent(window.location.pathname)
        : "";
      router.replace(redirectTo ?? `/login${next ? `?next=${next}` : ""}`);
      return;
    }

    if (roles.length > 0 && user && !roles.includes(user.role)) {
      // Wrong role — send to their correct home
      const home = getRoleHome(user.role);
      router.replace(home);
    }
  }, [hydrated, isLoggedIn, user, roles, router, redirectTo]);

  // Show loader while store hydrates from localStorage
  if (!hydrated) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2
          size={24}
          className="animate-spin"
          style={{ color: loaderColor }}
        />
      </div>
    );
  }

  // Not logged in or wrong role — render nothing (redirect in useEffect)
  if (!isLoggedIn) return null;
  if (roles.length > 0 && user && !roles.includes(user.role)) return null;

  return <>{children}</>;
}

// ─── Role home mapping ────────────────────────────────────────────────────
// Single place to define where each role lands after login.
// Change one role's home here — it updates everywhere.

export function getRoleHome(role: UserRole): string {
  switch (role) {
    case "ADMIN":      return "/admin/dashboard";
    case "AGENT":      return "/dashboard";
    case "AGENCY":     return "/dashboard";       // agencies use agent dashboard
    case "OWNER":      return "/sell/dashboard";
    case "ADVERTISER": return "/advertise";
    case "USER":
    default:           return "/";
  }
}