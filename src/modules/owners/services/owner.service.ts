// src/modules/owners/services/owner.service.ts
// Rule: ONLY API calls. No state, no business logic.

import { API }       from "@/config/api.config";
import { apiClient } from "@/shared/services/api.client";

export interface OwnerPlan {
  name:           string;
  price:          number;
  durationMonths: number;
  description:    string;
}

export interface OwnerProfile {
  id:                  string;
  userId:              string;
  verified?:           boolean;
  verificationStatus?: string;
}

export interface OwnerProperty {
  id:           string;
  title:        string;
  description:  string;
  price:        string | number;
  status:       string;
  type:         string;
  isPaid?:      boolean;
  listingPlan?: string;
  createdAt?:   string;
  viewCount?:   number;
  expiresAt?:   string | null;
  suburb?:      { name: string; city: { name: string } } | null;
  media?:       { url: string; type: string; order: number }[];
  _count?:      { leads: number };
}

// Step 1 — check if owner profile exists (returns 404 if not)
export async function getMyOwnerProfile() {
  return apiClient<{ success: boolean; data: OwnerProfile }>(
    API.owners.me(), { method: "GET", auth: true }
  );
}

// Step 2 — register as owner (no body needed)
export async function registerOwner() {
  return apiClient<{ success: boolean; message?: string; data?: OwnerProfile }>(
    API.owners.register(), { method: "POST", auth: true }
  );
}

// Step 3 — get listing plans (public)
export async function getOwnerPlans() {
  return apiClient<{ success: boolean; data: OwnerPlan[] }>(
    API.owners.plans(), { method: "GET", auth: false }
  );
}

// Step 4 — create listing (returns DRAFT)
export async function createOwnerProperty(body: Record<string, unknown>) {
  return apiClient<{ success: boolean; message?: string; data?: OwnerProperty }>(
    API.owners.properties(),
    { method: "POST", body: JSON.stringify(body), auth: true }
  );
}

// Step 6 — pay for listing → get PayFast URL
export async function payOwnerProperty(id: string) {
  return apiClient<{ success: boolean; message?: string; data?: { payfast_url?: string; amount?: number; plan?: string } }>(
    API.owners.pay(id), { method: "POST", auth: true }
  );
}

// Dashboard — owner's listings
export async function getMyOwnerProperties(page = 1, limit = 20) {
  return apiClient<{ success: boolean; data: OwnerProperty[]; meta?: Record<string, unknown> }>(
    `${API.owners.properties()}?page=${page}&limit=${limit}`,
    { method: "GET", auth: true }
  );
}

export async function getOwnerPropertyById(id: string) {
  return apiClient<{ success: boolean; data: OwnerProperty }>(
    API.owners.propertyById(id), { method: "GET", auth: true }
  );
}

export async function updateOwnerProperty(id: string, body: Record<string, unknown>) {
  return apiClient<{ success: boolean; message?: string; data?: OwnerProperty }>(
    API.owners.propertyById(id),
    { method: "PATCH", body: JSON.stringify(body), auth: true }
  );
}

export async function deleteOwnerProperty(id: string) {
  return apiClient<{ success: boolean; message?: string }>(
    API.owners.propertyById(id), { method: "DELETE", auth: true }
  );
}

// Leads on owner listing
export async function getOwnerPropertyLeads(id: string, page = 1, limit = 20) {
  return apiClient<{ success: boolean; data: unknown[]; meta?: Record<string, unknown> }>(
    `${API.owners.leads(id)}?page=${page}&limit=${limit}`,
    { method: "GET", auth: true }
  );
}