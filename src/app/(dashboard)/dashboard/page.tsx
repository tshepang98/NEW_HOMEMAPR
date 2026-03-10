"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ListFilter, Users, CreditCard, TrendingUp,
  PlusSquare, ArrowRight, Loader2,
} from "lucide-react";
import { useAuthStore } from "@/shared/store/auth.store";
import { useMyListings } from "@/modules/properties/hooks/useMyListings";
import * as leadService  from "@/modules/leads/services/lead.service";
import * as subscriptionService from "@/modules/subscriptions/services/subscription.service";
import Card, { CardHeader, CardTitle } from "@/shared/components/ui/Card";
import Badge from "@/shared/components/ui/Badge";
import type { Lead } from "@/modules/leads/types/lead.types";

function StatCard({
  icon: Icon, label, value, sub, href,
}: {
  icon:   React.ElementType;
  label:  string;
  value:  string | number;
  sub?:   string;
  href?:  string;
}) {
  const content = (
    <div className="flex items-start justify-between">
      <div>
        <p className="text-xs text-gray-400 mb-1">{label}</p>
        <p className="text-2xl font-bold text-gray-900">{value}</p>
        {sub && <p className="text-xs text-gray-400 mt-0.5">{sub}</p>}
      </div>
      <div className="w-9 h-9 rounded-xl bg-gray-100 flex items-center justify-center flex-shrink-0">
        <Icon size={16} className="text-gray-500" strokeWidth={1.75} />
      </div>
    </div>
  );

  if (href) {
    return (
      <Card hover>
        <Link href={href} className="block">{content}</Link>
      </Card>
    );
  }
  return <Card>{content}</Card>;
}

const STATUS_BADGE: Record<string, React.ReactElement> = {
  NEW:        <Badge variant="info"    dot>New</Badge>,
  CONTACTED:  <Badge variant="warning" dot>Contacted</Badge>,
  QUALIFIED:  <Badge variant="success" dot>Qualified</Badge>,
  CLOSED:     <Badge variant="default" dot>Closed</Badge>,
};

export default function DashboardPage() {
  const user = useAuthStore((s) => s.user);

  const { listings, loading: listingsLoading, total: totalListings } = useMyListings();

  const [leads,     setLeads]     = useState<Lead[]>([]);
  const [totalLeads, setTotalLeads] = useState(0);
  const [leadsLoading, setLeadsLoading] = useState(true);

  const [canCreate,   setCanCreate]   = useState<boolean | null>(null);
  const [remaining,   setRemaining]   = useState<number | null>(null);
  const [limitLoading, setLimitLoading] = useState(true);

  useEffect(() => {
    leadService.getLeads(1, 5).then(({ data }) => {
      if (data.success) {
        setLeads(data.data.leads);
        setTotalLeads(data.data.total);
      }
      setLeadsLoading(false);
    });

    subscriptionService.checkListingLimit().then(({ data }) => {
      if (data.success) {
        setCanCreate(data.data.canCreate);
        setRemaining(data.data.remainingSlots);
      }
      setLimitLoading(false);
    });
  }, []);

  return (
    <div className="flex flex-col gap-6 max-w-5xl">

      {/* Greeting */}
      <div>
        <h1 className="text-lg font-semibold text-gray-900">
          Welcome back{user?.email ? `, ${user.email.split("@")[0]}` : ""}
        </h1>
        <p className="text-sm text-gray-400 mt-0.5">Here is what is happening with your listings.</p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          icon={ListFilter}
          label="My listings"
          value={listingsLoading ? "—" : totalListings}
          href="/my-listings"
        />
        <StatCard
          icon={Users}
          label="Total leads"
          value={leadsLoading ? "—" : totalLeads}
          href="/leads"
        />
        <StatCard
          icon={TrendingUp}
          label="Slots remaining"
          value={limitLoading ? "—" : (remaining ?? "—")}
          sub={canCreate === false ? "Upgrade to add more" : undefined}
        />
        <StatCard
          icon={CreditCard}
          label="Subscription"
          value="Active"
          href="/subscription"
        />
      </div>

      {/* Quick action */}
      {canCreate && (
        <Link
          href="/new-listing"
          className="flex items-center gap-3 px-5 py-4 bg-gray-900 text-white rounded-xl hover:bg-gray-800 transition-colors w-full sm:w-auto self-start"
        >
          <PlusSquare size={16} strokeWidth={1.75} />
          <span className="text-sm font-medium">Add new listing</span>
          <ArrowRight size={14} strokeWidth={2} className="ml-auto sm:ml-2" />
        </Link>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* Recent listings */}
        <Card padding="none">
          <CardHeader className="px-5 pt-5">
            <CardTitle>Recent listings</CardTitle>
            <Link href="/my-listings" className="text-xs text-gray-400 hover:text-gray-700 flex items-center gap-1">
              View all <ArrowRight size={11} />
            </Link>
          </CardHeader>

          {listingsLoading ? (
            <div className="flex items-center justify-center py-10">
              <Loader2 size={18} className="animate-spin text-gray-300" />
            </div>
          ) : listings.length === 0 ? (
            <div className="px-5 pb-5 text-sm text-gray-400">No listings yet.</div>
          ) : (
            <div className="divide-y divide-gray-100">
              {listings.slice(0, 5).map((l) => (
                <Link
                  key={l.id}
                  href={`/properties/${l.id}`}
                  className="flex items-center gap-3 px-5 py-3 hover:bg-gray-50 transition-colors"
                >
                  <div className="w-10 h-10 rounded-lg bg-gray-100 flex-shrink-0 overflow-hidden">
                    {l.primaryImage && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={l.primaryImage} alt="" className="w-full h-full object-cover" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">{l.title}</p>
                    <p className="text-xs text-gray-400 truncate">{l.location.suburb}, {l.location.city}</p>
                  </div>
                  <Badge variant={l.status === "ACTIVE" ? "success" : "default"} dot>
                    {l.status.charAt(0) + l.status.slice(1).toLowerCase()}
                  </Badge>
                </Link>
              ))}
            </div>
          )}
        </Card>

        {/* Recent leads */}
        <Card padding="none">
          <CardHeader className="px-5 pt-5">
            <CardTitle>Recent leads</CardTitle>
            <Link href="/leads" className="text-xs text-gray-400 hover:text-gray-700 flex items-center gap-1">
              View all <ArrowRight size={11} />
            </Link>
          </CardHeader>

          {leadsLoading ? (
            <div className="flex items-center justify-center py-10">
              <Loader2 size={18} className="animate-spin text-gray-300" />
            </div>
          ) : leads.length === 0 ? (
            <div className="px-5 pb-5 text-sm text-gray-400">No leads yet.</div>
          ) : (
            <div className="divide-y divide-gray-100">
              {leads.map((lead) => (
                <div key={lead.id} className="flex items-start gap-3 px-5 py-3">
                  <div className="w-7 h-7 rounded-full bg-gray-200 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <span className="text-[11px] font-semibold text-gray-500">
                      {lead.name.slice(0, 2).toUpperCase()}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900">{lead.name}</p>
                    <p className="text-xs text-gray-400 truncate">{lead.property?.title ?? "Unknown property"}</p>
                  </div>
                  {STATUS_BADGE[lead.status] ?? <Badge variant="default">{lead.status}</Badge>}
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}