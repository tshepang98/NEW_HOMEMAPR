import Navbar from "@/shared/components/layout/Navbar";
import { ToastHost } from "@/shared/components/ui/Toast";

export default function MainLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Navbar />
      {children}
      <ToastHost />
    </>
  );
}