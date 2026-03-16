// src/modules/dashboard/hooks/useDashboard.ts

import { useState, useEffect } from "react";
import { useAuthStore }        from "@/shared/store/auth.store";
import { useMyListings }       from "@/modules/properties/hooks/useMyListings";
import * as agentService       from "@/modules/agents/services/agent.service";
import * as leadService        from "@/modules/leads/services/lead.service";
import type { Lead }           from "@/modules/leads/types/lead.types";

export function useDashboard() {
  const user       = useAuthStore((s) => s.user);
  const setAgentId = useAuthStore((s) => s.setAgentId);

  // ── Resolve agentId ───────────────────────────────────────────────────────
  // Login response includes agentId in the user object (confirmed in API doc).
  // If missing (admin set role but no Agent record), fall back to GET /agents/me.
  const [agentId,      setLocalAgentId] = useState<string | null>(user?.agentId ?? null);
  const [agentLoading, setAgentLoading] = useState(!user?.agentId && user?.role === "AGENT");

  useEffect(() => {
    if (user?.agentId) {
      setLocalAgentId(user.agentId);
      setAgentLoading(false);
      return;
    }
    if (user?.role !== "AGENT" && user?.role !== "ADMIN") {
      setAgentLoading(false);
      return;
    }
    agentService.getAgentMe()
      .then(({ data }) => {
        const d = data as Record<string, unknown>;
        if (d?.success === true) {
          const profile = d.data as { id: string };
          setLocalAgentId(profile.id);
          setAgentId(profile.id);
        }
      })
      .catch(() => {})
      .finally(() => setAgentLoading(false));
  }, [user?.agentId, user?.role, setAgentId]);

  const hasAgentId = !!agentId;

  // ── Agent dashboard stats ─────────────────────────────────────────────────
  // API doc: GET /agents/me/dashboard returns:
  // { totalProperties, activeProperties, totalLeads, newLeads,
  //   contactedLeads, featuredListings, subscription }
  const [dashStats,    setDashStats]    = useState<agentService.AgentDashboard | null>(null);
  const [statsLoading, setStatsLoading] = useState(false);

  useEffect(() => {
    if (!hasAgentId) return;
    setStatsLoading(true);
    agentService.getAgentDashboard()
      .then(({ data }) => {
        const d = data as Record<string, unknown>;
        if (d?.success === true) {
          setDashStats(d.data as agentService.AgentDashboard);
        }
      })
      .catch(() => {})
      .finally(() => setStatsLoading(false));
  }, [hasAgentId]);

  // ── Recent listings ───────────────────────────────────────────────────────
  const { listings, loading: listingsLoading } = useMyListings();

  // ── Recent leads ──────────────────────────────────────────────────────────
  const [recentLeads,  setRecentLeads]  = useState<Lead[]>([]);
  const [leadsLoading, setLeadsLoading] = useState(false);

  useEffect(() => {
    if (!hasAgentId) return;
    setLeadsLoading(true);
    leadService.getLeads(1, 5)
      .then(({ data }) => {
        const d     = data as unknown as Record<string, unknown>;
        const items = Array.isArray(d.data) ? (d.data as Lead[]) : [];
        setRecentLeads(items);
      })
      .catch(() => {})
      .finally(() => setLeadsLoading(false));
  }, [hasAgentId]);

  // ── Listing limit ─────────────────────────────────────────────────────────
  // API doc: GET /subscriptions/my/listing-limit returns:
  // { allowed: bool, limit: number, current: number, isFree: bool }
  const [canCreate, setCanCreate] = useState(true);
  const [remaining, setRemaining] = useState<number | null>(null);

  useEffect(() => {
    if (!hasAgentId) return;
    import("@/modules/subscriptions/services/subscription.service").then(({ checkListingLimit }) => {
      checkListingLimit()
        .then(({ data }) => {
          const d       = data as unknown as Record<string, unknown>;
          const payload = d?.data as Record<string, unknown> | undefined;
          if (payload) {
            const allowed = (payload.allowed as boolean | undefined) ?? true;
            const limit   = payload.limit   as number | undefined;
            const current = payload.current as number | undefined;
            setCanCreate(allowed);
            setRemaining(limit != null && current != null ? limit - current : null);
          }
        })
        .catch(() => {});
    });
  }, [hasAgentId]);

  return {
    user,
    agentId,
    hasAgentId,
    agentLoading,
    stats: {
      totalListings:  dashStats?.totalProperties  ?? listings.length,
      activeListings: dashStats?.activeProperties ?? 0,
      totalLeads:     dashStats?.totalLeads       ?? 0,
      newLeads:       dashStats?.newLeads         ?? 0,
      remaining,
      canCreate,
    },
    statsLoading: statsLoading || agentLoading,
    recentListings:  listings,
    listingsLoading,
    recentLeads,
    leadsLoading,
  };
}