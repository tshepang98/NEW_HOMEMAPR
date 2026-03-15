import { useEffect, useState, useCallback } from "react";
import { getAdminPayments } from "../services/admin.service";
import type { AdminPayment, AdminPaymentsQuery } from "../types/admin.types";

export function useAdminPayments(initialQuery?: AdminPaymentsQuery) {
  const [payments, setPayments] = useState<AdminPayment[]>([]);
  const [meta,     setMeta]     = useState<{ total: number; page: number; limit: number; totalPages: number } | null>(null);
  const [loading,  setLoading]  = useState(true);
  const [error,    setError]    = useState<string | null>(null);
  const [query,    setQuery]    = useState<AdminPaymentsQuery>(initialQuery ?? { page: 1, limit: 20 });

  const fetch = useCallback(async () => {
    setLoading(true); setError(null);
    try {
      const { data } = await getAdminPayments(query);
      const d = data as unknown as Record<string, unknown>;
      if (d?.success === true) { setPayments(d.data as AdminPayment[]); setMeta(d.meta as typeof meta); }
    } catch { setError("Failed to load payments"); }
    finally  { setLoading(false); }
  }, [query]);

  useEffect(() => { fetch(); }, [fetch]);
  return { payments, meta, loading, error, query, setQuery, refetch: fetch };
}