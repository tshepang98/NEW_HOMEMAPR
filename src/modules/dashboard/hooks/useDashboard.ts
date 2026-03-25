// src/modules/dashboard/hooks/useDashboard.ts
// Rule: data fetching only. No JSX.

import { useState, useEffect } from "react";
import { apiClient }           from "@/shared/services/api.client";
import { API }                 from "@/config/api.config";

export interface AgentDashboard {
  totalProperties:  number;
  activeProperties: number;
  totalLeads:       number;
  newLeads:         number;
  contactedLeads:   number;
  featuredListings: number;
  trial?: {
    isActive:  boolean;
    expiresAt: string;
    daysLeft:  number;
  } | null;
  subscription?: {
    plan:      string;
    status:    string;
    expiresAt: string;
  } | null;
}

export interface AgentProfile {
  id:                 string;
  userId:             string;
  firstName:          string;
  lastName:           string;
  phone?:             string;
  bio?:               string;
  avatarUrl?:         string | null;
  verified:           boolean;
  verificationStatus: string;
  isTrialActive:      boolean;
  agency?:            { id: string; name: string } | null;
}

export function useDashboard() {
  const [dashboard, setDashboard] = useState<AgentDashboard | null>(null);
  const [profile,   setProfile]   = useState<AgentProfile | null>(null);
  const [loading,   setLoading]   = useState(true);
  const [error,     setError]     = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    Promise.all([
      apiClient<unknown>(API.agents.me(),        { method: "GET", auth: true }),
      apiClient<unknown>(API.agents.dashboard(), { method: "GET", auth: true }),
    ]).then(([meRes, dashRes]) => {
      const me   = meRes.data   as Record<string, unknown>;
      const dash = dashRes.data as Record<string, unknown>;
      if (me?.success   === true) setProfile(me.data   as AgentProfile);
      if (dash?.success === true) setDashboard(dash.data as AgentDashboard);
    }).catch(() => {
      setError("Could not load dashboard. Please refresh.");
    }).finally(() => setLoading(false));
  }, []);

  return { dashboard, profile, loading, error };
}