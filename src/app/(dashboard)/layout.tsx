import AuthGuard from "@/modules/auth/components/AuthGuard";
import Sidebar   from "@/shared/components/layout/Sidebar";
import { ToastHost } from "@/shared/components/ui/Toast";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    // Remove requiredRole for now — add back once you have an AGENT account
    <AuthGuard>
      <div className="flex h-screen overflow-hidden bg-gray-50">
        <Sidebar />
        <main className="flex-1 overflow-y-auto p-6">
          {children}
        </main>
      </div>
      <ToastHost />
    </AuthGuard>
  );
}