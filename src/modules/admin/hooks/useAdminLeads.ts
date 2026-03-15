import { useEffect, useState, useCallback } from "react";
import { getAdminLeads } from "../services/admin.service";
import type { AdminLead, AdminLeadsQuery } from "../types/admin.types";

export function useAdminLeads(initialQuery?: AdminLeadsQuery) {
  const [leads,   setLeads]   = useState<AdminLead[]>([]);
  const [meta,    setMeta]    = useState<{ total: number; page: number; limit: number; totalPages: number } | null>(null);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState<string | null>(null);
  const [query,   setQuery]   = useState<AdminLeadsQuery>(initialQuery ?? { page: 1, limit: 20 });

  const fetch = useCallback(async () => {
    setLoading(true); setError(null);
    try {
      const { data } = await getAdminLeads(query);
      const d = data as unknown as Record<string, unknown>;
      if (d?.success === true) { setLeads(d.data as AdminLead[]); setMeta(d.meta as typeof meta); }
    } catch { setError("Failed to load leads"); }
    finally  { setLoading(false); }
  }, [query]);

  useEffect(() => { fetch(); }, [fetch]);
  return { leads, meta, loading, error, query, setQuery, refetch: fetch };
}