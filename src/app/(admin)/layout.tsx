"use client";

// src/app/(admin)/layout.tsx
// Admin panel layout — dark sidebar, full platform management.
// Protected: ADMIN only. Any other role is rejected.

import { useEffect }  from "react";
import { useRouter }  from "next/navigation";
import AdminSidebar   from "@/shared/components/layout/AdminSidebar";
import { useAuthStore, isAdmin } from "@/shared/store/auth.store";
import { ToastHost }  from "@/shared/components/ui/Toast";
import { Loader2 }    from "lucide-react";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const router     = useRouter();
  const user       = useAuthStore((s) => s.user);
  const hydrated   = useAuthStore((s) => s._hydrated);
  const isLoggedIn = useAuthStore((s) => s.isLoggedIn);

  useEffect(() => {
    if (!hydrated) return;
    if (!isLoggedIn || !isAdmin(user?.role)) {
      router.replace("/login");
    }
  }, [hydrated, isLoggedIn, user?.role, router]);

  if (!hydrated) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-[#0F1F17]">
        <Loader2 size={24} className="animate-spin text-[#C9A96E]" />
      </div>
    );
  }

  if (!isLoggedIn || !isAdmin(user?.role)) return null;

  return (
    <div className="flex h-screen bg-[#0A140F] overflow-hidden">
      <div className="flex-shrink-0">
        <AdminSidebar />
      </div>
      <main className="flex-1 overflow-y-auto bg-gray-50">
        {children}
      </main>
      <ToastHost />
    </div>
  );
}