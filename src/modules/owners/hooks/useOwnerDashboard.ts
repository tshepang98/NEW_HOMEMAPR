// src/modules/owners/hooks/useOwnerDashboard.ts
// Rule: data fetching + business logic only. No JSX.

import { useState, useEffect } from "react";
import { apiClient }           from "@/shared/services/api.client";
import { API }                 from "@/config/api.config";

export interface OwnerProperty {
  id:          string;
  title:       string;
  price:       string | number;
  status:      string;
  isPaid:      boolean;
  listingPlan: string;
  viewCount:   number;
  expiresAt:   string | null;
  suburb:      { name: string; city: { name: string } } | null;
  media:       { url: string; type: string; order: number }[];
  _count:      { leads: number };
}

export function useOwnerDashboard() {
  const [properties, setProperties] = useState<OwnerProperty[]>([]);
  const [loading,    setLoading]    = useState(true);
  const [error,      setError]      = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    apiClient<unknown>(API.owners.properties(), { method: "GET", auth: true })
      .then(({ data }) => {
        const d = data as Record<string, unknown>;
        if (d?.success === true) {
          setProperties((d.data as OwnerProperty[]) ?? []);
        } else {
          setError((d?.message as string) ?? "Could not load listings.");
        }
      })
      .catch(() => setError("Could not load listings."))
      .finally(() => setLoading(false));
  }, []);

  return { properties, loading, error };
}