// src/modules/admin/components/AdminSidebar.tsx
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuthStore } from "@/shared/store/auth.store";
import {
  LayoutDashboard,
  Users,
  Home,
  ClipboardList,
  CreditCard,
  Repeat,
  DollarSign,
  Inbox,
  FileText,
  LogOut,
} from "lucide-react";
import Button from "@/shared/components/ui/Button";

const navItems = [
  { href: "/admin",               label: "Dashboard",     Icon: LayoutDashboard },
  { href: "/admin/users",         label: "Users",         Icon: Users },
  { href: "/admin/agents",        label: "Agents",        Icon: Home },
  { href: "/admin/properties",    label: "Properties",    Icon: ClipboardList },
  { href: "/admin/plans",         label: "Plans",         Icon: CreditCard },
  { href: "/admin/subscriptions", label: "Subscriptions", Icon: Repeat },
  { href: "/admin/payments",      label: "Payments",      Icon: DollarSign },
  { href: "/admin/leads",         label: "Leads",         Icon: Inbox },
  { href: "/admin/audit-logs",    label: "Audit Logs",    Icon: FileText },
] as const;

export default function AdminSidebar() {
  const pathname  = usePathname();
  const clearAuth = useAuthStore((s) => s.clearAuth);

  return (
    <aside className="w-64 min-h-screen bg-gray-900 text-white flex flex-col">
      <div className="px-6 py-5 border-b border-gray-800">
        <Link
          href="/"
          className="flex items-center gap-2 hover:text-white transition-colors"
          aria-label="Go to HomeMapr home page"
        >
          <div className="w-7 h-7 rounded-md bg-white/10 flex items-center justify-center">
            <span className="text-white text-xs font-bold leading-none">H</span>
          </div>
          <div className="min-w-0">
            <p className="text-xs text-gray-300 uppercase tracking-widest truncate">HomeMapr</p>
            <p className="text-sm font-bold text-white truncate">Admin Panel</p>
          </div>
        </Link>

        <div className="mt-3">
          <Link
            href="/"
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium text-gray-200 hover:bg-gray-800 hover:text-white transition-colors"
          >
            <Home size={14} strokeWidth={1.75} />
            Home
          </Link>
        </div>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1">
        {navItems.map(({ href, label, Icon }) => {
          const active =
            pathname === href || (href !== "/admin" && pathname.startsWith(href));

          return (
            <Link
              key={href}
              href={href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                active
                  ? "bg-gray-100 text-gray-900"
                  : "text-gray-300 hover:bg-gray-800 hover:text-white"
              }`}
            >
              <Icon size={18} strokeWidth={1.75} className={active ? "text-gray-900" : "text-gray-300"} />
              {label}
            </Link>
          );
        })}
      </nav>

      <div className="px-4 py-4 border-t border-gray-800">
        <Button
          fullWidth
          variant="ghost"
          size="sm"
          leftIcon={<LogOut size={14} strokeWidth={1.75} />}
          className="bg-transparent text-gray-300 hover:bg-gray-800 hover:text-white"
          onClick={clearAuth}
        >
          Sign-out
        </Button>
      </div>
    </aside>
  );
}