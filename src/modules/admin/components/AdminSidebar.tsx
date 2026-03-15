// src/modules/admin/components/AdminSidebar.tsx
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuthStore } from "@/shared/store/auth.store";

const navItems = [
  { href: "/admin",               label: "Dashboard",     icon: "📊" },
  { href: "/admin/users",         label: "Users",         icon: "👥" },
  { href: "/admin/agents",        label: "Agents",        icon: "🏠" },
  { href: "/admin/properties",    label: "Properties",    icon: "📋" },
  { href: "/admin/plans",         label: "Plans",         icon: "💳" },
  { href: "/admin/subscriptions", label: "Subscriptions", icon: "🔄" },
  { href: "/admin/payments",      label: "Payments",      icon: "💰" },
  { href: "/admin/leads",         label: "Leads",         icon: "📩" },
  { href: "/admin/audit-logs",    label: "Audit Logs",    icon: "📜" },
];

export default function AdminSidebar() {
  const pathname  = usePathname();
  const clearAuth = useAuthStore((s) => s.clearAuth);

  return (
    <aside className="w-60 min-h-screen bg-gray-900 text-white flex flex-col">
      <div className="px-6 py-5 border-b border-gray-700">
        <p className="text-xs text-gray-400 uppercase tracking-widest">HomeMapr</p>
        <p className="text-lg font-bold">Admin Panel</p>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1">
        {navItems.map(({ href, label, icon }) => {
          const active = pathname === href || (href !== "/admin" && pathname.startsWith(href));
          return (
            <Link
              key={href}
              href={href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                active
                  ? "bg-blue-600 text-white"
                  : "text-gray-300 hover:bg-gray-800 hover:text-white"
              }`}
            >
              <span>{icon}</span>
              {label}
            </Link>
          );
        })}
      </nav>

      <div className="px-4 py-4 border-t border-gray-700">
        <button
          onClick={clearAuth}
          className="w-full text-left px-3 py-2 text-sm text-gray-400 hover:text-white hover:bg-gray-800 rounded-lg transition-colors"
        >
          Sign out
        </button>
      </div>
    </aside>
  );
}