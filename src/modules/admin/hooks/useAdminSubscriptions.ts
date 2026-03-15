import { useEffect, useState, useCallback } from "react";
import { getAdminSubscriptions } from "../services/admin.service";
import type { AdminSubscription, AdminSubscriptionsQuery } from "../types/admin.types";

export function useAdminSubscriptions(initialQuery?: AdminSubscriptionsQuery) {
  const [subscriptions, setSubscriptions] = useState<AdminSubscription[]>([]);
  const [meta,          setMeta]          = useState<{ total: number; page: number; limit: number; totalPages: number } | null>(null);
  const [loading,       setLoading]       = useState(true);
  const [error,         setError]         = useState<string | null>(null);
  const [query,         setQuery]         = useState<AdminSubscriptionsQuery>(initialQuery ?? { page: 1, limit: 20 });

  const fetch = useCallback(async () => {
    setLoading(true); setError(null);
    try {
      const { data } = await getAdminSubscriptions(query);
      const d = data as unknown as Record<string, unknown>;
      if (d?.success === true) { setSubscriptions(d.data as AdminSubscription[]); setMeta(d.meta as typeof meta); }
    } catch { setError("Failed to load subscriptions"); }
    finally  { setLoading(false); }
  }, [query]);

  useEffect(() => { fetch(); }, [fetch]);
  return { subscriptions, meta, loading, error, query, setQuery, refetch: fetch };
}