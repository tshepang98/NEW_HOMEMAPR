// src/app/(dashboard)/layout.tsx
// Agent dashboard layout.
// Auth guard delegates to AuthGuard component (Single Responsibility).
// This file only cares about layout structure.

import AgentSidebar from "@/shared/components/layout/AgentSidebar";
import AuthGuard    from "@/shared/components/auth/AuthGuard";
import { ToastHost } from "@/shared/components/ui/Toast";

export default function AgentDashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthGuard roles={["AGENT", "AGENCY", "ADMIN"]}>
      <div className="flex h-screen bg-gray-50 overflow-hidden">
        <div className="relative flex-shrink-0">
          <AgentSidebar />
        </div>
        <main className="flex-1 overflow-y-auto">
          {children}
        </main>
        <ToastHost />
      </div>
    </AuthGuard>
  );
}