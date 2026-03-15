import { useEffect, useState, useCallback } from "react";
import * as adminService from "../services/admin.service";
import type { AdminAgent, AdminAgentsQuery } from "../types/admin.types";

export function useAdminAgents(initialQuery?: AdminAgentsQuery) {
  const [agents,  setAgents]  = useState<AdminAgent[]>([]);
  const [meta,    setMeta]    = useState<{ total: number; page: number; limit: number; totalPages: number } | null>(null);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState<string | null>(null);
  const [query,   setQuery]   = useState<AdminAgentsQuery>(initialQuery ?? { page: 1, limit: 20 });

  const fetch = useCallback(async () => {
    setLoading(true); setError(null);
    try {
      const { data } = await adminService.getAdminAgents(query);
      const d = data as unknown as Record<string, unknown>;
      if (d?.success === true) { setAgents(d.data as AdminAgent[]); setMeta(d.meta as typeof meta); }
    } catch { setError("Failed to load agents"); }
    finally  { setLoading(false); }
  }, [query]);

  useEffect(() => { fetch(); }, [fetch]);

  const deleteAgent = async (id: string) => { await adminService.deleteAgent(id); fetch(); };
  const verifyAgent = async (id: string) => { await adminService.verifyAgent(id); fetch(); };

  return { agents, meta, loading, error, query, setQuery, refetch: fetch, deleteAgent, verifyAgent };
}