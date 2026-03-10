import { apiClient } from "@/shared/services/api.client";
import { API } from "@/config/api.config";
import type {
  LeadsResponse,
  UpdateLeadStatusRequest,
  ApiError,
} from "../types/lead.types";

export async function getLeads(page = 1, limit = 20) {
  return apiClient<LeadsResponse | ApiError>(
    `${API.leads.list}?page=${page}&limit=${limit}`,
    { method: "GET", auth: true }
  );
}

export async function updateLeadStatus(id: string, body: UpdateLeadStatusRequest) {
  return apiClient<{ success: boolean } | ApiError>(
    API.leads.updateStatus(id),
    { method: "PUT", body: JSON.stringify(body), auth: true }
  );
}