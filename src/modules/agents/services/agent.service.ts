import { apiClient } from "@/shared/services/api.client";
import { API }       from "@/config/api.config";

export interface CreateAgentRequest {
  firstName: string;
  lastName:  string;
  phone:     string;
  bio:       string;
  agencyId?: string;
}

export interface UpdateAgentRequest {
  firstName?: string;
  lastName?:  string;
  phone?:     string;
  bio?:       string;
  agencyId?:  string;
  avatarUrl?: string;
}

export function getMyAgentProfile() {
  return apiClient(API.agents.me, { method: "GET", auth: true });
}

export function createAgentProfile(body: CreateAgentRequest) {
  return apiClient(API.agents.create, {
    method: "POST",
    body:   JSON.stringify(body),
    auth:   true,
  });
}

export function updateAgentProfile(id: string, body: UpdateAgentRequest) {
  return apiClient(API.agents.update(id), {
    method: "PATCH",
    body:   JSON.stringify(body),
    auth:   true,
  });
}

export function getAllAgents() {
  return apiClient(API.agents.list, { method: "GET", auth: false });
}

export function getAgentById(id: string) {
  return apiClient(API.agents.byId(id), { method: "GET", auth: false });
}