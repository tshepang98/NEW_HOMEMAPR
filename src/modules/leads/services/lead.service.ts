import { apiClient } from "@/shared/services/api.client";
import { API } from "@/config/api.config";
import type {
  LeadsResponse,
  UpdateLeadStatusRequest,
  ApiError,
} from "../types/lead.types";

type LeadsResult  = { data: LeadsResponse | ApiError };
type MutateResult = { data: { success: boolean } | ApiError };
type MyEnquiriesResult = { data: { success?: boolean; data?: unknown; message?: string } };

export async function getLeads(page = 1, limit = 20): Promise<LeadsResult> {
  return apiClient<LeadsResponse | ApiError>(
    `${API.leads.my}?page=${page}&limit=${limit}`,
    { method: "GET", auth: true }
  );
}

export async function getMyEnquiries(page = 1, limit = 50): Promise<MyEnquiriesResult> {
  return apiClient<{ success?: boolean; data?: unknown; message?: string }>(
    `${API.leads.my}?page=${page}&limit=${limit}`,
    { method: "GET", auth: true }
  );
}

export async function updateLeadStatus(
  id: string,
  body: UpdateLeadStatusRequest
): Promise<MutateResult> {
  return apiClient<{ success: boolean } | ApiError>(
    API.leads.updateStatus(id),
    { method: "PATCH", body: JSON.stringify(body), auth: true }
  );
}

export async function deleteLead(id: string): Promise<MutateResult> {
  return apiClient<{ success: boolean } | ApiError>(
    API.leads.delete(id),
    { method: "DELETE", auth: true }
  );
}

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
      auth: false, // public endpoint — guest or logged-in users can enquire
    }
  );
}