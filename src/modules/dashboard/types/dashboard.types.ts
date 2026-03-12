import type { PropertySummary } from "@/modules/properties/types/property.types";
import type { Lead }            from "@/modules/leads/types/lead.types";

export interface DashboardStats {
  totalListings: number;
  totalLeads:    number;
  remaining:     number | null;
  canCreate:     boolean;
}

export interface DashboardData {
  stats:           DashboardStats;
  recentListings:  PropertySummary[];
  recentLeads:     Lead[];
  statsLoading:    boolean;
  listingsLoading: boolean;
  leadsLoading:    boolean;
}