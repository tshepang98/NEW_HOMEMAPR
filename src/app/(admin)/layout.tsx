import AuthGuard    from "@/modules/auth/components/AuthGuard";
import AdminSidebar from "@/modules/admin/components/AdminSidebar";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthGuard requiredRole="ADMIN">
      <div className="flex min-h-screen bg-gray-50">
        <AdminSidebar />
        <main className="flex-1 p-4 md:p-8 overflow-auto">
          <div className="max-w-6xl mx-auto w-full">{children}</div>
        </main>
      </div>
    </AuthGuard>
  );
}