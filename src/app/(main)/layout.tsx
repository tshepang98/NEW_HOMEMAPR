import Navbar from "@/shared/components/layout/Navbar";
import { ToastHost } from "@/shared/components/ui/Toast";
import AuthSync from "@/modules/auth/components/AuthSync";

export default function MainLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="h-screen min-h-0 flex flex-col bg-white">
      <AuthSync />
      <Navbar />
      <main
        className="flex-1 min-h-0 overflow-y-auto"
        style={{ paddingTop: "var(--hm-header-h, 128px)" }}
      >
        <div className="h-full min-h-0">{children}</div>
      </main>
      <ToastHost />
    </div>
  );
}