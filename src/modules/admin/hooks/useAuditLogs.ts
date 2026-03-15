import { useEffect, useState, useCallback } from "react";
import { getAuditLogs } from "../services/admin.service";
import type { AdminAuditLog, AdminAuditLogsQuery } from "../types/admin.types";

export function useAuditLogs(initialQuery?: AdminAuditLogsQuery) {
  const [logs,    setLogs]    = useState<AdminAuditLog[]>([]);
  const [meta,    setMeta]    = useState<{ total: number; page: number; limit: number; totalPages: number } | null>(null);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState<string | null>(null);
  const [query,   setQuery]   = useState<AdminAuditLogsQuery>(initialQuery ?? { page: 1, limit: 20 });

  const fetch = useCallback(async () => {
    setLoading(true); setError(null);
    try {
      const { data } = await getAuditLogs(query);
      const d = data as unknown as Record<string, unknown>;
      if (d?.success === true) { setLogs(d.data as AdminAuditLog[]); setMeta(d.meta as typeof meta); }
    } catch { setError("Failed to load audit logs"); }
    finally  { setLoading(false); }
  }, [query]);

  useEffect(() => { fetch(); }, [fetch]);
  return { logs, meta, loading, error, query, setQuery, refetch: fetch };
}