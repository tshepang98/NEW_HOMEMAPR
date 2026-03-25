// src/middleware.ts
// ─────────────────────────────────────────────────────────────────────────────
// Server-side route protection. Runs before any page renders.
// No client JS — this is the first line of defence.
//
// Strategy:
//  - Protected routes redirect to /login if no accessToken in store
//  - Role-specific routes redirect to the correct home if wrong role
//  - We read the zustand persisted state from the cookie/localStorage via
//    the request (Next.js middleware can read cookies, not localStorage)
//  - Since we use localStorage for tokens, middleware checks the cookie
//    fallback. For full SSR protection, tokens should move to httpOnly cookies.
//    This middleware protects against accidental navigation — the AuthGuard
//    component handles the client-side enforcement.
// ─────────────────────────────────────────────────────────────────────────────

import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// Routes that require authentication
const PROTECTED_PREFIXES = [
  "/dashboard",
  "/my-listings",
  "/new-listing",
  "/edit-listing",
  "/leads",
  "/profile",
  "/subscription",
  "/feeds",
  "/sell/dashboard",
  "/sell/new",
  "/sell/listings",
  "/sell/account",
  "/admin",
  "/account",
  "/saved",
  "/alerts",
  "/my-enquiries",
];

// Routes that require specific roles
const ROLE_ROUTES: { prefix: string; roles: string[] }[] = [
  { prefix: "/admin",         roles: ["ADMIN"]                          },
  { prefix: "/dashboard",     roles: ["AGENT", "AGENCY", "ADMIN"]       },
  { prefix: "/my-listings",   roles: ["AGENT", "AGENCY", "ADMIN"]       },
  { prefix: "/new-listing",   roles: ["AGENT", "AGENCY", "ADMIN"]       },
  { prefix: "/edit-listing",  roles: ["AGENT", "AGENCY", "ADMIN"]       },
  { prefix: "/leads",         roles: ["AGENT", "AGENCY", "ADMIN"]       },
  { prefix: "/profile",       roles: ["AGENT", "AGENCY", "ADMIN"]       },
  { prefix: "/subscription",  roles: ["AGENT", "AGENCY", "ADMIN"]       },
  { prefix: "/feeds",         roles: ["AGENT", "AGENCY", "ADMIN"]       },
  { prefix: "/sell/dashboard",roles: ["OWNER", "ADMIN"]                 },
  { prefix: "/sell/new",      roles: ["OWNER", "ADMIN"]                 },
];

function getRoleHome(role: string): string {
  switch (role) {
    case "ADMIN":      return "/admin";
    case "AGENT":
    case "AGENCY":     return "/dashboard";
    case "OWNER":      return "/sell/dashboard";
    case "ADVERTISER": return "/advertise";
    default:           return "/";
  }
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Try to read auth state from cookie (set by client after login)
  // Cookie name matches zustand persist key: "hm-auth"
  const authCookie = request.cookies.get("hm-auth")?.value;

  let accessToken: string | null = null;
  let role: string | null = null;

  if (authCookie) {
    try {
      const parsed = JSON.parse(decodeURIComponent(authCookie));
      accessToken = parsed?.state?.accessToken ?? null;
      role        = parsed?.state?.user?.role  ?? null;
    } catch {}
  }

  const isAuthenticated = Boolean(accessToken);

  // Check if route requires auth
  const requiresAuth = PROTECTED_PREFIXES.some((prefix) =>
    pathname === prefix || pathname.startsWith(prefix + "/")
  );

  if (requiresAuth && !isAuthenticated) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("next", pathname);
    return NextResponse.redirect(loginUrl);
  }

  // Check role-specific routes
  if (isAuthenticated && role) {
    for (const { prefix, roles } of ROLE_ROUTES) {
      if (pathname === prefix || pathname.startsWith(prefix + "/")) {
        if (!roles.includes(role)) {
          return NextResponse.redirect(new URL(getRoleHome(role), request.url));
        }
        break;
      }
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match all paths except:
     * - _next/static (static files)
     * - _next/image (image optimisation)
     * - favicon.ico
     * - api routes
     * - public files with extensions
     */
    "/((?!_next/static|_next/image|favicon.ico|api/|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|css|js)$).*)",
  ],
};