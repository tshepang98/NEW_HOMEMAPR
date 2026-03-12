import Link                         from "next/link";
import { ListFilter, Users, CreditCard, TrendingUp, PlusSquare, ArrowRight, UserCheck } from "lucide-react";
import StatCard                     from "./StatCard";
import RecentListings               from "./RecentListings";
import RecentLeads                  from "./RecentLeads";
import type { PropertySummary }     from "@/modules/properties/types/property.types";
import type { Lead }                from "@/modules/leads/types/lead.types";
import type { DashboardStats }      from "../types/dashboard.types";
import type { AuthUser }            from "@/shared/store/auth.store";

interface DashboardViewProps {
  user:            AuthUser | null;
  hasAgentId:      boolean;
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
  stats,
  statsLoading,
  recentListings,
  listingsLoading,
  recentLeads,
  leadsLoading,
}: DashboardViewProps) {
  return (
    <div className="flex flex-col gap-6 max-w-5xl">

      {/* Greeting */}
      <div>
        <h1 className="text-lg font-semibold text-gray-900">
          Welcome back{user?.email ? `, ${user.email.split("@")[0]}` : ""}
        </h1>
        <p className="text-sm text-gray-400 mt-0.5">
          Here is what is happening with your listings.
        </p>
      </div>

      {/* Become agent banner */}
      {!hasAgentId && (
        <Link
          href="/become-agent"
          className="flex items-center gap-3 px-5 py-4 bg-gray-900 text-white rounded-xl hover:bg-gray-800 transition-colors"
        >
          <UserCheck size={16} strokeWidth={1.75} className="flex-shrink-0" />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium">Become an agent</p>
            <p className="text-xs text-gray-400">Set up your profile to start listing properties</p>
          </div>
          <ArrowRight size={14} strokeWidth={2} className="flex-shrink-0" />
        </Link>
      )}

      {/* Agent content */}
      {hasAgentId && (
        <>
          {/* Stat cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard
              icon={ListFilter}
              label="My listings"
              value={listingsLoading ? "—" : stats.totalListings}
              href="/my-listings"
            />
            <StatCard
              icon={Users}
              label="Total leads"
              value={leadsLoading ? "—" : stats.totalLeads}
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
          </div>

          {/* Quick action */}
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

          {/* Cards */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <RecentListings listings={recentListings} loading={listingsLoading} />
            <RecentLeads    leads={recentLeads}       loading={leadsLoading}    />
          </div>
        </>
      )}
    </div>
  );
}