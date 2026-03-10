"use client";

import { useEffect, useRef } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useAuthStore } from "@/shared/store/auth.store";
import type { UserRole } from "@/shared/store/auth.store";

interface AuthGuardProps {
  children:      React.ReactNode;
  requiredRole?: UserRole;
}

export default function AuthGuard({ children, requiredRole }: AuthGuardProps) {
  const isLoggedIn = useAuthStore((s) => s.isLoggedIn);
  const user       = useAuthStore((s) => s.user);
  const router     = useRouter();
  const pathname   = usePathname();
  const redirected = useRef(false);

  // Use Zustand's built-in way to check if the store has rehydrated.
  // The persist middleware exposes _hasHydrated via the store API.
  const hasHydrated = useAuthStore.persist?.hasHydrated?.() ?? true;

  useEffect(() => {
    if (!hasHydrated)    return;
    if (redirected.current) return;

    if (!isLoggedIn) {
      redirected.current = true;
      router.replace(`/login?next=${encodeURIComponent(pathname)}`);
      return;
    }

    if (requiredRole && user?.role !== requiredRole && user?.role !== "ADMIN") {
      redirected.current = true;
      router.replace("/");
    }
  }, [hasHydrated, isLoggedIn, user, requiredRole, pathname, router]);

  // Still waiting for localStorage rehydration
  if (!hasHydrated) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-6 h-6 border-2 border-gray-900 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  // Rehydrated but not logged in — redirect is in progress
  if (!isLoggedIn) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-6 h-6 border-2 border-gray-900 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  // Logged in but wrong role
  if (requiredRole && user?.role !== requiredRole && user?.role !== "ADMIN") {
    return null;
  }

  return <>{children}</>;
}