"use client";

// ─────────────────────────────────────────────────────────────────────────────
// AgentSidebar — Component layer only.
// Renders AGENT_NAV from navigation.config.ts.
// Trial/subscription state from useDashboard hook (passed as props).
// ─────────────────────────────────────────────────────────────────────────────

import { useState } from "react";
import Link         from "next/link";
import { usePathname } from "next/navigation";
import {
  ChevronLeft, ChevronRight, LogOut,
  Home, AlertTriangle,
} from "lucide-react";
import { AGENT_NAV }    from "@/config/navigation.config";
import { useAuthStore } from "@/shared/store/auth.store";
import { useAuth }      from "@/modules/auth/hooks/useAuth";
import { cn }           from "@/shared/utils/cn";

interface AgentSidebarProps {
  trialDaysLeft?:  number | null;   // null = no trial / expired
  isTrialActive?:  boolean;
  newLeadsCount?:  number;          // badge on Leads link
}

export default function AgentSidebar({
  trialDaysLeft,
  isTrialActive,
  newLeadsCount = 0,
}: AgentSidebarProps) {
  const pathname   = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const user       = useAuthStore((s) => s.user);
  const { logout } = useAuth();

  const initials = `${user?.firstName?.[0] ?? ""}${user?.lastName?.[0] ?? ""}`.toUpperCase()
    || user?.email?.slice(0, 2).toUpperCase() || "?";

  const showTrialWarning = isTrialActive && trialDaysLeft != null && trialDaysLeft <= 30;

  return (
    <aside
      className={cn(
        "flex flex-col h-full bg-white border-r border-gray-200/80 transition-all duration-200",
        collapsed ? "w-[60px]" : "w-[220px]",
      )}
      style={{ fontFamily: "'DM Sans', system-ui, sans-serif" }}
    >
      {/* Logo */}
      <div className="flex items-center gap-3 px-4 h-[64px] border-b border-gray-100 flex-shrink-0">
        <Link href="/" className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-[10px] bg-[#1B4332] flex items-center justify-center flex-shrink-0">
            <span className="text-white text-[13px] font-bold leading-none">H</span>
          </div>
          {!collapsed && (
            <span
              className="font-semibold text-[#1B4332] text-[16px] truncate"
              style={{ fontFamily: "'Fraunces', Georgia, serif" }}
            >
              HomeMapr
            </span>
          )}
        </Link>
      </div>

      {/* Nav sections */}
      <nav className="flex-1 overflow-y-auto py-3 px-2" aria-label="Agent dashboard navigation">
        {AGENT_NAV.map((section, si) => (
          <div key={si} className={si > 0 ? "mt-4" : ""}>
            {/* Section heading */}
            {section.heading && !collapsed && (
              <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-[0.1em] px-3 mb-1">
                {section.heading}
              </p>
            )}
            {/* Links */}
            <ul className="space-y-0.5">
              {section.links.map((link) => {
                const Icon      = link.icon;
                const isActive  = pathname === link.href ||
                                  (link.href !== "/dashboard" && pathname.startsWith(link.href));
                const badge     = link.label === "All Leads" && newLeadsCount > 0
                                    ? newLeadsCount
                                    : null;

                return (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      title={collapsed ? link.label : undefined}
                      className={cn(
                        "flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13.5px] font-medium transition-all group",
                        isActive
                          ? "bg-[#1B4332]/8 text-[#1B4332]"
                          : "text-gray-600 hover:bg-gray-100 hover:text-gray-900",
                        collapsed && "justify-center",
                      )}
                    >
                      {Icon && (
                        <Icon
                          size={17}
                          strokeWidth={isActive ? 2 : 1.75}
                          className={cn(
                            "flex-shrink-0 transition-colors",
                            isActive ? "text-[#1B4332]" : "text-gray-400 group-hover:text-gray-600",
                          )}
                        />
                      )}
                      {!collapsed && (
                        <>
                          <span className="flex-1 truncate">{link.label}</span>
                          {badge != null && (
                            <span className="flex-shrink-0 min-w-[18px] h-[18px] px-1 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                              {badge > 99 ? "99+" : badge}
                            </span>
                          )}
                        </>
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      {/* Trial warning */}
      {showTrialWarning && !collapsed && (
        <div className="mx-2 mb-2 px-3 py-2.5 bg-amber-50 border border-amber-200 rounded-xl">
          <div className="flex items-start gap-2">
            <AlertTriangle size={14} className="text-amber-500 flex-shrink-0 mt-0.5" strokeWidth={1.75} />
            <div>
              <p className="text-[12px] font-semibold text-amber-800">
                {trialDaysLeft} day{trialDaysLeft !== 1 ? "s" : ""} left
              </p>
              <Link
                href="/subscription"
                className="text-[11px] text-amber-600 hover:text-amber-800 underline underline-offset-2"
              >
                Upgrade now
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* User footer */}
      <div className={cn(
        "border-t border-gray-100 px-2 py-2 flex-shrink-0",
        collapsed ? "flex justify-center" : "space-y-0.5",
      )}>
        {!collapsed && (
          <Link
            href="/"
            className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-[12.5px] text-gray-500 hover:bg-gray-100 transition-colors"
          >
            <Home size={15} strokeWidth={1.75} className="text-gray-400" />
            Browse site
          </Link>
        )}
        <button
          onClick={logout}
          title="Sign out"
          className={cn(
            "flex items-center gap-2.5 px-3 py-2 rounded-xl text-[12.5px] text-gray-500 hover:bg-red-50 hover:text-red-600 transition-colors w-full",
            collapsed && "justify-center",
          )}
        >
          <LogOut size={15} strokeWidth={1.75} />
          {!collapsed && "Sign out"}
        </button>
      </div>

      {/* Collapse toggle */}
      <button
        onClick={() => setCollapsed((v) => !v)}
        className="absolute -right-3 top-[76px] w-6 h-6 bg-white border border-gray-200 rounded-full flex items-center justify-center shadow-sm hover:border-[#1B4332]/40 transition-colors z-10"
        aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        style={{ position: "absolute" }}
      >
        {collapsed
          ? <ChevronRight size={12} className="text-gray-500" strokeWidth={2} />
          : <ChevronLeft  size={12} className="text-gray-500" strokeWidth={2} />
        }
      </button>
    </aside>
  );
}