// src/modules/dashboard/components/DashboardView.tsx

import Link                         from "next/link";
import { ListFilter, Users, CreditCard, TrendingUp, PlusSquare, ArrowRight, Bell, Eye } from "lucide-react";
import StatCard                     from "./StatCard";
import RecentListings               from "./RecentListings";
import RecentLeads                  from "./RecentLeads";
import type { PropertySummary }     from "@/modules/properties/types/property.types";
import type { Lead }                from "@/modules/leads/types/lead.types";
import type { AuthUser }            from "@/shared/store/auth.store";

interface DashboardStats {
  totalListings:  number;
  activeListings: number;
  totalLeads:     number;
  newLeads:       number;
  remaining:      number | null;
  canCreate:      boolean;
}

interface DashboardViewProps {
  user:            AuthUser | null;
  hasAgentId:      boolean;
  agentLoading:    boolean;
  stats:           DashboardStats;
  statsLoading:    boolean;
  recentListings:  PropertySummary[];
  listingsLoading: boolean;
  recentLeads:     Lead[];
  leadsLoading:    boolean;
}

export default function DashboardView({
  user,
  hasAgentId,
  agentLoading,
  stats,
  statsLoading,
  recentListings,
  listingsLoading,
  recentLeads,
  leadsLoading,
}: DashboardViewProps) {

  // Still resolving agent profile — show nothing yet
  if (agentLoading) {
    return (
      <div className="flex items-center justify-center py-24">
        <div className="w-6 h-6 border-2 border-gray-900 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const totalViews = (recentListings ?? []).reduce((sum, p) => sum + (p.viewCount ?? 0), 0);

  return (
    <div className="flex flex-col gap-6 max-w-5xl">

      {/* Greeting */}
      <div>
        <h1 className="text-lg font-semibold text-gray-900">
          Welcome back{user?.firstName
            ? `, ${user.firstName}`
            : user?.email
            ? `, ${user.email.split("@")[0]}`
            : ""}
        </h1>
        <p className="text-sm text-gray-400 mt-0.5">
          Here is what is happening with your listings.
        </p>
      </div>

      {/* New leads alert */}
      {hasAgentId && !statsLoading && stats.newLeads > 0 && (
        <Link
          href="/leads"
          className="flex items-center gap-3 px-5 py-4 bg-blue-50 border border-blue-100 text-blue-800 rounded-xl hover:bg-blue-100 transition-colors"
        >
          <Bell size={16} strokeWidth={1.75} className="flex-shrink-0" />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium">
              You have {stats.newLeads} new {stats.newLeads === 1 ? "lead" : "leads"}
            </p>
            <p className="text-xs text-blue-500">Tap to view and respond</p>
          </div>
          <ArrowRight size={14} strokeWidth={2} className="flex-shrink-0" />
        </Link>
      )}

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <StatCard
          icon={ListFilter}
          label="My listings"
          value={listingsLoading ? "—" : stats.totalListings}
          href="/my-listings"
        />
        <StatCard
          icon={Users}
          label="Total leads"
          value={statsLoading ? "—" : stats.totalLeads}
          href="/leads"
        />
        <StatCard
          icon={TrendingUp}
          label="Slots remaining"
          value={statsLoading ? "—" : (stats.remaining ?? "—")}
          sub={stats.canCreate === false ? "Upgrade to add more" : undefined}
        />
        <StatCard
          icon={CreditCard}
          label="Subscription"
          value="Active"
          href="/subscription"
        />
        <StatCard
          icon={Eye}
          label="Total views"
          value={statsLoading ? "—" : totalViews}
          href="/my-listings"
        />
      </div>

      {/* Quick action — add listing */}
      {stats.canCreate && (
        <Link
          href="/new-listing"
          className="flex items-center gap-3 px-5 py-4 bg-gray-900 text-white rounded-xl hover:bg-gray-800 transition-colors w-full sm:w-auto self-start"
        >
          <PlusSquare size={16} strokeWidth={1.75} />
          <span className="text-sm font-medium">Add new listing</span>
          <ArrowRight size={14} strokeWidth={2} className="ml-auto sm:ml-2" />
        </Link>
      )}

      {/* Upgrade prompt when limit reached */}
      {!stats.canCreate && (
        <Link
          href="/subscription"
          className="flex items-center gap-3 px-5 py-4 bg-amber-50 border border-amber-100 text-amber-800 rounded-xl hover:bg-amber-100 transition-colors self-start w-full sm:w-auto"
        >
          <CreditCard size={16} strokeWidth={1.75} className="flex-shrink-0" />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium">Listing limit reached</p>
            <p className="text-xs text-amber-600">Upgrade your plan to add more listings</p>
          </div>
          <ArrowRight size={14} strokeWidth={2} className="flex-shrink-0" />
        </Link>
      )}

      {/* Recent listings + leads */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <RecentListings listings={recentListings} loading={listingsLoading} />
        <RecentLeads    leads={recentLeads}       loading={leadsLoading}    />
      </div>

    </div>
  );
}