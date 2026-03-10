"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Menu, X, User, LogOut, LayoutDashboard,
  ListPlus, Home, ChevronDown,
} from "lucide-react";
import { useAuthStore } from "@/shared/store/auth.store";
import { useAuth } from "@/modules/auth/hooks/useAuth";
import { cn } from "@/shared/utils/cn";

const NAV_LINKS = [
  { href: "/",               label: "Properties",    icon: Home     },
  { href: "/list-privately", label: "List Property", icon: ListPlus },
];

export default function Navbar() {
  const pathname     = usePathname();
  const [mobileOpen,   setMobileOpen]   = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const user       = useAuthStore((s) => s.user);
  const isLoggedIn = useAuthStore((s) => s.isLoggedIn);
  const { logout } = useAuth();

  useEffect(() => {
    function handler(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  useEffect(() => { setMobileOpen(false); }, [pathname]);

  const initials = user?.email ? user.email.slice(0, 2).toUpperCase() : "?";

  return (
    <header className="sticky top-0 z-40 w-full border-b border-gray-800 bg-gray-900">
      <nav className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4 sm:px-6">

        {/* Logo */}
        <Link href="/" className="flex items-center gap-2.5 flex-shrink-0">
          <div className="w-7 h-7 rounded-md bg-white/10 flex items-center justify-center">
            <span className="text-white text-xs font-bold leading-none">H</span>
          </div>
          <span className="text-white font-semibold text-sm tracking-tight hidden sm:block">
            HomeMapr
          </span>
        </Link>

        {/* Desktop nav links */}
        <div className="hidden md:flex items-center gap-1">
          {NAV_LINKS.map(({ href, label }) => {
            const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                className={cn(
                  "px-3 py-1.5 rounded-lg text-sm font-medium transition-colors",
                  active
                    ? "bg-white/10 text-white"
                    : "text-gray-400 hover:text-white hover:bg-white/5"
                )}
              >
                {label}
              </Link>
            );
          })}
        </div>

        {/* Right side */}
        <div className="flex items-center gap-2">
          {isLoggedIn && user ? (
            <>
              {(user.role === "AGENT" || user.role === "ADMIN") && (
                <Link
                  href="/dashboard"
                  className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm text-gray-400 hover:text-white hover:bg-white/5 transition-colors"
                >
                  <LayoutDashboard size={14} strokeWidth={1.75} />
                  Dashboard
                </Link>
              )}

              {/* User dropdown */}
              <div className="relative" ref={dropdownRef}>
                <button
                  onClick={() => setDropdownOpen((v) => !v)}
                  className="flex items-center gap-2 pl-2 pr-2.5 py-1.5 rounded-lg hover:bg-white/5 transition-colors"
                >
                  <div className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center flex-shrink-0">
                    <span className="text-white text-[10px] font-semibold">{initials}</span>
                  </div>
                  <ChevronDown
                    size={13}
                    strokeWidth={2}
                    className={cn("text-gray-400 transition-transform", dropdownOpen && "rotate-180")}
                  />
                </button>

                {dropdownOpen && (
                  <div className="absolute right-0 top-full mt-2 w-52 bg-white rounded-xl border border-gray-200 shadow-lg overflow-hidden z-50">
                    <div className="px-4 py-3 border-b border-gray-100">
                      <p className="text-xs text-gray-400 truncate">{user.email}</p>
                      <p className="text-xs font-medium text-gray-700 mt-0.5">
                        {user.role.charAt(0) + user.role.slice(1).toLowerCase()}
                      </p>
                    </div>

                    <div className="py-1.5">
                      {(user.role === "AGENT" || user.role === "ADMIN") && (
                        <>
                          <Link
                            href="/dashboard"
                            className="flex items-center gap-2.5 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                            onClick={() => setDropdownOpen(false)}
                          >
                            <LayoutDashboard size={14} className="text-gray-400" />
                            Dashboard
                          </Link>
                          <Link
                            href="/my-listings"
                            className="flex items-center gap-2.5 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                            onClick={() => setDropdownOpen(false)}
                          >
                            <ListPlus size={14} className="text-gray-400" />
                            My Listings
                          </Link>
                        </>
                      )}
                      <Link
                        href="/profile"
                        className="flex items-center gap-2.5 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                        onClick={() => setDropdownOpen(false)}
                      >
                        <User size={14} className="text-gray-400" />
                        Profile
                      </Link>
                    </div>

                    <div className="py-1.5 border-t border-gray-100">
                      <button
                        onClick={() => { setDropdownOpen(false); logout(); }}
                        className="w-full flex items-center gap-2.5 px-4 py-2 text-sm text-red-600 hover:bg-red-50"
                      >
                        <LogOut size={14} />
                        Sign out
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              <Link href="/login" className="text-sm text-gray-400 hover:text-white transition-colors px-3 py-1.5">
                Sign in
              </Link>
              <Link href="/register" className="text-sm font-medium bg-white text-gray-900 px-3 py-1.5 rounded-lg hover:bg-gray-100 transition-colors">
                Get started
              </Link>
            </>
          )}

          <button
            className="md:hidden p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-white/5 transition-colors"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </nav>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="md:hidden border-t border-gray-800 bg-gray-900 px-4 py-3 flex flex-col gap-1">
          {NAV_LINKS.map(({ href, label, icon: Icon }) => {
            const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                className={cn(
                  "flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium",
                  active ? "bg-white/10 text-white" : "text-gray-400 hover:text-white"
                )}
              >
                <Icon size={15} strokeWidth={1.75} />
                {label}
              </Link>
            );
          })}

          {isLoggedIn && user && (user.role === "AGENT" || user.role === "ADMIN") && (
            <Link href="/dashboard" className="flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm text-gray-400 hover:text-white">
              <LayoutDashboard size={15} strokeWidth={1.75} />
              Dashboard
            </Link>
          )}

          {!isLoggedIn && (
            <div className="flex gap-2 pt-2 border-t border-gray-800 mt-1">
              <Link href="/login"    className="flex-1 text-center py-2 text-sm text-gray-400 hover:text-white">Sign in</Link>
              <Link href="/register" className="flex-1 text-center py-2 text-sm font-medium bg-white text-gray-900 rounded-lg hover:bg-gray-100">Get started</Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
}