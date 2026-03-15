import { useState, useEffect }  from "react";
import { useAuthStore }         from "@/shared/store/auth.store";
import { useMyListings }        from "@/modules/properties/hooks/useMyListings";
import * as leadService         from "@/modules/leads/services/lead.service";
import * as subscriptionService from "@/modules/subscriptions/services/subscription.service";
import type { Lead }            from "@/modules/leads/types/lead.types";

export function useDashboard() {
  const user       = useAuthStore((s) => s.user);
  const hasAgentId = !!user?.agentId;

  const { listings, loading: listingsLoading, total: totalListings } = useMyListings();

  const [recentLeads,  setRecentLeads]  = useState<Lead[]>([]);
  const [totalLeads,   setTotalLeads]   = useState(0);
  const [leadsLoading, setLeadsLoading] = useState(hasAgentId);

  const [canCreate,    setCanCreate]    = useState(false);
  const [remaining,    setRemaining]    = useState<number | null>(null);
  const [statsLoading, setStatsLoading] = useState(hasAgentId);

  useEffect(() => {
    if (!hasAgentId) return;

    let cancelled = false;

    // Fetch recent leads — API returns { success, data: [...], meta: {...} }
    leadService.getLeads(1, 5)
      .then(({ data }) => {
        if (cancelled) return;
        const d    = data as unknown as Record<string, unknown>;
        const items = Array.isArray(d.data) ? (d.data as Lead[]) : [];
        const meta  = d.meta as Record<string, unknown> | undefined;
        setRecentLeads(items);
        setTotalLeads((meta?.total as number | undefined) ?? items.length);
      })
      .catch(() => {})
      .finally(() => { if (!cancelled) setLeadsLoading(false); });

    // Fetch listing limit — API returns { success, data: { allowed, limit, current, remainingSlots } }
    subscriptionService.checkListingLimit()
      .then(({ data }) => {
        if (cancelled) return;
        const d       = data as unknown as Record<string, unknown>;
        const payload = d.data as Record<string, unknown> | undefined;
        const allowed   = (payload?.allowed         as boolean       | undefined) ?? true;
        const limit     = payload?.limit             as number        | undefined;
        const current   = payload?.currentCount      as number        | undefined
                       ?? payload?.current           as number        | undefined;
        const remaining = payload?.remainingSlots    as number        | undefined;
        setCanCreate(allowed);
        setRemaining(
          remaining != null ? remaining :
          limit != null && current != null ? limit - current : null
        );
      })
      .catch(() => {})
      .finally(() => { if (!cancelled) setStatsLoading(false); });

    return () => { cancelled = true; };
  }, [hasAgentId]);

  return {
    user,
    hasAgentId,
    stats: {
      totalListings,
      totalLeads,
      remaining,
      canCreate,
    },
    statsLoading,
    recentListings:  listings,
    listingsLoading,
    recentLeads,
    leadsLoading,
  };
}