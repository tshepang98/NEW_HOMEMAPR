"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Menu, X, LogOut, LayoutDashboard,
  ListPlus, Home, ChevronDown, Heart,
  MessageSquare, Settings, Bell,
  Phone, User,
} from "lucide-react";
import { useAuthStore } from "@/shared/store/auth.store";
import { useAuth }      from "@/modules/auth/hooks/useAuth";
import { useFavouritesStore } from "@/shared/store/favourites.store";
import { usePropertyStore } from "@/shared/store/property.store";
import { cn } from "@/shared/utils/cn";
import PropertiesHeaderControls from "@/modules/properties/components/PropertiesHeaderControls";
import PropertiesMobileHeaderControls from "@/modules/properties/components/PropertiesMobileHeaderControls";

const NAV_LINKS = [
  { href: "/properties", label: "Properties" },
  { href: "/list-privately", label: "List Privately" },
  { href: "/agents-zone", label: "Join Agent Zone" },
];

export default function Navbar() {
  const pathname   = usePathname();
  const [mobileOpen,   setMobileOpen]   = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRefDesktop = useRef<HTMLDivElement>(null);
  const dropdownRefMobile = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLElement>(null);

  const user       = useAuthStore((s) => s.user);
  const isLoggedIn = useAuthStore((s) => s.isLoggedIn);
  const role       = useAuthStore((s) => s.user?.role);
  const { logout } = useAuth();
  const savedCount = useFavouritesStore((s) => s.ids.length);

  useEffect(() => {
    function handler(e: MouseEvent) {
      const t = e.target as Node;
      const inDesktop = dropdownRefDesktop.current?.contains(t) ?? false;
      const inMobile = dropdownRefMobile.current?.contains(t) ?? false;
      if (!inDesktop && !inMobile) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  // Close the mobile menu after navigation.
  // Use an async tick to avoid synchronous setState during an effect.
  useEffect(() => {
    const t = window.setTimeout(() => setMobileOpen(false), 0);
    return () => window.clearTimeout(t);
  }, [pathname]);

  useEffect(() => {
    function update() {
      const h = headerRef.current?.offsetHeight ?? 0;
      const px = h > 0 ? `${h}px` : "128px";
      document.documentElement.style.setProperty("--hm-header-h", px);
    }
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, [pathname]);

  const initials   = user?.email ? user.email.slice(0, 2).toUpperCase() : "?";
  const isAgent    = user?.role === "AGENT";
  const isUser     = user?.role === "USER";
  const isAdmin    = user?.role === "ADMIN";
  const isOwner    = role === "OWNER";
  const roleLabel  = user?.role
    ? user.role.charAt(0).toUpperCase() + user.role.slice(1).toLowerCase()
    : "";
  const showPropertiesHeader = pathname === "/properties";
  const showMobileDropdown = dropdownOpen && isLoggedIn && !!user;
  const useMapBounds = usePropertyStore((s) => s.useMapBounds);
  const setUseMapBounds = usePropertyStore((s) => s.setUseMapBounds);

  return (
    <header
      ref={headerRef}
      className="fixed top-0 left-0 right-0 z-[2600] w-full border-b border-gray-800 bg-gray-900"
    >
      {/* Mobile header (stacked like Old-Frontend) */}
      <div className="md:hidden">
        <div className="h-14 px-4 flex items-center justify-between">
          <button
            className="p-1.5 rounded-lg text-gray-300 hover:text-white hover:bg-white/5 transition-colors"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X size={18} /> : <Menu size={18} />}
          </button>

          <Link href="/" className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-md bg-white/10 flex items-center justify-center">
              <span className="text-white text-xs font-bold leading-none">H</span>
            </div>
            <span className="text-white font-semibold text-sm tracking-tight">
              HomeMapr
            </span>
          </Link>

          {isLoggedIn ? (
            <div className="relative" ref={dropdownRefMobile}>
              <button
                onClick={() => setDropdownOpen((v) => !v)}
                className="h-10 w-10 inline-flex items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/15 transition-colors"
                aria-label="Account"
                title="Account"
              >
                <span className="text-[10px] font-semibold">{initials}</span>
              </button>

              {showMobileDropdown && (
                <div className="absolute right-0 top-full mt-2 w-56 bg-white rounded-xl border border-gray-200 shadow-lg overflow-hidden z-[3000]">
                  <div className="px-4 py-3 border-b border-gray-100">
                    <p className="text-xs text-gray-400 truncate">{user.email}</p>
                    <p className="text-xs font-medium text-gray-700 mt-0.5 capitalize">
                      {roleLabel}
                    </p>
                  </div>

                  <div className="py-1.5">
                    {isAgent && (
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

                    {isAdmin && (
                      <Link
                        href="/admin"
                        className="flex items-center gap-2.5 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                        onClick={() => setDropdownOpen(false)}
                      >
                        <LayoutDashboard size={14} className="text-gray-400" />
                        Admin dashboard
                      </Link>
                    )}

                    {isOwner && (
                      <Link
                        href="/sell/dashboard"
                        className="flex items-center gap-2.5 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                        onClick={() => setDropdownOpen(false)}
                      >
                        <LayoutDashboard size={14} className="text-gray-400" />
                        Owner dashboard
                      </Link>
                    )}

                    {isUser && (
                      <>
                        <Link
                          href="/saved"
                          className="flex items-center gap-2.5 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                          onClick={() => setDropdownOpen(false)}
                        >
                          <Heart size={14} className="text-gray-400" />
                          Saved Properties
                          {savedCount > 0 && (
                            <span className="ml-auto text-xs bg-red-100 text-red-600 font-medium px-1.5 py-0.5 rounded-full">
                              {savedCount}
                            </span>
                          )}
                        </Link>
                        <Link
                          href="/alerts"
                          className="flex items-center gap-2.5 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                          onClick={() => setDropdownOpen(false)}
                        >
                          <Bell size={14} className="text-gray-400" />
                          Property Alerts
                        </Link>
                        <Link
                          href="/my-enquiries"
                          className="flex items-center gap-2.5 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                          onClick={() => setDropdownOpen(false)}
                        >
                          <MessageSquare size={14} className="text-gray-400" />
                          My Enquiries
                        </Link>
                        <Link
                          href="/account"
                          className="flex items-center gap-2.5 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                          onClick={() => setDropdownOpen(false)}
                        >
                          <Settings size={14} className="text-gray-400" />
                          Account
                        </Link>
                      </>
                    )}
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
          ) : (
            <Link
              href="/login"
              className="h-10 w-10 inline-flex items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/15 transition-colors"
              aria-label="Sign in"
              title="Sign in"
            >
              <User size={18} strokeWidth={1.75} />
            </Link>
          )}
        </div>

        {showPropertiesHeader && (
          <div className="px-4 pb-3">
            <PropertiesMobileHeaderControls />
          </div>
        )}
      </div>

      {/* Desktop header (match Old-Frontend layout) */}
      <div className="hidden md:flex md:flex-wrap md:items-start md:gap-2 md:px-6 md:py-2 md:min-h-[72px] lg:flex-nowrap lg:items-center lg:gap-3 lg:px-8 lg:h-16 w-full">
        <Link
          href="/"
          className="shrink-0 flex items-center gap-2.5 whitespace-nowrap"
        >
          <div className="w-7 h-7 rounded-md bg-white/10 flex items-center justify-center">
            <span className="text-white text-xs font-bold leading-none">H</span>
          </div>
          <span className="text-white font-semibold tracking-tight">HomeMapr</span>
        </Link>

        <div className="flex-1 flex items-center justify-center gap-2 min-w-0">
          {showPropertiesHeader ? (
            <PropertiesHeaderControls />
          ) : (
            <div className="flex items-center gap-1">
              {NAV_LINKS.map(({ href, label }) => {
                const linkHref =
                  href === "/list-privately"
                    ? (
                        isAdmin ? "/admin" :
                        isAgent ? "/dashboard/new-listing" :
                        isOwner ? "/sell/register" :
                        role === "AGENCY" ? "/dashboard" :
                        role === "ADVERTISER" ? "/advertise" :
                        href
                      )
                    : href === "/agents-zone"
                      ? (
                          isAdmin ? "/admin" :
                          isAgent ? "/dashboard/new-listing" :
                          isOwner ? "/sell/register" :
                          role === "AGENCY" ? "/dashboard" :
                          role === "ADVERTISER" ? "/advertise" :
                          href
                        )
                    : href;
                const active =
                  href === "/properties"
                    ? pathname === "/properties" || pathname === "/"
                    : pathname.startsWith(linkHref);
                return (
                  <Link
                    key={href}
                    href={linkHref}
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
          )}
        </div>

        <div className="shrink-0 flex items-center gap-2 justify-end">
          <Link
            href="/advertise"
            className="h-10 inline-flex items-center rounded-lg border border-gray-700 bg-white/5 px-4 text-sm font-medium text-gray-200 hover:bg-white/10 hover:text-white transition-colors whitespace-nowrap"
          >
            Advertise
          </Link>

          <Link
            href="/contact-us"
            className="h-10 w-10 inline-flex items-center justify-center rounded-lg border border-gray-700 bg-white/5 text-gray-200 hover:bg-white/10 hover:text-white transition-colors"
            aria-label="Contact us"
            title="Contact us"
          >
            <Phone size={16} strokeWidth={1.75} />
          </Link>

          {isLoggedIn && user ? (
            <>
              {/* User dropdown */}
              <div className="relative" ref={dropdownRefDesktop}>
                <button
                  onClick={() => setDropdownOpen((v) => !v)}
                  className="h-10 w-10 inline-flex items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/15 transition-colors"
                >
                  <span className="text-[10px] font-semibold">{initials}</span>
                </button>

                {dropdownOpen && (
                  <div className="absolute right-0 top-full mt-2 w-52 bg-white rounded-xl border border-gray-200 shadow-lg overflow-hidden z-50">
                    {/* Account info */}
                    <div className="px-4 py-3 border-b border-gray-100">
                      <p className="text-xs text-gray-400 truncate">{user.email}</p>
                      <p className="text-xs font-medium text-gray-700 mt-0.5 capitalize">
                        {user.role.toLowerCase()}
                      </p>
                    </div>

                    <div className="py-1.5">
                      {/* AGENT / ADMIN links */}
                      {isAgent && (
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

                      {isAdmin && (
                        <Link
                          href="/admin"
                          className="flex items-center gap-2.5 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                          onClick={() => setDropdownOpen(false)}
                        >
                          <LayoutDashboard size={14} className="text-gray-400" />
                          Admin dashboard
                        </Link>
                      )}

                    {isOwner && (
                      <Link
                        href="/sell/dashboard"
                        className="flex items-center gap-2.5 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                        onClick={() => setDropdownOpen(false)}
                      >
                        <LayoutDashboard size={14} className="text-gray-400" />
                        Owner dashboard
                      </Link>
                    )}

                      {/* USER links */}
                      {isUser && (
                        <>
                          <Link
                            href="/saved"
                            className="flex items-center gap-2.5 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                            onClick={() => setDropdownOpen(false)}
                          >
                            <Heart size={14} className="text-gray-400" />
                            Saved properties
                            {savedCount > 0 && (
                              <span className="ml-auto text-xs bg-red-100 text-red-600 font-medium px-1.5 py-0.5 rounded-full">
                                {savedCount}
                              </span>
                            )}
                          </Link>
                          <Link
                            href="/my-enquiries"
                            className="flex items-center gap-2.5 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                            onClick={() => setDropdownOpen(false)}
                          >
                            <MessageSquare size={14} className="text-gray-400" />
                            My enquiries
                          </Link>
                          <Link
                            href="/account"
                            className="flex items-center gap-2.5 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                            onClick={() => setDropdownOpen(false)}
                          >
                            <Settings size={14} className="text-gray-400" />
                            Account settings
                          </Link>
                        </>
                      )}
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
              <Link
                href="/login"
                className="h-10 w-10 inline-flex items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/15 transition-colors"
                aria-label="Sign in"
                title="Sign in"
              >
                <User size={18} strokeWidth={1.75} />
              </Link>
            </>
          )}
        </div>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="md:hidden border-t border-gray-800 bg-gray-900 px-4 py-3 flex flex-col gap-1">
          <Link
            href="/properties"
            className={cn(
              "flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium",
              pathname === "/properties" ? "bg-white/10 text-white" : "text-gray-400 hover:text-white"
            )}
          >
            <Home size={15} strokeWidth={1.75} />
            Properties
          </Link>
          <Link
            href={
              isAdmin ? "/admin" :
              isOwner ? "/sell/register" :
              isAgent ? "/dashboard/new-listing" :
              role === "AGENCY" ? "/dashboard" :
              role === "ADVERTISER" ? "/advertise" :
              "/list-privately"
            }
            className={cn(
              "flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium",
              pathname.startsWith("/list-privately") || pathname.startsWith("/sell")
                ? "bg-white/10 text-white"
                : "text-gray-400 hover:text-white"
            )}
          >
            <ListPlus size={15} strokeWidth={1.75} />
            List Privately
          </Link>
          <Link
            href={
              isAdmin ? "/admin" :
              isOwner ? "/sell/register" :
              isAgent ? "/dashboard/new-listing" :
              role === "AGENCY" ? "/dashboard" :
              role === "ADVERTISER" ? "/advertise" :
              "/agents-zone"
            }
            className={cn(
              "flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium",
              pathname.startsWith("/agents-zone")
                ? "bg-white/10 text-white"
                : "text-gray-400 hover:text-white"
            )}
          >
            <LayoutDashboard size={15} strokeWidth={1.75} />
            Join Agent Zone
          </Link>
          <Link
            href="/advertise"
            className="flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium text-gray-400 hover:text-white"
          >
            Advertise
          </Link>
          <Link
            href="/contact-us"
            className="flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium text-gray-400 hover:text-white"
          >
            <Phone size={15} strokeWidth={1.75} />
            Contact us
          </Link>

          {/* List Privately is shown in the header controls on /properties */}
          {showPropertiesHeader && (
            <div className="pt-2 mt-1 border-t border-gray-800 flex flex-col gap-1">
              <button
                type="button"
                onClick={() => setUseMapBounds(!useMapBounds)}
                className={cn(
                  "flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors",
                  "text-gray-200 hover:text-white hover:bg-white/5"
                )}
              >
                <span>Map bounds</span>
                <span className="text-xs font-semibold text-gray-400">
                  {useMapBounds ? "On" : "Off"}
                </span>
              </button>
              <Link
                href={
                  isAdmin ? "/admin" :
                  isOwner ? "/sell/register" :
                  isAgent ? "/dashboard/new-listing" :
                  role === "AGENCY" ? "/dashboard" :
                  role === "ADVERTISER" ? "/advertise" :
                  "/list-privately"
                }
                className="flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-semibold bg-red-700 text-white hover:bg-red-800"
              >
                <ListPlus size={15} strokeWidth={1.75} />
                List Privately
              </Link>
            </div>
          )}

          {isLoggedIn && user && (
            <>
              {isAgent && (
                <Link href="/dashboard" className="flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm text-gray-400 hover:text-white">
                  <LayoutDashboard size={15} strokeWidth={1.75} />
                  Dashboard
                </Link>
              )}
              {isUser && (
                <>
                  <Link href="/saved"        className="flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm text-gray-400 hover:text-white"><Heart         size={15} strokeWidth={1.75} />Saved Properties</Link>
                  <Link href="/my-enquiries" className="flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm text-gray-400 hover:text-white"><MessageSquare size={15} strokeWidth={1.75} />My Enquiries</Link>
                  <Link href="/alerts"       className="flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm text-gray-400 hover:text-white"><Bell           size={15} strokeWidth={1.75} />Property Alerts</Link>
                  <Link href="/account"      className="flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm text-gray-400 hover:text-white"><Settings      size={15} strokeWidth={1.75} />Account</Link>
                </>
              )}
            </>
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