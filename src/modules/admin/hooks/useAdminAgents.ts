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

  // Toggle verify/unverify — backend toggles and returns new state
  const verifyAgent = async (agentId: string, userId: string) => {
    setVerifying(agentId);
    try {
      const { data } = await adminService.verifyAgent(agentId);
      const d = data as unknown as Record<string, unknown>;
      const updated = d?.data as { verified: boolean } | undefined;

      if (updated != null) {
        // Update state from response — no refetch needed
        const newVerified = updated.verified;
        setAgents((prev) =>
          prev.map((a) =>
            a.id === agentId ? { ...a, verified: newVerified } : a
          )
        );
        // Sync user role
        await adminService.changeUserRole(userId, newVerified ? "AGENT" : "USER");
      } else {
        fetch();
      }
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