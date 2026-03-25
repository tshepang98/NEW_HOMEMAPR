// src/modules/properties/hooks/useProperties.ts
// Rule: data fetching + business state only. No JSX.

import { useState, useEffect, useCallback, useRef } from "react";
import { usePropertyStore } from "@/shared/store/property.store";
import { useDebounce }      from "@/shared/hooks/useDebounce";
import { apiClient }        from "@/shared/services/api.client";
import { API }              from "@/config/api.config";
import type { PropertySummary, PropertyMeta } from "../types/property.types";

// Property type — use local definition if not in project's api.types yet
export interface Property {
  id:             string;
  title:          string;
  description?:   string;
  price:          string;
  type:           string;
  listingType?:   string;
  status:         string;
  tier:           string;
  viewCount:      number;
  bedrooms?:      number | null;
  bathrooms?:     number | null;
  parkingSpaces?: number | null;
  size?:          number | null;
  address?:       string;
  amenities?:     string[];
  suburb:         { id: string; name: string; city: { id: string; name: string } } | null;
  agent?:         { id: string; firstName: string; lastName: string; phone?: string; avatarUrl: string | null; verified: boolean } | null;
  media:          { url: string; type: string; order: number }[];
  featured?:      { startDate: string; endDate: string } | null;
  createdAt:      string;
}

function buildQS(params: Record<string, unknown>): string {
  const q = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== "") q.set(k, String(v));
  });
  const s = q.toString();
  return s ? `?${s}` : "";
}

export function useProperties() {
  const [properties, setProperties] = useState<PropertySummary[]>([]);
  const [meta,       setMeta]       = useState<PropertyMeta | null>(null);
  const [loading,    setLoading]    = useState(true);
  const [error,      setError]      = useState<string | null>(null);

  const store           = usePropertyStore();
  const debouncedSearch = useDebounce(store.filters.search, 380);

  const fetch = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = store.toQueryParams();
      if (debouncedSearch.trim()) {
        params.search = debouncedSearch.trim();
      } else {
        delete params.search;
      }
      const qs  = buildQS(params as Record<string, unknown>);
      const url = `${API.properties.list()}${qs}`;

      const { data } = await apiClient<unknown>(url, { method: "GET", auth: false });
      const d = data as Record<string, unknown>;

      if (d?.success === true) {
        setProperties((d.data as PropertySummary[]) ?? []);
        setMeta((d.meta as PropertyMeta) ?? null);
      } else {
        setError((d?.message as string) ?? "Failed to load properties.");
      }
    } catch {
      setError("Could not load properties. Please try again.");
    } finally {
      setLoading(false);
    }
  }, [store, debouncedSearch]);

  useEffect(() => { fetch(); }, [fetch]);

  return {
    properties,
    meta,
    loading,
    error,
    total:      meta?.total      ?? 0,
    totalPages: meta?.totalPages ?? 1,
    page:       store.page,
    setPage:    store.setPage,
    refetch:    fetch,
  };
}