import { useEffect, useState, useCallback } from "react";
import * as adminService from "../services/admin.service";
import type { AdminProperty, AdminPropertiesQuery } from "../types/admin.types";

export function useAdminProperties(initialQuery?: AdminPropertiesQuery) {
  const [properties, setProperties] = useState<AdminProperty[]>([]);
  const [meta,       setMeta]       = useState<{ total: number; page: number; limit: number; totalPages: number } | null>(null);
  const [loading,    setLoading]    = useState(true);
  const [error,      setError]      = useState<string | null>(null);
  const [query,      setQuery]      = useState<AdminPropertiesQuery>(initialQuery ?? { page: 1, limit: 20 });

  const fetch = useCallback(async () => {
    setLoading(true); setError(null);
    try {
      const { data } = await adminService.getAdminProperties(query);
      const d = data as unknown as Record<string, unknown>;
      if (d?.success === true) { setProperties(d.data as AdminProperty[]); setMeta(d.meta as typeof meta); }
    } catch { setError("Failed to load properties"); }
    finally  { setLoading(false); }
  }, [query]);

  useEffect(() => { fetch(); }, [fetch]);

  const activate   = async (id: string) => { await adminService.activateProperty(id);   fetch(); };
  const deactivate = async (id: string) => { await adminService.deactivateProperty(id); fetch(); };
  const restore    = async (id: string) => { await adminService.restoreProperty(id);    fetch(); };

  return { properties, meta, loading, error, query, setQuery, refetch: fetch, activate, deactivate, restore };
}