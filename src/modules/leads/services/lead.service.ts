import { apiClient } from "@/shared/services/api.client";
import { API } from "@/config/api.config";
import type {
  LeadsResponse,
  UpdateLeadStatusRequest,
  ApiError,
} from "../types/lead.types";

type LeadsResult  = { data: LeadsResponse | ApiError };
type MutateResult = { data: { success: boolean } | ApiError };

export async function getLeads(page = 1, limit = 20): Promise<LeadsResult> {
  return apiClient<LeadsResponse | ApiError>(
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