// src/app/(admin)/layout.tsx
// Admin panel layout. Dark sidebar. ADMIN only.

import AdminSidebar  from "@/shared/components/layout/AdminSidebar";
import AuthGuard     from "@/shared/components/auth/AuthGuard";
import { ToastHost } from "@/shared/components/ui/Toast";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthGuard
      roles={["ADMIN"]}
      loaderColor="#C9A96E"
    >
      <div className="flex h-screen bg-[#0A140F] overflow-hidden">
        <div className="flex-shrink-0">
          <AdminSidebar />
        </div>
        <main className="flex-1 overflow-y-auto bg-gray-50">
          {children}
        </main>
        <ToastHost />
      </div>
    </AuthGuard>
  );
}