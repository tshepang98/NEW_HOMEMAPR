// src/modules/admin/services/admin.service.ts

import { apiGet, apiPatch, apiDelete } from "@/shared/services/api.client";
import type {
  AdminDashboardStats,
  AdminUser, AdminUsersQuery,
  AdminAgent, AdminAgentsQuery,
  AdminProperty, AdminPropertiesQuery,
  AdminSubscription, AdminSubscriptionsQuery,
  AdminPayment, AdminPaymentsQuery,
  AdminLead, AdminLeadsQuery,
  AdminAuditLog, AdminAuditLogsQuery,
} from "../types/admin.types";
import type { UserRole } from "@/modules/auth/types/auth.types";

const BASE = "/admin";

export function getAdminStats() {
  return apiGet<AdminDashboardStats>(`${BASE}/dashboard`);
}

export function getAdminUsers(params?: AdminUsersQuery) {
  return apiGet<{ success: boolean; data: AdminUser[]; meta: Record<string, unknown> }>(
    `${BASE}/users`, params as Record<string, unknown>
  );
}

export function verifyUser(id: string) {
  return apiPatch<{ message: string }>(`${BASE}/users/${id}/verify`, {});
}

export function changeUserRole(id: string, role: UserRole) {
  return apiPatch<{ message: string }>(`${BASE}/users/${id}/role`, { role });
}

export function deleteUser(id: string) {
  return apiDelete<{ message: string }>(`${BASE}/users/${id}`);
}

export function getAdminAgents(params?: AdminAgentsQuery) {
  return apiGet<{ success: boolean; data: AdminAgent[]; meta: Record<string, unknown> }>(
    `${BASE}/agents`, params as Record<string, unknown>
  );
}

export function verifyAgent(id: string) {
  return apiPatch<{ message: string }>(`${BASE}/agents/${id}/verify`, {});
}

export function deleteAgent(id: string) {
  return apiDelete<{ message: string }>(`${BASE}/agents/${id}`);
}

export function getAdminProperties(params?: AdminPropertiesQuery) {
  return apiGet<{ success: boolean; data: AdminProperty[]; meta: Record<string, unknown> }>(
    `${BASE}/properties`, params as Record<string, unknown>
  );
}

export function activateProperty(id: string) {
  return apiPatch<{ message: string }>(`${BASE}/properties/${id}/activate`, {});
}

export function deactivateProperty(id: string) {
  return apiPatch<{ message: string }>(`${BASE}/properties/${id}/deactivate`, {});
}

export function restoreProperty(id: string) {
  return apiPatch<{ message: string }>(`${BASE}/properties/${id}/restore`, {});
}

export function getAdminLeads(params?: AdminLeadsQuery) {
  return apiGet<{ success: boolean; data: AdminLead[]; meta: Record<string, unknown> }>(
    `${BASE}/leads`, params as Record<string, unknown>
  );
}

export function getAdminSubscriptions(params?: AdminSubscriptionsQuery) {
  return apiGet<{ success: boolean; data: AdminSubscription[]; meta: Record<string, unknown> }>(
    `${BASE}/subscriptions`, params as Record<string, unknown>
  );
}

export function getAdminPayments(params?: AdminPaymentsQuery) {
  return apiGet<{ success: boolean; data: AdminPayment[]; meta: Record<string, unknown> }>(
    `${BASE}/payments`, params as Record<string, unknown>
  );
}

export function getAuditLogs(params?: AdminAuditLogsQuery) {
  return apiGet<{ success: boolean; data: AdminAuditLog[]; meta: Record<string, unknown> }>(
    `${BASE}/audit-logs`, params as Record<string, unknown>
  );
}