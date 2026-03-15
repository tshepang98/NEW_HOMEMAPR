// src/modules/admin/hooks/useAdminPlans.ts
// Plans are managed via GET /plans (public list).
// Create/update plan endpoints are not in the API — removed.

import { useEffect, useState, useCallback } from "react";
import { apiGet } from "@/shared/services/api.client";
import type { AdminPlan } from "../types/admin.types";

export function useAdminPlans() {
  const [plans,   setPlans]   = useState<AdminPlan[]>([]);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState<string | null>(null);

  const fetch = useCallback(async () => {
    setLoading(true); setError(null);
    try {
      const { data } = await apiGet<unknown>("/plans");
      const d = data as Record<string, unknown>;
      if (d?.success === true) setPlans(d.data as AdminPlan[]);
    } catch {
      setError("Failed to load plans");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetch(); }, [fetch]);

  return { plans, loading, error, refetch: fetch };
}