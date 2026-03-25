"use client";

// ─────────────────────────────────────────────────────────────────────────────
// OwnerSidebar — private seller dashboard.
// Simpler than AgentSidebar — owners just manage their own listings.
// Renders from OWNER_NAV config.
// ─────────────────────────────────────────────────────────────────────────────

import Link            from "next/link";
import { usePathname } from "next/navigation";
import { LogOut, Home } from "lucide-react";
import { OWNER_NAV }    from "@/config/navigation.config";
import { useAuthStore } from "@/shared/store/auth.store";
import { useAuth }      from "@/modules/auth/hooks/useAuth";
import { cn }           from "@/shared/utils/cn";

export default function OwnerSidebar() {
  const pathname   = usePathname();
  const user       = useAuthStore((s) => s.user);
  const { logout } = useAuth();

  const initials = `${user?.firstName?.[0] ?? ""}${user?.lastName?.[0] ?? ""}`.toUpperCase()
    || user?.email?.slice(0, 2).toUpperCase() || "?";

  return (
    <aside
      className="flex flex-col h-full w-[220px] bg-white border-r border-gray-200/80"
      style={{ fontFamily: "'DM Sans', system-ui, sans-serif" }}
    >
      {/* Logo */}
      <div className="flex items-center gap-2.5 px-4 h-[64px] border-b border-gray-100">
        <Link href="/" className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-[10px] bg-[#1B4332] flex items-center justify-center flex-shrink-0">
            <span className="text-white text-[13px] font-bold">H</span>
          </div>
          <span
            className="font-semibold text-[#1B4332] text-[16px] truncate"
            style={{ fontFamily: "'Fraunces', Georgia, serif" }}
          >
            HomeMapr
          </span>
        </Link>
      </div>

      {/* Owner label */}
      <div className="px-4 py-3 border-b border-gray-100">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-full bg-[#1B4332] flex items-center justify-center flex-shrink-0">
            <span className="text-[11px] font-bold text-white">{initials}</span>
          </div>
          <div className="min-w-0">
            <p className="text-[13px] font-semibold text-gray-900 truncate">
              {user?.firstName ? `${user.firstName} ${user.lastName ?? ""}` : "My account"}
            </p>
            <p className="text-[11px] text-gray-400">Private seller</p>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto py-3 px-2" aria-label="Owner dashboard navigation">
        {OWNER_NAV.map((section, si) => (
          <div key={si} className={si > 0 ? "mt-4" : ""}>
            {section.heading && (
              <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-[0.1em] px-3 mb-1">
                {section.heading}
              </p>
            )}
            <ul className="space-y-0.5">
              {section.links.map((link) => {
                const Icon     = link.icon;
                const isActive = pathname === link.href ||
                                 (link.href !== "/sell/dashboard" && pathname.startsWith(link.href));
                return (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className={cn(
                        "flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13.5px] font-medium transition-all group",
                        isActive
                          ? "bg-[#1B4332]/8 text-[#1B4332]"
                          : "text-gray-600 hover:bg-gray-100 hover:text-gray-900",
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
                      <span className="flex-1 truncate">{link.label}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      {/* Footer */}
      <div className="border-t border-gray-100 px-2 py-2 space-y-0.5 flex-shrink-0">
        <Link
          href="/properties"
          className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-[12.5px] text-gray-500 hover:bg-gray-100 transition-colors"
        >
          <Home size={15} strokeWidth={1.75} className="text-gray-400" />
          Browse properties
        </Link>
        <button
          onClick={logout}
          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-[12.5px] text-gray-500 hover:bg-red-50 hover:text-red-600 transition-colors"
        >
          <LogOut size={15} strokeWidth={1.75} />
          Sign out
        </button>
      </div>
    </aside>
  );
}