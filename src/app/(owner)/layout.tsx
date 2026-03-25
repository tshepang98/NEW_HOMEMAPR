// src/app/(owner)/layout.tsx
// Owner (private seller) dashboard layout.
// Auth guard delegates to AuthGuard component.

import OwnerSidebar  from "@/shared/components/layout/OwnerSidebar";
import AuthGuard     from "@/shared/components/auth/AuthGuard";
import { ToastHost } from "@/shared/components/ui/Toast";

export default function OwnerLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthGuard roles={["OWNER", "ADMIN"]}>
      <div className="flex h-screen bg-gray-50 overflow-hidden">
        <div className="flex-shrink-0">
          <OwnerSidebar />
        </div>
        <main className="flex-1 overflow-y-auto">
          {children}
        </main>
        <ToastHost />
      </div>
    </AuthGuard>
  );
}