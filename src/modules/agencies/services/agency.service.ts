// src/modules/agencies/services/agency.service.ts
// Rule: ONLY API calls. No state, no business logic.

import { apiClient } from "@/shared/services/api.client";
import { API }       from "@/config/api.config";

export interface Agency {
  id:                  string;
  name:                string;
  phone?:              string;
  email?:              string;
  website?:            string;
  verified?:           boolean;
  verificationStatus?: string;
  createdAt?:          string;
}

export async function getAgencies(params?: {
  page?:     number;
  limit?:    number;
  verified?: boolean;
}) {
  const query = new URLSearchParams();
  if (params?.page)                        query.set("page",     String(params.page));
  if (params?.limit)                       query.set("limit",    String(params.limit));
  if (params?.verified !== undefined)      query.set("verified", String(params.verified));
  const qs  = query.toString();
  const url = qs ? `${API.agencies.list()}?${qs}` : API.agencies.list();
  return apiClient<{ success: boolean; data: Agency[]; meta?: Record<string, unknown> }>(
    url, { method: "GET", auth: false }
  );
}

export async function searchAgencies(q: string) {
  return apiClient<{ success: boolean; data: Agency[] }>(
    `${API.agencies.search()}?q=${encodeURIComponent(q)}`,
    { method: "GET", auth: false }
  );
}

export async function getAgencyById(id: string) {
  return apiClient<{ success: boolean; data: Agency }>(
    API.agencies.byId(id), { method: "GET", auth: false }
  );
}

export async function registerAgency(body: {
  name:           string;
  phone?:         string;
  email?:         string;
  website?:       string;
  cipcNumber?:    string;
  ffcNumber?:     string;
  ffcExpiryDate?: string;
}) {
  return apiClient<{ success: boolean; message?: string; data?: Agency }>(
    API.agencies.register(),
    { method: "POST", body: JSON.stringify(body), auth: true }
  );
}

export async function joinAgency(agencyId: string) {
  return apiClient<{ success: boolean; message?: string; data?: unknown }>(
    API.agencies.join(),
    { method: "POST", body: JSON.stringify({ agencyId }), auth: true }
  );
}

export async function updateAgency(id: string, body: Record<string, unknown>) {
  return apiClient<{ success: boolean; message?: string; data?: Agency }>(
    API.agencies.update(id),
    { method: "PATCH", body: JSON.stringify(body), auth: true }
  );
}