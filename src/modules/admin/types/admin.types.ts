// src/modules/admin/types/admin.types.ts
import type { UserRole } from "@/modules/auth/types/auth.types";

export interface AdminDashboardStats {
  totalUsers:          number;
  totalAgents:         number;
  totalProperties:     number;
  activeProperties:    number;
  totalLeads:          number;
  activeSubscriptions: number;
  totalRevenue:        string;
}

export interface AdminUser {
  id:         string;
  email:      string;
  role:       UserRole;
  isVerified: boolean;
  agent?:     { id: string; verified: boolean } | null;
  isDeleted:  boolean;
  createdAt:  string;
}

export interface AdminUsersQuery {
  page?:       number;
  limit?:      number;
  role?:       UserRole;
  isVerified?: boolean;
}

export interface AdminAgent {
  id:         string;
  firstName:  string;
  lastName:   string;
  phone?:     string;
  bio?:       string;
  avatarUrl?: string;
  verified:   boolean;       // API returns "verified" not "isVerified"
  createdAt:  string;
  user:       { id: string; email: string; role: UserRole };
  _count?:    { properties: number };
}

export interface AdminAgentsQuery {
  page?:     number;
  limit?:    number;
  verified?: boolean;        // filter by verified status
}

export type PropertyStatus = "DRAFT" | "ACTIVE" | "SOLD" | "RENTED" | "EXPIRED";
export type PropertyType   = "HOUSE" | "APARTMENT" | "LAND" | "COMMERCIAL";

export interface AdminProperty {
  id:        string;
  title:     string;
  status:    PropertyStatus;
  type:      PropertyType;
  price:     string;
  viewCount?: number;
  isDeleted: boolean;
  createdAt: string;
  agent:  { id: string; firstName: string; lastName: string };
  suburb: { name: string; city: { name: string } };
}

export interface AdminPropertiesQuery {
  page?:      number;
  limit?:     number;
  status?:    PropertyStatus;
  type?:      PropertyType;
  isDeleted?: boolean;
}

export interface AdminPlan {
  id:            string;
  name:          string;
  price:         string;
  billingCycle:  "MONTHLY" | "YEARLY";
  listingLimit:  number | null;
  featuredLimit: number | null;
  isActive:      boolean;
  createdAt:     string;
}

export interface CreatePlanRequest {
  name:           string;
  price:          number;
  billingCycle:   "MONTHLY" | "YEARLY";
  listingLimit?:  number;
  featuredLimit?: number;
}

export interface UpdatePlanRequest {
  name?:          string;
  price?:         number;
  listingLimit?:  number;
  featuredLimit?: number;
  isActive?:      boolean;
}

export type SubscriptionStatus = "ACTIVE" | "CANCELLED" | "EXPIRED" | "PAST_DUE";

export interface AdminSubscription {
  id:        string;
  status:    SubscriptionStatus;
  startDate: string;
  endDate:   string;
  createdAt: string;
  agent: { id: string; firstName: string; lastName: string };
  plan:  { id: string; name: string };
}

export interface AdminSubscriptionsQuery {
  page?:  number;
  limit?: number;
}

export type PaymentStatus = "PENDING" | "PAID" | "FAILED" | "REFUNDED";

export interface AdminPayment {
  id:        string;
  amount:    string;
  status:    PaymentStatus;
  createdAt: string;
  agent: { id: string; firstName: string; lastName: string };
  plan:  { name: string };
}

export interface AdminPaymentsQuery {
  page?:  number;
  limit?: number;
}

export type LeadStatus = "NEW" | "CONTACTED" | "QUALIFIED" | "CLOSED";

export interface AdminLead {
  id:        string;
  name:      string;
  email:     string;
  phone:     string;
  message:   string;
  status:    LeadStatus;
  createdAt: string;
  property:  { id: string; title: string };
}

export interface AdminLeadsQuery {
  page?:   number;
  limit?:  number;
  status?: LeadStatus;
}

export interface AdminAuditLog {
  id:        string;
  action:    string;
  entity:    string;
  entityId:  string;
  createdAt: string;
  user?: { id: string; email: string };
}

export interface AdminAuditLogsQuery {
  page?:   number;
  limit?:  number;
  userId?: string;
  entity?: string;
}