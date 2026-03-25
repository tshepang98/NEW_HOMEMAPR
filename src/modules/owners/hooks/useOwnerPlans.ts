"use client";

import { useCallback, useEffect, useState } from "react";
import * as ownerService from "@/modules/owners/services/owner.service";

export function useOwnerPlans() {
  const [plans, setPlans] = useState<ownerService.OwnerPlan[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchPlans = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const { data } = await ownerService.getOwnerPlans();
      if (data?.success === true && Array.isArray(data.data)) {
        setPlans(data.data);
      } else {
        setError("Could not load owner plans.");
      }
    } catch {
      setError("Could not load owner plans.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchPlans();
  }, [fetchPlans]);

  return { plans, loading, error, refetch: fetchPlans };
}

