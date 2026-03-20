import { useState, useEffect, useCallback } from "react";
import { usePropertyStore } from "@/shared/store/property.store";
import { useDebounce }      from "@/shared/hooks/useDebounce";
import * as propertyService from "../services/property.service";
import type { PropertySummary } from "../types/property.types";
import { normalizeProperty } from "../utils/normalizePropertyMedia";

export function useProperties() {
  const [properties, setProperties] = useState<PropertySummary[]>([]);
  const [loading,    setLoading]    = useState(false);
  const [error,      setError]      = useState<string | null>(null);
  const [total,      setTotal]      = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  const store           = usePropertyStore();
  const debouncedSearch = useDebounce(store.filters.search, 400);

  const fetch = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = store.toQueryParams();

      // Always use getProperties — handles all filters including search and type
      const { data } = await propertyService.getProperties({
        ...params,
        ...(debouncedSearch.trim() ? { search: debouncedSearch.trim() } : {}),
      });

      const d = data as unknown as Record<string, unknown>;
      if (d?.success === true) {
        const items = Array.isArray(d.data) ? (d.data as PropertySummary[]) : [];
        const meta  = d.meta as Record<string, unknown> | undefined;
        setProperties(items.map((item) => normalizeProperty(item)));
        setTotal((meta?.total      as number | undefined) ?? items.length);
        setTotalPages((meta?.totalPages as number | undefined) ?? 1);
      } else {
        setError((d?.message as string | undefined) ?? "Failed to load properties.");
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
    loading,
    error,
    total,
    totalPages,
    page:    store.page,
    setPage: store.setPage,
    refetch: fetch,
  };
}
