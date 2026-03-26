"use client";

// src/app/(dashboard)/dashboard/page.tsx
// Agent dashboard overview.

import Link              from "next/link";
import {
  Home, MessageSquare, TrendingUp, Star,
  AlertTriangle, PlusSquare, ArrowRight, Loader2,
  CheckCircle, Clock, XCircle, PhoneCall,
} from "lucide-react";
import { useDashboard }  from "@/modules/dashboard/hooks/useDashboard";
import { cn }            from "@/shared/utils/cn";

// ─── Stat card ────────────────────────────────────────────────────────────

function StatCard({ label, value, icon: Icon, accent, sub }: {
  label:  string;
  value:  number | string;
  icon:   React.ElementType;
  accent: string;
  sub?:   string;
}) {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 p-5 flex items-start gap-4 shadow-sm">
      <div className={cn("w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0", accent)}>
        <Icon size={20} strokeWidth={1.75} className="text-white" />
      </div>
      <div className="min-w-0">
        <p className="text-[26px] font-bold text-gray-900 leading-tight">{value}</p>
        <p className="text-[13px] text-gray-500 mt-0.5">{label}</p>
        {sub && <p className="text-[11.5px] text-gray-400 mt-0.5">{sub}</p>}
      </div>
    </div>
  );
}

// ─── Lead status badge ────────────────────────────────────────────────────

function LeadBadge({ status }: { status: string }) {
  const map: Record<string, { label: string; color: string; icon: React.ElementType }> = {
    NEW:       { label: "New",       color: "bg-blue-100 text-blue-700",   icon: Clock      },
    CONTACTED: { label: "Contacted", color: "bg-amber-100 text-amber-700", icon: PhoneCall  },
    QUALIFIED: { label: "Qualified", color: "bg-green-100 text-green-700", icon: CheckCircle },
    CLOSED:    { label: "Closed",    color: "bg-gray-100 text-gray-500",   icon: XCircle    },
  };
  const s = map[status] ?? map.NEW;
  const Icon = s.icon;
  return (
    <span className={cn("inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11.5px] font-semibold", s.color)}>
      <Icon size={11} strokeWidth={2} />
      {s.label}
    </span>
  );
}

// ─── Skeleton ─────────────────────────────────────────────────────────────

function DashboardSkeleton() {
  return (
    <div className="animate-pulse space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[1,2,3,4].map(i => <div key={i} className="h-24 bg-gray-200 rounded-2xl" />)}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="h-64 bg-gray-200 rounded-2xl" />
        <div className="h-64 bg-gray-200 rounded-2xl" />
      </div>
    </div>
  );
}

// ─── Main page ────────────────────────────────────────────────────────────

export default function DashboardPage() {
  const { dashboard, profile, loading, error } = useDashboard();

  if (loading) {
    return (
      <div className="p-6 sm:p-8" style={{ fontFamily: "'DM Sans', system-ui, sans-serif" }}>
        <DashboardSkeleton />
      </div>
    );
  }

  if (error || !dashboard) {
    return (
      <div className="p-8 flex flex-col items-center justify-center min-h-[60vh] text-center">
        <p className="text-[15px] font-semibold text-gray-700 mb-2">Could not load dashboard</p>
        <p className="text-[13px] text-gray-400">{error}</p>
      </div>
    );
  }

  const trial = dashboard.trial;
  const showTrialBanner = trial?.isActive;
  const showUpgrade     = trial?.isActive && (trial.daysLeft ?? 999) <= 30;

  return (
    <div className="p-6 sm:p-8 space-y-7" style={{ fontFamily: "'DM Sans', system-ui, sans-serif" }}>

      {/* Header */}
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-[24px] font-bold text-gray-900" style={{ fontFamily: "'Fraunces', Georgia, serif" }}>
            Welcome back{profile?.firstName ? `, ${profile.firstName}` : ""}
          </h1>
          <p className="text-[14px] text-gray-500 mt-0.5">
            Here&apos;s what&apos;s happening with your listings.
          </p>
        </div>
        <Link
          href="/new-listing"
          className="flex items-center gap-2 px-4 py-2.5 bg-[#1B4332] text-white text-[13.5px] font-semibold rounded-xl hover:bg-[#1B4332]/90 transition-all flex-shrink-0"
        >
          <PlusSquare size={15} strokeWidth={2} />
          New Listing
        </Link>
      </div>

      {/* Trial banner */}
      {showTrialBanner && (
        <div className={cn(
          "flex items-center justify-between gap-4 px-5 py-4 rounded-2xl flex-wrap",
          showUpgrade
            ? "bg-amber-50 border border-amber-200"
            : "bg-[#1B4332]/5 border border-[#1B4332]/15",
        )}>
          <div className="flex items-center gap-3">
            {showUpgrade
              ? <AlertTriangle size={18} className="text-amber-500 flex-shrink-0" strokeWidth={1.75} />
              : <Star size={18} className="text-[#1B4332] flex-shrink-0" strokeWidth={1.75} />
            }
            <div>
              <p className="text-[13.5px] font-semibold text-gray-900">
                {showUpgrade
                  ? `Trial ending — ${trial?.daysLeft} days left`
                  : `Free trial active — ${trial?.daysLeft} days remaining`}
              </p>
              <p className="text-[12px] text-gray-500">
                {showUpgrade
                  ? "Subscribe now to keep your listings active."
                  : "Enjoy unlimited listings during your trial period."}
              </p>
            </div>
          </div>
          {showUpgrade && (
            <Link
              href="/subscription"
              className="px-4 py-2 bg-amber-500 text-white text-[13px] font-semibold rounded-xl hover:bg-amber-600 transition-all flex-shrink-0"
            >
              Upgrade now
            </Link>
          )}
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Active listings"
          value={dashboard.activeProperties}
          icon={Home}
          accent="bg-[#1B4332]"
          sub={`${dashboard.totalProperties} total`}
        />
        <StatCard
          label="Total leads"
          value={dashboard.totalLeads}
          icon={MessageSquare}
          accent="bg-blue-500"
          sub={`${dashboard.newLeads} new`}
        />
        <StatCard
          label="New leads"
          value={dashboard.newLeads}
          icon={TrendingUp}
          accent="bg-green-500"
        />
        <StatCard
          label="Featured"
          value={dashboard.featuredListings}
          icon={Star}
          accent="bg-[#C9A96E]"
          sub="Boosted listings"
        />
      </div>

      {/* Quick actions */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { label: "View my listings",  href: "/my-listings",  icon: Home        },
          { label: "Manage leads",      href: "/leads",        icon: MessageSquare },
          { label: "Subscription",      href: "/subscription", icon: Star        },
        ].map(({ label, href, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            className="flex items-center justify-between gap-3 px-4 py-3.5 bg-white rounded-2xl border border-gray-100 hover:border-gray-200 hover:shadow-sm transition-all group"
          >
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-gray-100 flex items-center justify-center">
                <Icon size={16} strokeWidth={1.75} className="text-gray-600" />
              </div>
              <span className="text-[13.5px] font-medium text-gray-700">{label}</span>
            </div>
            <ArrowRight size={15} className="text-gray-400 group-hover:text-gray-600 group-hover:translate-x-0.5 transition-all" strokeWidth={2} />
          </Link>
        ))}
      </div>

      {/* Subscription status (if not on trial) */}
      {!trial?.isActive && dashboard.subscription && (
        <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
          <h2 className="text-[15px] font-bold text-gray-900 mb-3">Subscription</h2>
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <div>
              <p className="text-[14px] font-semibold text-gray-800 capitalize">{dashboard.subscription.plan} plan</p>
              <p className="text-[12.5px] text-gray-500">Expires {new Date(dashboard.subscription.expiresAt).toLocaleDateString("en-ZA", { year: "numeric", month: "short", day: "numeric" })}</p>
            </div>
            <span className={cn(
              "text-[12px] font-bold px-3 py-1 rounded-lg",
              dashboard.subscription.status === "ACTIVE"
                ? "bg-green-100 text-green-700"
                : "bg-red-100 text-red-600",
            )}>
              {dashboard.subscription.status}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}