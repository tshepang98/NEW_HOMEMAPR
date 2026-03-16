// src/modules/agents/services/agent.service.ts

import { apiClient } from "@/shared/services/api.client";
import { API } from "@/config/api.config";

export interface AgentProfile {
  id:         string;
  userId:     string;
  firstName:  string;
  lastName:   string;
  phone?:     string;
  bio?:       string;
  avatarUrl?: string;
  verified:   boolean;
  agency?:    { id: string; name: string } | null;
  user?:      { id: string; email: string; role: string };
}

// From API doc: GET /agents/me/dashboard response shape
export interface AgentDashboard {
  totalProperties:  number;
  activeProperties: number;
  totalLeads:       number;
  newLeads:         number;
  contactedLeads:   number;
  featuredListings: number;
  subscription?: {
    plan:      string;
    status:    string;
    expiresAt: string;
  } | null;
}

type AgentMeResult     = { data: { success: boolean; data: AgentProfile } | { success: false; message: string } };
type AgentDashResult   = { data: { success: boolean; data: AgentDashboard } | { success: false; message: string } };
type AgentUpdateResult = { data: { success: boolean; data: AgentProfile; message?: string } | { success: false; message: string } };
type AgentCreateResult = { data: { success: boolean; data: AgentProfile; message?: string } | { success: false; message: string } };

export async function getAgentMe(): Promise<AgentMeResult> {
  return apiClient(API.agents.me, { method: "GET", auth: true });
}

export async function getAgentDashboard(): Promise<AgentDashResult> {
  return apiClient(API.agents.dashboard, { method: "GET", auth: true });
}

export async function updateAgent(
  id: string,
  body: Partial<{ firstName: string; lastName: string; phone: string; bio: string; avatarUrl: string }>
): Promise<AgentUpdateResult> {
  return apiClient(API.agents.update(id), {
    method: "PATCH",
    body:   JSON.stringify(body),
    auth:   true,
  });
}

// POST /agents — creates an agent profile (user must have role AGENT)
export async function createAgentProfile(body: {
  firstName: string;
  lastName:  string;
  phone?:    string;
  bio?:      string;
}): Promise<AgentCreateResult> {
  return apiClient(API.agents.create, {
    method: "POST",
    body:   JSON.stringify(body),
    auth:   true,
  });
}