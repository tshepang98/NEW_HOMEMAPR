"use client";

// ─────────────────────────────────────────────────────────────────────────────
// PublicNavbar — Component layer only.
// Rule: JSX + UI logic (hover/open state) only.
//       All nav data from navigation.config.ts.
//       Auth state from useAuthStore (store layer).
//       Logout via useAuth (hook layer).
// ─────────────────────────────────────────────────────────────────────────────

import { useState, useRef, useEffect } from "react";
import Link        from "next/link";
import { usePathname } from "next/navigation";
import {
  ChevronDown, Menu, X, LogOut,
  User, LayoutDashboard, ShieldCheck,
} from "lucide-react";
import {
  PUBLIC_NAV,
  USER_ACCOUNT_LINKS,
  type TopNavItem,
  type MegaMenu,
  type NavLink,
} from "@/config/navigation.config";
import { useAuthStore, isAdmin, isAgent, isOwner } from "@/shared/store/auth.store";
import { useAuth } from "@/modules/auth/hooks/useAuth";
import { cn }      from "@/shared/utils/cn";

// ─── Mega menu panel ──────────────────────────────────────────────────────

function MegaMenuPanel({ menu }: { menu: MegaMenu }) {
  const colCount = menu.columns.length;
  return (
    <div
      className={cn(
        "bg-white rounded-2xl shadow-[0_8px_32px_rgba(0,0,0,0.10)] border border-gray-100 p-5",
        colCount === 1 && "w-[280px]",
        colCount === 2 && "w-[520px]",
        colCount === 3 && "w-[700px]",
      )}
      style={{ animation: "hm-drop-in 0.14s ease-out" }}
    >
      <div className={cn(
        "grid gap-6",
        colCount === 1 && "grid-cols-1",
        colCount === 2 && "grid-cols-2",
        colCount === 3 && "grid-cols-3",
      )}>
        {menu.columns.map((col, ci) => (
          <div key={ci}>
            {col.heading && (
              <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-[0.1em] mb-2 px-2">
                {col.heading}
              </p>
            )}
            <ul className="space-y-0.5">
              {col.links.map((link) => (
                <li key={link.href}>
                  <MegaLink link={link} />
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}

function MegaLink({ link }: { link: NavLink }) {
  const Icon = link.icon;
  return (
    <Link
      href={link.href}
      className="flex items-start gap-3 px-2 py-2.5 rounded-xl hover:bg-[#1B4332]/6 transition-colors group"
    >
      {Icon && (
        <div className="w-7 h-7 rounded-lg bg-[#1B4332]/8 flex items-center justify-center flex-shrink-0 mt-0.5 group-hover:bg-[#1B4332]/14 transition-colors">
          <Icon size={14} className="text-[#1B4332]" strokeWidth={1.75} />
        </div>
      )}
      <div className="min-w-0">
        <p className="text-[13.5px] font-medium text-gray-900 leading-snug">{link.label}</p>
        {link.description && (
          <p className="text-[11.5px] text-gray-400 leading-snug mt-0.5">{link.description}</p>
        )}
      </div>
    </Link>
  );
}

// ─── Single top nav item with optional mega menu ──────────────────────────

function NavItem({ item, isActive }: { item: TopNavItem; isActive: boolean }) {
  const [open, setOpen]   = useState(false);
  const ref               = useRef<HTMLDivElement>(null);
  const closeTimer        = useRef<number | null>(null);

  function openMenu()  { if (closeTimer.current) clearTimeout(closeTimer.current); setOpen(true); }
  function closeMenu() { closeTimer.current = window.setTimeout(() => setOpen(false), 120) as number; }

  useEffect(() => () => { if (closeTimer.current) clearTimeout(closeTimer.current); }, []);

  // Plain link — no mega menu
  if (!item.megaMenu) {
    return (
      <Link
        href={item.href ?? "/"}
        className={cn(
          "px-1 py-[22px] text-[14px] font-medium transition-colors relative",
          "after:absolute after:bottom-0 after:left-0 after:right-0 after:h-[2px] after:rounded-full after:transition-all",
          isActive
            ? "text-[#1B4332] after:bg-[#C9A96E]"
            : "text-gray-700 hover:text-[#1B4332] after:bg-transparent",
        )}
      >
        {item.label}
      </Link>
    );
  }

  return (
    <div
      ref={ref}
      className="relative"
      onMouseEnter={openMenu}
      onMouseLeave={closeMenu}
    >
      <button
        aria-expanded={open}
        aria-haspopup="true"
        className={cn(
          "flex items-center gap-1 px-1 py-[22px] text-[14px] font-medium transition-colors relative",
          "after:absolute after:bottom-0 after:left-0 after:right-0 after:h-[2px] after:rounded-full after:transition-all",
          isActive || open
            ? "text-[#1B4332] after:bg-[#C9A96E]"
            : "text-gray-700 hover:text-[#1B4332] after:bg-transparent",
        )}
      >
        {item.label}
        <ChevronDown
          size={13}
          strokeWidth={2.5}
          className={cn("text-gray-400 transition-transform duration-150 mt-[1px]", open && "rotate-180")}
        />
      </button>

      {open && (
        <div className="absolute top-full left-0 pt-1 z-50">
          <MegaMenuPanel menu={item.megaMenu} />
        </div>
      )}
    </div>
  );
}

// ─── Role-aware account dropdown ─────────────────────────────────────────

function AccountDropdown() {
  const [open, setOpen] = useState(false);
  const ref             = useRef<HTMLDivElement>(null);
  const user            = useAuthStore((s) => s.user);
  const { logout }      = useAuth();

  useEffect(() => {
    function handler(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  if (!user) return null;

  const role     = user.role;
  const initials = `${user.firstName?.[0] ?? ""}${user.lastName?.[0] ?? ""}`.toUpperCase()
    || user.email.slice(0, 2).toUpperCase();

  // ── Dashboard link per role ────────────────────────────────────────────
  const dashboardLink = (() => {
    if (isAdmin(role))  return { href: "/admin/dashboard",  label: "Admin panel",  icon: ShieldCheck };
    if (isAgent(role))  return { href: "/dashboard",        label: "Dashboard",    icon: LayoutDashboard };
    if (isOwner(role))  return { href: "/sell/dashboard",   label: "My listings",  icon: LayoutDashboard };
    return null;
  })();

  // ── Account links per role ─────────────────────────────────────────────
  // Users get saved/alerts/enquiries; agents/owners get role-specific links
  const accountLinks: NavLink[] = (() => {
    if (isAgent(role) || isAdmin(role)) return [];   // agents use sidebar
    if (isOwner(role)) return [];                    // owners use sidebar
    return USER_ACCOUNT_LINKS;                       // USER role
  })();

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-2 pl-3 pr-2.5 py-1.5 rounded-xl hover:bg-gray-100 transition-colors"
        aria-expanded={open}
        aria-haspopup="true"
        aria-label="Account menu"
      >
        {/* Avatar */}
        <div className="w-7 h-7 rounded-full bg-[#1B4332] flex items-center justify-center flex-shrink-0">
          <span className="text-[10px] font-bold text-white">{initials}</span>
        </div>
        <ChevronDown
          size={13}
          strokeWidth={2.5}
          className={cn("text-gray-400 transition-transform duration-150", open && "rotate-180")}
        />
      </button>

      {open && (
        <div
          className="absolute right-0 top-full mt-1.5 w-[220px] bg-white rounded-2xl border border-gray-100 shadow-[0_8px_32px_rgba(0,0,0,0.10)] overflow-hidden z-50"
          style={{ animation: "hm-drop-in 0.14s ease-out" }}
        >
          {/* Identity */}
          <div className="px-4 py-3 border-b border-gray-100">
            <p className="text-[13px] font-semibold text-gray-900 truncate">
              {user.firstName ? `${user.firstName} ${user.lastName ?? ""}` : user.email}
            </p>
            <p className="text-[11px] text-gray-400 capitalize mt-0.5">{role.toLowerCase()}</p>
          </div>

          <div className="py-1">
            {/* Dashboard / panel link */}
            {dashboardLink && (
              <Link
                href={dashboardLink.href}
                onClick={() => setOpen(false)}
                className="flex items-center gap-2.5 px-4 py-2.5 text-[13px] text-gray-700 hover:bg-[#1B4332]/5 transition-colors"
              >
                <dashboardLink.icon size={14} className="text-gray-400" strokeWidth={1.75} />
                {dashboardLink.label}
              </Link>
            )}

            {/* Role-specific account links */}
            {accountLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className="flex items-center gap-2.5 px-4 py-2.5 text-[13px] text-gray-700 hover:bg-[#1B4332]/5 transition-colors"
              >
                {link.icon && <link.icon size={14} className="text-gray-400" strokeWidth={1.75} />}
                {link.label}
              </Link>
            ))}
          </div>

          {/* Sign out */}
          <div className="border-t border-gray-100 py-1">
            <button
              onClick={() => { setOpen(false); logout(); }}
              className="w-full flex items-center gap-2.5 px-4 py-2.5 text-[13px] text-red-600 hover:bg-red-50/60 transition-colors"
            >
              <LogOut size={14} strokeWidth={1.75} />
              Sign out
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Mobile full-screen menu ──────────────────────────────────────────────

function MobileMenu({ onClose }: { onClose: () => void }) {
  const isLoggedIn = useAuthStore((s) => s.isLoggedIn);
  const user       = useAuthStore((s) => s.user);
  const { logout } = useAuth();

  return (
    <div className="fixed inset-0 z-[9999] bg-white flex flex-col" style={{ fontFamily: "'DM Sans', system-ui, sans-serif" }}>
      {/* Header */}
      <div className="flex items-center justify-between px-5 h-[64px] border-b border-gray-100 flex-shrink-0">
        <Link href="/" onClick={onClose} className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-[#1B4332] flex items-center justify-center">
            <span className="text-white text-sm font-bold">H</span>
          </div>
          <span className="font-semibold text-[#1B4332] text-[17px]" style={{ fontFamily: "'Fraunces', Georgia, serif" }}>
            HomeMapr
          </span>
        </Link>
        <button
          onClick={onClose}
          className="w-9 h-9 flex items-center justify-center rounded-lg hover:bg-gray-100 transition-colors"
          aria-label="Close menu"
        >
          <X size={18} className="text-gray-600" />
        </button>
      </div>

      {/* Links */}
      <div className="flex-1 overflow-y-auto px-5 py-2">
        {PUBLIC_NAV.map((item) => {
          // Flatten mega menu into simple links for mobile
          if (item.megaMenu) {
            return (
              <div key={item.label} className="py-1 border-b border-gray-100">
                <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-[0.1em] pt-3 pb-1">
                  {item.label}
                </p>
                {item.megaMenu.columns.flatMap((col) => col.links).map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={onClose}
                    className="flex items-center gap-3 py-2.5 text-[14px] font-medium text-gray-800 hover:text-[#1B4332] transition-colors"
                  >
                    {link.icon && <link.icon size={16} className="text-gray-400 flex-shrink-0" strokeWidth={1.75} />}
                    {link.label}
                  </Link>
                ))}
              </div>
            );
          }
          return (
            <Link
              key={item.label}
              href={item.href ?? "/"}
              onClick={onClose}
              className="flex items-center py-3.5 border-b border-gray-100 text-[14px] font-medium text-gray-800 hover:text-[#1B4332] transition-colors"
            >
              {item.label}
            </Link>
          );
        })}
      </div>

      {/* Auth */}
      <div className="px-5 py-4 border-t border-gray-100 space-y-2.5 flex-shrink-0">
        {isLoggedIn && user ? (
          <>
            <p className="text-[12px] text-gray-400 text-center">Signed in as {user.email}</p>
            <button
              onClick={() => { onClose(); logout(); }}
              className="w-full py-3 text-[14px] font-medium text-red-600 border border-red-200 rounded-xl hover:bg-red-50 transition-colors"
            >
              Sign out
            </button>
          </>
        ) : (
          <>
            <Link href="/login" onClick={onClose}
              className="block w-full py-3 text-center text-[14px] font-medium text-[#1B4332] border border-[#1B4332]/25 rounded-xl hover:bg-[#1B4332]/5 transition-colors">
              Login
            </Link>
            <Link href="/register" onClick={onClose}
              className="block w-full py-3 text-center text-[14px] font-semibold text-white bg-[#1B4332] rounded-xl hover:bg-[#1B4332]/90 transition-colors">
              Sign up free
            </Link>
          </>
        )}
      </div>
    </div>
  );
}

// ─── Main component ───────────────────────────────────────────────────────

export default function PublicNavbar() {
  const pathname   = usePathname();
  const isLoggedIn = useAuthStore((s) => s.isLoggedIn);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => { setMobileOpen(false); }, [pathname]);

  // Active state per top-level nav item
  function isItemActive(item: TopNavItem): boolean {
    if (item.label === "Buy")      return pathname.includes("FOR_SALE");
    if (item.label === "Rent")     return pathname.includes("TO_LET");
    if (item.label === "Sell")     return pathname.startsWith("/sell");
    if (item.label === "Advice")   return pathname.startsWith("/advice");
    if (item.label === "Services") return pathname.startsWith("/services") || pathname.startsWith("/tools");
    return false;
  }

  return (
    <>
      {/* Animation keyframe */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,400;0,9..144,600;1,9..144,400&family=DM+Sans:opsz,wght@9..40,400;9..40,500;9..40,600&display=swap');
        @keyframes hm-drop-in {
          from { opacity: 0; transform: translateY(-5px); }
          to   { opacity: 1; transform: translateY(0); }
        }
      `}</style>

      <header
        className="sticky top-0 z-40 w-full bg-white border-b border-gray-200/80"
        style={{ fontFamily: "'DM Sans', system-ui, sans-serif" }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex items-center h-[64px] gap-8">

          {/* Logo */}
          <Link
            href="/"
            className="flex items-center gap-2.5 flex-shrink-0"
            aria-label="HomeMapr home"
          >
            <div className="w-8 h-8 rounded-[10px] bg-[#1B4332] flex items-center justify-center">
              <span className="text-white text-[13px] font-bold leading-none">H</span>
            </div>
            <span
              className="hidden sm:block font-semibold text-[#1B4332] text-[18px] leading-none"
              style={{ fontFamily: "'Fraunces', Georgia, serif" }}
            >
              HomeMapr
            </span>
          </Link>

          {/* Desktop nav — hidden on mobile */}
          <nav
            className="hidden lg:flex items-center gap-6 flex-1"
            role="navigation"
            aria-label="Main navigation"
          >
            {PUBLIC_NAV.map((item) => (
              <NavItem
                key={item.label}
                item={item}
                isActive={isItemActive(item)}
              />
            ))}
          </nav>

          {/* Right section */}
          <div className="flex items-center gap-3 ml-auto">

            {/* Divider */}
            <div className="hidden lg:block w-px h-5 bg-gray-200" />

            {isLoggedIn ? (
              <AccountDropdown />
            ) : (
              <div className="hidden lg:flex items-center gap-2">
                <Link
                  href="/login"
                  className="px-4 py-2 text-[14px] font-medium text-gray-700 hover:text-[#1B4332] transition-colors rounded-lg hover:bg-gray-50"
                >
                  Login
                </Link>
                <Link
                  href="/register"
                  className="px-4 py-[7px] text-[13.5px] font-semibold text-white bg-[#1B4332] rounded-lg hover:bg-[#1B4332]/90 transition-colors"
                >
                  Sign up
                </Link>
              </div>
            )}

            {/* Mobile hamburger */}
            <button
              onClick={() => setMobileOpen(true)}
              className="lg:hidden w-9 h-9 flex items-center justify-center rounded-lg hover:bg-gray-100 transition-colors"
              aria-label="Open navigation menu"
            >
              <Menu size={19} className="text-gray-700" />
            </button>
          </div>
        </div>
      </header>

      {mobileOpen && <MobileMenu onClose={() => setMobileOpen(false)} />}
    </>
  );
}