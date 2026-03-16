"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard, ListFilter, Users, CreditCard,
  User, ChevronLeft, ChevronRight, PlusSquare, Home, ExternalLink,
} from "lucide-react";
import { useAuthStore } from "@/shared/store/auth.store";
import { cn } from "@/shared/utils/cn";

const NAV_ITEMS = [
  { href: "/dashboard",    label: "Overview",     icon: LayoutDashboard },
  { href: "/my-listings",  label: "My Listings",  icon: ListFilter      },
  { href: "/new-listing",  label: "New Listing",  icon: PlusSquare      },
  { href: "/leads",        label: "Leads",        icon: Users           },
  { href: "/subscription", label: "Subscription", icon: CreditCard      },
  { href: "/profile",      label: "Profile",      icon: User            },
];

export default function Sidebar() {
  const pathname    = usePathname();
  const user        = useAuthStore((s) => s.user);
  const [collapsed, setCollapsed] = useState(false);

  return (
    <aside className={cn(
      "flex flex-col h-full bg-white border-r border-gray-200 transition-all duration-200",
      collapsed ? "w-16" : "w-56"
    )}>
      {/* Logo — clicks to homepage */}
      <Link
        href="/"
        className={cn(
          "flex items-center h-14 border-b border-gray-100 flex-shrink-0 hover:bg-gray-50 transition-colors",
          collapsed ? "justify-center" : "px-4 gap-2.5"
        )}
      >
        <div className="w-7 h-7 rounded-md bg-gray-900 flex items-center justify-center flex-shrink-0">
          <span className="text-white text-xs font-bold">H</span>
        </div>
        {!collapsed && (
          <span className="text-sm font-semibold text-gray-900 truncate">HomeMapr</span>
        )}
      </Link>

      {/* Nav */}
      <nav className="flex-1 py-4 flex flex-col gap-0.5 px-2 overflow-y-auto">
        {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
          const active = href === "/dashboard"
            ? pathname === "/dashboard"
            : pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              title={collapsed ? label : undefined}
              className={cn(
                "flex items-center gap-3 px-2.5 py-2 rounded-lg text-sm font-medium transition-colors",
                active
                  ? "bg-gray-900 text-white"
                  : "text-gray-600 hover:bg-gray-100 hover:text-gray-900",
                collapsed && "justify-center"
              )}
            >
              <Icon size={16} strokeWidth={1.75} className="flex-shrink-0" />
              {!collapsed && <span className="truncate">{label}</span>}
            </Link>
          );
        })}

        {/* Divider */}
        <div className="my-2 border-t border-gray-100" />

        {/* Back to public site */}
        <Link
          href="/"
          title={collapsed ? "Back to Home" : undefined}
          className={cn(
            "flex items-center gap-3 px-2.5 py-2 rounded-lg text-sm font-medium transition-colors text-gray-400 hover:bg-gray-100 hover:text-gray-900",
            collapsed && "justify-center"
          )}
        >
          <Home size={16} strokeWidth={1.75} className="flex-shrink-0" />
          {!collapsed && (
            <span className="truncate flex items-center gap-1.5">
              Home page
              <ExternalLink size={11} strokeWidth={1.75} className="text-gray-300" />
            </span>
          )}
        </Link>
      </nav>

      {/* User info */}
      {!collapsed && user && (
        <div className="px-4 py-3 border-t border-gray-100 flex-shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-full bg-gray-200 flex items-center justify-center flex-shrink-0">
              <span className="text-xs font-semibold text-gray-600">
                {user.email.slice(0, 2).toUpperCase()}
              </span>
            </div>
            <div className="min-w-0">
              <p className="text-xs font-medium text-gray-900 truncate">{user.email}</p>
              <p className="text-[11px] text-gray-400">
                {user.role.charAt(0) + user.role.slice(1).toLowerCase()}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Collapse toggle */}
      <button
        onClick={() => setCollapsed((v) => !v)}
        className="flex items-center justify-center h-10 border-t border-gray-100 text-gray-400 hover:text-gray-600 hover:bg-gray-50 transition-colors flex-shrink-0"
        aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
      >
        {collapsed
          ? <ChevronRight size={15} strokeWidth={2} />
          : <ChevronLeft  size={15} strokeWidth={2} />}
      </button>
    </aside>
  );
}