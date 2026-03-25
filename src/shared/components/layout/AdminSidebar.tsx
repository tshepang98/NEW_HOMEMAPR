"use client";

// ─────────────────────────────────────────────────────────────────────────────
// AdminSidebar — admin panel navigation.
// Renders from ADMIN_NAV config. Grouped by domain.
// ─────────────────────────────────────────────────────────────────────────────

import Link            from "next/link";
import { usePathname } from "next/navigation";
import { LogOut, ExternalLink } from "lucide-react";
import { ADMIN_NAV }    from "@/config/navigation.config";
import { useAuthStore } from "@/shared/store/auth.store";
import { useAuth }      from "@/modules/auth/hooks/useAuth";
import { cn }           from "@/shared/utils/cn";

export default function AdminSidebar() {
  const pathname   = usePathname();
  const user       = useAuthStore((s) => s.user);
  const { logout } = useAuth();

  return (
    <aside
      className="flex flex-col h-full w-[220px] bg-[#0F1F17] border-r border-white/5"
      style={{ fontFamily: "'DM Sans', system-ui, sans-serif" }}
    >
      {/* Logo — dark theme */}
      <div className="flex items-center gap-2.5 px-4 h-[64px] border-b border-white/8 flex-shrink-0">
        <div className="w-8 h-8 rounded-[10px] bg-[#C9A96E] flex items-center justify-center flex-shrink-0">
          <span className="text-[#0F1F17] text-[13px] font-bold leading-none">H</span>
        </div>
        <div>
          <span
            className="block font-semibold text-white text-[16px] leading-none"
            style={{ fontFamily: "'Fraunces', Georgia, serif" }}
          >
            HomeMapr
          </span>
          <span className="text-[10px] text-[#C9A96E] font-medium tracking-wide">Admin</span>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto py-3 px-2" aria-label="Admin panel navigation">
        {ADMIN_NAV.map((section, si) => (
          <div key={si} className={si > 0 ? "mt-5" : ""}>
            {section.heading && (
              <p className="text-[10px] font-semibold text-white/30 uppercase tracking-[0.12em] px-3 mb-1">
                {section.heading}
              </p>
            )}
            <ul className="space-y-0.5">
              {section.links.map((link) => {
                const Icon     = link.icon;
                const isActive = pathname === link.href ||
                                 (link.href !== "/admin/dashboard" && pathname.startsWith(link.href));

                return (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className={cn(
                        "flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13px] font-medium transition-all group",
                        isActive
                          ? "bg-[#C9A96E]/15 text-[#C9A96E]"
                          : "text-white/60 hover:bg-white/6 hover:text-white/90",
                      )}
                    >
                      {Icon && (
                        <Icon
                          size={16}
                          strokeWidth={isActive ? 2 : 1.75}
                          className={cn(
                            "flex-shrink-0 transition-colors",
                            isActive ? "text-[#C9A96E]" : "text-white/35 group-hover:text-white/60",
                          )}
                        />
                      )}
                      <span className="flex-1 truncate">{link.label}</span>
                      {link.badge && (
                        <span className="text-[10px] bg-[#C9A96E]/20 text-[#C9A96E] px-1.5 py-0.5 rounded-full font-semibold">
                          {link.badge}
                        </span>
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      {/* Footer */}
      <div className="border-t border-white/8 px-2 py-2 space-y-0.5 flex-shrink-0">
        <Link
          href="/properties"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-[12.5px] text-white/40 hover:text-white/70 hover:bg-white/5 transition-colors"
        >
          <ExternalLink size={14} strokeWidth={1.75} />
          View public site
        </Link>
        <button
          onClick={logout}
          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-[12.5px] text-white/40 hover:text-red-400 hover:bg-red-500/10 transition-colors"
        >
          <LogOut size={14} strokeWidth={1.75} />
          Sign out
        </button>
        {/* Admin identity */}
        <div className="px-3 pt-2 pb-1 border-t border-white/8 mt-1">
          <p className="text-[11px] text-white/30 truncate">{user?.email}</p>
        </div>
      </div>
    </aside>
  );
}