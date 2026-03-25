"use client";

// src/app/(dashboard)/layout.tsx
// Agent dashboard layout — AgentSidebar + main content area.
// Protected: AGENT or ADMIN only. Redirects others to login.

import { useEffect }  from "react";
import { useRouter }  from "next/navigation";
import AgentSidebar   from "@/shared/components/layout/AgentSidebar";
import { useAuthStore, isAgent } from "@/shared/store/auth.store";
import { ToastHost }  from "@/shared/components/ui/Toast";
import { Loader2 }    from "lucide-react";

export default function AgentDashboardLayout({ children }: { children: React.ReactNode }) {
  const router    = useRouter();
  const user      = useAuthStore((s) => s.user);
  const hydrated  = useAuthStore((s) => s._hydrated);
  const isLoggedIn = useAuthStore((s) => s.isLoggedIn);

  useEffect(() => {
    if (!hydrated) return;
    if (!isLoggedIn || !isAgent(user?.role)) {
      router.replace("/login?next=/dashboard");
    }
  }, [hydrated, isLoggedIn, user?.role, router]);

  if (!hydrated) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <Loader2 size={24} className="animate-spin text-[#1B4332]" />
      </div>
    );
  }

  if (!isLoggedIn || !isAgent(user?.role)) return null;

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      <div className="relative flex-shrink-0">
        <AgentSidebar />
      </div>
      <main className="flex-1 overflow-y-auto">
        {children}
      </main>
      <ToastHost />
    </div>
  );
}