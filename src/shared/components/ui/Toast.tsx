"use client";

import { useEffect } from "react";
import { CheckCircle2, XCircle, Info, AlertTriangle, X } from "lucide-react";
import { useUiStore } from "@/shared/store/ui.store";
import { cn } from "@/shared/utils/cn";

const ICONS = {
  success: <CheckCircle2  size={16} className="text-green-500 flex-shrink-0" />,
  error:   <XCircle       size={16} className="text-red-500   flex-shrink-0" />,
  info:    <Info          size={16} className="text-blue-500  flex-shrink-0" />,
  warning: <AlertTriangle size={16} className="text-amber-500 flex-shrink-0" />,
};

const BG = {
  success: "border-green-200",
  error:   "border-red-200",
  info:    "border-gray-200",
  warning: "border-amber-200",
};

export function ToastHost() {
  const toasts      = useUiStore((s) => s.toasts);
  const removeToast = useUiStore((s) => s.removeToast);
  const addToast    = useUiStore((s) => s.addToast);

  // Backward-compat bridge for existing hm:toast DOM events
  useEffect(() => {
    function handler(e: CustomEvent<{ message: string; type?: "success" | "error" | "info" | "warning" }>) {
      addToast(e.detail.message, e.detail.type ?? "info");
    }
    window.addEventListener("hm:toast", handler as EventListener);
    return () => window.removeEventListener("hm:toast", handler as EventListener);
  }, [addToast]);

  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="fixed bottom-5 right-5 z-[9999] flex flex-col gap-2 w-[340px] max-w-[calc(100vw-40px)]"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={cn(
            "flex items-start gap-3 px-4 py-3 rounded-xl border bg-white shadow-lg",
            BG[toast.type]
          )}
        >
          {ICONS[toast.type]}
          <p className="flex-1 text-sm text-gray-800 leading-snug">{toast.message}</p>
          <button
            onClick={() => removeToast(toast.id)}
            className="text-gray-400 hover:text-gray-600 flex-shrink-0 -mt-0.5"
          >
            <X size={14} />
          </button>
        </div>
      ))}
    </div>
  );
}

export default ToastHost;