// src/modules/admin/hooks/useAdminAgents.ts

import { useEffect, useState, useCallback } from "react";
import * as adminService from "../services/admin.service";
import type { AdminAgent, AdminAgentsQuery } from "../types/admin.types";

export function useAdminAgents(initialQuery?: AdminAgentsQuery) {
  const [agents,  setAgents]  = useState<AdminAgent[]>([]);
  const [meta,    setMeta]    = useState<{
    total: number; page: number; limit: number; totalPages: number;
  } | null>(null);
  const [loading,  setLoading]  = useState(true);
  const [error,    setError]    = useState<string | null>(null);
  const [query,    setQuery]    = useState<AdminAgentsQuery>(
    initialQuery ?? { page: 1, limit: 20 }
  );
  const [verifying, setVerifying] = useState<string | null>(null);

  const fetch = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const { data } = await adminService.getAdminAgents(query);
      const d = data as unknown as Record<string, unknown>;
      if (d?.success === true) {
        setAgents(d.data as AdminAgent[]);
        setMeta(d.meta as typeof meta);
      }
    } catch {
      setError("Failed to load agents");
    } finally {
      setLoading(false);
    }
  }, [query]);

  useEffect(() => { fetch(); }, [fetch]);

  const deleteAgent = async (id: string) => {
    await adminService.deleteAgent(id);
    fetch();
  };

  // Toggle verify/unverify — backend handles the toggle
  const verifyAgent = async (agentId: string, userId: string) => {
    setVerifying(agentId);
    try {
      // Verify/unverify the agent profile (backend toggles)
      await adminService.verifyAgent(agentId);
      // Find current agent to know current role
      const agent = agents.find((a) => a.id === agentId);
      if (agent) {
        // If we just verified → upgrade role to AGENT
        // If we just unverified → downgrade role to USER
        const newRole = agent.verified ? "USER" : "AGENT";
        await adminService.changeUserRole(userId, newRole);
      }
      fetch();
    } catch {
      setError("Failed to update agent verification");
    } finally {
      setVerifying(null);
    }
  };

  return {
    agents,
    meta,
    loading,
    error,
    query,
    setQuery,
    refetch:    fetch,
    deleteAgent,
    verifyAgent,
    verifying,
  };
}