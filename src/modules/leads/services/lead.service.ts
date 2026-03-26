// src/modules/leads/services/lead.service.ts
// ─────────────────────────────────────────────────────────────────────────────
// Rule: service layer only — API calls, no UI, no hooks.
//
// Endpoint mapping:
//   GET /agents/me/leads      → leads RECEIVED by agent on their listings
//   GET /leads/my             → leads SUBMITTED by any user (buyer/owner)
//   PATCH /leads/:id/status   → agent updates lead pipeline status
//   POST /leads               → buyer submits enquiry (no auth)
// ─────────────────────────────────────────────────────────────────────────────

import { apiClient } from "@/shared/services/api.client";
import { API }       from "@/config/api.config";
import type {
  LeadsResponse,
  UpdateLeadStatusRequest,
  ApiError,
} from "../types/lead.types";

type LeadsResult       = { data: LeadsResponse | ApiError };
type MutateResult      = { data: { success: boolean } | ApiError };
type MyEnquiriesResult = { data: { success?: boolean; data?: unknown; message?: string } };

// ─── Agent: leads received on their listings ──────────────────────────────
// Uses GET /agents/me/leads (AGENT only)

export async function getLeads(page = 1, limit = 20, status?: string): Promise<LeadsResult> {
  const params = new URLSearchParams({ page: String(page), limit: String(limit) });
  if (status) params.set("status", status);

  return apiClient<LeadsResponse | ApiError>(
    `${API.agents.myLeads()}?${params.toString()}`,
    { method: "GET", auth: true }
  );
}

// ─── Buyer: enquiries submitted by this user ──────────────────────────────
// Uses GET /leads/my (any role)

export async function getMyEnquiries(page = 1, limit = 50): Promise<MyEnquiriesResult> {
  return apiClient<{ success?: boolean; data?: unknown; message?: string }>(
    `${API.leads.my()}?page=${page}&limit=${limit}`,
    { method: "GET", auth: true }
  );
}

// ─── Update lead status (agent pipeline) ─────────────────────────────────

export async function updateLeadStatus(
  id:   string,
  body: UpdateLeadStatusRequest
): Promise<MutateResult> {
  return apiClient<{ success: boolean } | ApiError>(
    API.leads.updateStatus(id),
    { method: "PATCH", body: JSON.stringify(body), auth: true }
  );
}

// ─── Delete lead ──────────────────────────────────────────────────────────

export async function deleteLead(id: string): Promise<MutateResult> {
  return apiClient<{ success: boolean } | ApiError>(
    API.leads.delete(id),
    { method: "DELETE", auth: true }
  );
}

// ─── Submit enquiry (buyer, no auth required) ─────────────────────────────

export async function createLead(body: {
  propertyId: string;
  name:       string;
  email:      string;
  phone?:     string;
  message:    string;
  source?:    string;
}) {
  return apiClient<{ success: boolean; message: string } | ApiError>(
    API.leads.create(),
    {
      method: "POST",
      body:   JSON.stringify({
        propertyId: body.propertyId,
        name:       body.name,
        email:      body.email,
        phone:      body.phone ?? undefined,
        message:    body.message,
        source:     body.source ?? "WEBSITE",
      }),
      auth: false,
    }
  );
}