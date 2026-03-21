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

export async function uploadAgentAvatar(file: File): Promise<AgentUpdateResult> {
  const { data: presignResponse } = await apiClient<unknown>(API.agents.avatarPresign, {
    method: "POST",
    body: JSON.stringify({
      fileName: file.name,
      fileType: file.type,
      fileSize: file.size,
    }),
    auth: true,
  });

  // Backend returns: { success: boolean; data: { uploadUrl; key; fileUrl } }
  const d = presignResponse as unknown as {
    success?: boolean;
    message?: string;
    data?: { uploadUrl?: string; fileUrl?: string; key?: string };
  };

  if (d?.success !== true || !d.data?.uploadUrl || !d.data?.fileUrl) {
    throw new Error(d?.message ?? "Failed to generate upload URL");
  }

  const presign = d.data;
  const uploadUrl = presign.uploadUrl;
  if (!uploadUrl) {
    // Extra guard for TS + runtime safety (we already validated above).
    throw new Error(d?.message ?? "Missing uploadUrl from presign response");
  }

  await fetch(uploadUrl, {
    method: "PUT",
    headers: { "Content-Type": file.type },
    body: file,
  }).then((res) => {
    if (!res.ok) throw new Error(`S3 upload failed: ${res.status}`);
  });

  return apiClient<{
    success: boolean;
    message?: string;
    data: AgentProfile;
  }>(API.agents.avatarSave, {
    method: "POST",
    body: JSON.stringify({ avatarUrl: presign.fileUrl }),
    auth: true,
  }) as unknown as AgentUpdateResult;
}