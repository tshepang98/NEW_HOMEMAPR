"use client";

// src/app/(owner)/layout.tsx
// Owner (private seller) dashboard layout.
// Protected: OWNER only.

import { useEffect }   from "react";
import { useRouter }   from "next/navigation";
import OwnerSidebar    from "@/shared/components/layout/OwnerSidebar";
import { useAuthStore } from "@/shared/store/auth.store";
import { ToastHost }   from "@/shared/components/ui/Toast";
import { Loader2 }     from "lucide-react";

export default function OwnerLayout({ children }: { children: React.ReactNode }) {
  const router     = useRouter();
  const user       = useAuthStore((s) => s.user);
  const hydrated   = useAuthStore((s) => s._hydrated);
  const isLoggedIn = useAuthStore((s) => s.isLoggedIn);

  useEffect(() => {
    if (!hydrated) return;
    if (!isLoggedIn || user?.role !== "OWNER") {
      router.replace("/login?next=/sell/dashboard");
    }
  }, [hydrated, isLoggedIn, user?.role, router]);

  if (!hydrated) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <Loader2 size={24} className="animate-spin text-[#1B4332]" />
      </div>
    );
  }

  if (!isLoggedIn || user?.role !== "OWNER") return null;

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      <div className="flex-shrink-0">
        <OwnerSidebar />
      </div>
      <main className="flex-1 overflow-y-auto">
        {children}
      </main>
      <ToastHost />
    </div>
  );
}