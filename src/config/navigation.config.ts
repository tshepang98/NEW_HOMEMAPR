// src/config/navigation.config.ts
// ─────────────────────────────────────────────────────────────────────────────
// Single source of truth for ALL navigation across the application.
//
// Principle: To add, remove or reorder a nav item — edit only this file.
// Components are purely presentational — they render this config, nothing more.
//
// Structure:
//  PUBLIC_NAV     — public site mega menus (Buy, Rent, Sell, Advice, Services)
//  AGENT_NAV      — agent dashboard sidebar
//  OWNER_NAV      — owner (private seller) dashboard sidebar
//  ADMIN_NAV      — admin panel sidebar
// ─────────────────────────────────────────────────────────────────────────────

import type { LucideIcon } from "lucide-react";
import {
  Home, Building2, Tractor, Briefcase, Users, User,
  Bell, Calculator, Wallet, FileText, Scale, Truck,
  Camera, BarChart2, MessageSquare, CreditCard,
  LayoutDashboard, ListChecks, Settings, ShieldCheck,
  BookOpen, Wrench, UserCog, Database, Receipt,
  ClipboardList, Activity, PlusSquare,
} from "lucide-react";

// ─── Shared types ────────────────────────────────────────────────────────────

export interface NavLink {
  label:       string;
  href:        string;
  icon?:       LucideIcon;
  description?: string;       // shown in mega menus
  badge?:      string;        // e.g. "New", "Beta"
}

export interface NavGroup {
  heading?: string;           // section label (e.g. "Tools", "For Agents")
  links:    NavLink[];
}

export interface MegaMenu {
  columns: NavGroup[];
}

export interface TopNavItem {
  label:     string;
  href?:     string;          // if no mega menu
  megaMenu?: MegaMenu;
}

export interface SidebarSection {
  heading?: string;
  links:    NavLink[];
}

// ─── PUBLIC NAVIGATION ───────────────────────────────────────────────────────
// These are the top-level tabs visible to everyone on the public site.

export const PUBLIC_NAV: TopNavItem[] = [

  // ── Buy ──────────────────────────────────────────────────────────────────
  {
    label: "Buy",
    megaMenu: {
      columns: [
        {
          heading: "Properties for Sale",
          links: [
            {
              label: "All Properties for Sale",
              href:  "/properties?listingType=FOR_SALE",
              icon:  Home,
            },
            {
              label: "Houses for Sale",
              href:  "/properties?listingType=FOR_SALE&type=HOUSE",
              icon:  Home,
              description: "Freestanding homes across South Africa",
            },
            {
              label: "Apartments for Sale",
              href:  "/properties?listingType=FOR_SALE&type=APARTMENT",
              icon:  Building2,
              description: "Sectional title and full title apartments",
            },
            {
              label: "Townhouses for Sale",
              href:  "/properties?listingType=FOR_SALE&type=TOWNHOUSE",
              icon:  Home,
            },
            {
              label: "Commercial for Sale",
              href:  "/properties?listingType=FOR_SALE&type=COMMERCIAL",
              icon:  Briefcase,
            },
            {
              label: "Farms for Sale",
              href:  "/properties?listingType=FOR_SALE&type=FARM",
              icon:  Tractor,
            },
            {
              label: "Vacant Land for Sale",
              href:  "/properties?listingType=FOR_SALE&type=VACANT_LAND",
              icon:  Home,
            },
          ],
        },
        {
          heading: "Tools & Resources",
          links: [
            {
              label:       "Bond Calculator",
              href:        "/tools/bond-calculator",
              icon:        Calculator,
              description: "Calculate your monthly repayments",
            },
            {
              label:       "Affordability Calculator",
              href:        "/tools/affordability-calculator",
              icon:        Wallet,
              description: "Find out what you can afford",
            },
            {
              label:       "Find an Agent",
              href:        "/agents",
              icon:        Users,
              description: "Connect with verified estate agents",
            },
            {
              label:       "Property Alerts",
              href:        "/alerts",
              icon:        Bell,
              description: "Get notified of new listings",
            },
          ],
        },
      ],
    },
  },

  // ── Rent ─────────────────────────────────────────────────────────────────
  {
    label: "Rent",
    megaMenu: {
      columns: [
        {
          heading: "Properties to Rent",
          links: [
            {
              label: "All Properties to Rent",
              href:  "/properties?listingType=TO_LET",
              icon:  Home,
            },
            {
              label: "Houses to Rent",
              href:  "/properties?listingType=TO_LET&type=HOUSE",
              icon:  Home,
            },
            {
              label: "Apartments to Rent",
              href:  "/properties?listingType=TO_LET&type=APARTMENT",
              icon:  Building2,
            },
            {
              label: "Commercial to Rent",
              href:  "/properties?listingType=TO_LET&type=COMMERCIAL",
              icon:  Briefcase,
            },
            {
              label: "Farms to Rent",
              href:  "/properties?listingType=TO_LET&type=FARM",
              icon:  Tractor,
            },
          ],
        },
        {
          heading: "Landlords",
          links: [
            {
              label:       "List your rental",
              href:        "/list-privately",
              icon:        Home,
              description: "Advertise your rental property",
            },
            {
              label:       "Find a Letting Agent",
              href:        "/agents",
              icon:        Users,
              description: "Let an agent manage your rental",
            },
          ],
        },
      ],
    },
  },

  // ── Sell ─────────────────────────────────────────────────────────────────
  {
    label: "Sell",
    megaMenu: {
      columns: [
        {
          heading: "How do you want to sell?",
          links: [
            {
              label:       "Sell with an Agent",
              href:        "/agents-zone",
              icon:        Users,
              description: "Connect with a verified estate agent",
            },
            {
              label:       "Sell Privately",
              href:        "/list-privately",
              icon:        Home,
              description: "List directly from R299 — no agent needed",
            },
          ],
        },
      ],
    },
  },

  // ── Advice ───────────────────────────────────────────────────────────────
  {
    label: "Advice",
    megaMenu: {
      columns: [
        {
          heading: "Property Guides",
          links: [
            { label: "Buying Guide",     href: "/advice?category=Buying",    icon: FileText  },
            { label: "Selling Guide",    href: "/advice?category=Selling",   icon: FileText  },
            { label: "Renting Guide",    href: "/advice?category=Renting",   icon: FileText  },
            { label: "Investing",        href: "/advice?category=Investing", icon: BarChart2 },
            { label: "Market News",      href: "/advice?category=News",      icon: BookOpen  },
          ],
        },
      ],
    },
  },

  // ── Services ─────────────────────────────────────────────────────────────
  // 3-column mega menu: Tools | Services | For Agents
  {
    label: "Services",
    megaMenu: {
      columns: [
        {
          heading: "Tools",
          links: [
            {
              label: "Bond Calculator",
              href:  "/tools/bond-calculator",
              icon:  Calculator,
              description: "Monthly repayment calculator",
            },
            {
              label: "Affordability Calculator",
              href:  "/tools/affordability-calculator",
              icon:  Wallet,
              description: "What can you afford?",
            },
            {
              label: "Property Alerts",
              href:  "/alerts",
              icon:  Bell,
              description: "Email alerts on new matches",
            },
          ],
        },
        {
          heading: "Service Providers",
          links: [
            { label: "Bond Originators",  href: "/services/BOND_ORIGINATOR", icon: Wallet   },
            { label: "Attorneys",         href: "/services/ATTORNEY",        icon: Scale    },
            { label: "Movers",            href: "/services/MOVER",           icon: Truck    },
            { label: "Photographers",     href: "/services/PHOTOGRAPHER",    icon: Camera   },
            { label: "Home Inspectors",   href: "/services/HOME_INSPECTOR",  icon: Wrench   },
          ],
        },
        {
          heading: "For Agents",
          links: [
            {
              label:       "Agent Login",
              href:        "/login",
              icon:        User,
              description: "Access your dashboard",
            },
            {
              label:       "Register as Agent",
              href:        "/register?role=AGENT",
              icon:        Users,
              description: "List properties as a professional",
            },
            {
              label:       "Register Agency",
              href:        "/agencies/register",
              icon:        Building2,
              description: "Create your agency profile",
            },
          ],
        },
      ],
    },
  },
];

// ─── AGENT DASHBOARD SIDEBAR ────────────────────────────────────────────────
// Everything an estate agent needs. Grouped by workflow.

export const AGENT_NAV: SidebarSection[] = [
  {
    // No heading for main section
    links: [
      { label: "Overview",      href: "/dashboard",     icon: LayoutDashboard },
    ],
  },
  {
    heading: "Listings",
    links: [
      { label: "My Listings",   href: "/my-listings",   icon: ListChecks  },
      { label: "New Listing",   href: "/new-listing",   icon: PlusSquare  },
    ],
  },
  {
    heading: "Leads",
    links: [
      { label: "All Leads",     href: "/leads",         icon: MessageSquare },
    ],
  },
  {
    heading: "Account",
    links: [
      { label: "Profile",       href: "/profile",       icon: User          },
      { label: "Subscription",  href: "/subscription",  icon: CreditCard    },
      { label: "Feed Import",   href: "/feeds",         icon: Database      },
    ],
  },
];

// ─── OWNER (PRIVATE SELLER) DASHBOARD SIDEBAR ────────────────────────────────
// Simpler than agent — owners just manage their own listings.

export const OWNER_NAV: SidebarSection[] = [
  {
    links: [
      { label: "Overview",      href: "/sell/dashboard", icon: LayoutDashboard },
    ],
  },
  {
    heading: "My Listings",
    links: [
      { label: "My Properties", href: "/sell/listings",  icon: ListChecks  },
      { label: "New Listing",   href: "/sell/new",       icon: PlusSquare  },
    ],
  },
  {
    heading: "Account",
    links: [
      { label: "Account",       href: "/sell/account",   icon: Settings    },
    ],
  },
];

// ─── ADMIN PANEL SIDEBAR ─────────────────────────────────────────────────────
// Full platform management. Grouped by domain.

export const ADMIN_NAV: SidebarSection[] = [
  {
    links: [
      { label: "Dashboard",     href: "/admin/dashboard",      icon: LayoutDashboard },
    ],
  },
  {
    heading: "People",
    links: [
      { label: "Users",         href: "/admin/users",          icon: Users      },
      { label: "Agents",        href: "/admin/agents",         icon: UserCog    },
    ],
  },
  {
    heading: "Platform",
    links: [
      { label: "Properties",    href: "/admin/properties",     icon: Home       },
      { label: "Leads",         href: "/admin/leads",          icon: MessageSquare },
    ],
  },
  {
    heading: "Revenue",
    links: [
      { label: "Subscriptions", href: "/admin/subscriptions",  icon: CreditCard },
      { label: "Payments",      href: "/admin/payments",       icon: Receipt    },
      { label: "Plans",         href: "/admin/plans",          icon: ClipboardList },
    ],
  },
  {
    heading: "System",
    links: [
      { label: "Audit Logs",    href: "/admin/audit-logs",     icon: Activity   },
      { label: "Settings",      href: "/admin/settings",       icon: Settings   },
    ],
  },
];

// ─── USER ACCOUNT MENU ───────────────────────────────────────────────────────
// Shown in the dropdown for logged-in USER role.
// No dashboard — users just browse and enquire.

export const USER_ACCOUNT_LINKS: NavLink[] = [
  { label: "Saved Properties", href: "/saved",          icon: Home          },
  { label: "Property Alerts",  href: "/alerts",         icon: Bell          },
  { label: "My Enquiries",     href: "/my-enquiries",   icon: MessageSquare },
  { label: "Account",          href: "/account",        icon: Settings      },
];