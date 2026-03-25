// src/app/(main)/layout.tsx
// Public site layout — uses PublicNavbar only.
// No dashboard elements, no sidebars.

import PublicNavbar from "@/shared/components/layout/PublicNavbar";
import { ToastHost } from "@/shared/components/ui/Toast";

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col bg-white">
      <PublicNavbar />
      <main className="flex-1">
        {children}
      </main>
      <ToastHost />
    </div>
  );
}