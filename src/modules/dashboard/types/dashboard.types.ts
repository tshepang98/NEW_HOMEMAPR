// src/modules/dashboard/types/dashboard.types.ts

import type { PropertySummary } from "@/modules/properties/types/property.types";
import type { Lead }            from "@/modules/leads/types/lead.types";

export interface DashboardStats {
  totalListings:  number;
  activeListings: number;
  totalLeads:     number;
  newLeads:       number;
  remaining:      number | null;
  canCreate:      boolean;
}

export interface DashboardData {
  stats:           DashboardStats;
  recentListings:  PropertySummary[];
  recentLeads:     Lead[];
  statsLoading:    boolean;
  listingsLoading: boolean;
  leadsLoading:    boolean;
  agentLoading:    boolean;
}