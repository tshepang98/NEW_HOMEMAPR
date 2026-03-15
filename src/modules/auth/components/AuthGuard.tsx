"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useAuthStore } from "@/shared/store/auth.store";
import type { UserRole } from "@/shared/store/auth.store";

interface AuthGuardProps {
  children:      React.ReactNode;
  requiredRole?: UserRole;
}

function Spinner() {
  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="w-6 h-6 border-2 border-gray-900 border-t-transparent rounded-full animate-spin" />
    </div>
  );
}

export default function AuthGuard({ children, requiredRole }: AuthGuardProps) {
  const _hydrated  = useAuthStore((s) => s._hydrated);
  const isLoggedIn = useAuthStore((s) => s.isLoggedIn);
  const user       = useAuthStore((s) => s.user);
  const router     = useRouter();
  const pathname   = usePathname();

  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!_hydrated) return;

    if (!isLoggedIn) {
      router.replace(`/login?next=${encodeURIComponent(pathname)}`);
      return;
    }

    if (requiredRole && user?.role !== requiredRole && user?.role !== "ADMIN") {
      router.replace("/");
      return;
    }

    setReady(true);
  }, [_hydrated, isLoggedIn, user?.role, requiredRole, pathname, router]);

  if (!ready) return <Spinner />;

  return <>{children}</>;
}