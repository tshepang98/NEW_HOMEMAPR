import { useState, useEffect, useCallback } from "react";
import { usePropertyStore } from "@/shared/store/property.store";
import { useDebounce } from "@/shared/hooks/useDebounce";
import * as propertyService from "../services/property.service";
import type { PropertySummary } from "../types/property.types";
import { normalizeProperty } from "../utils/normalizePropertyMedia";

const MAP_FETCH_LIMIT = 50; // backend max page size

export function useMapProperties() {
  const [properties, setProperties] = useState<PropertySummary[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const store = usePropertyStore();
  const debouncedSearch = useDebounce(store.filters.search, 400);

  const fetch = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const baseParams = { ...store.toQueryParams(), page: 1, limit: MAP_FETCH_LIMIT };
      const all: PropertySummary[] = [];

      const first = debouncedSearch
        ? await propertyService.searchProperties({ ...baseParams, search: debouncedSearch })
        : await propertyService.getProperties(baseParams);

      const firstData = first.data as unknown as Record<string, unknown>;
      if (firstData?.success !== true) {
        setError((firstData?.message as string | undefined) ?? "Failed to load map properties.");
        return;
      }

      const firstItems = Array.isArray(firstData.data) ? (firstData.data as PropertySummary[]) : [];
      all.push(...firstItems);

      const meta = firstData.meta as Record<string, unknown> | undefined;
      const totalPages = Math.max(1, Number(meta?.totalPages ?? 1));

      // Pull remaining pages so map markers are not constrained by list pagination.
      for (let page = 2; page <= totalPages; page++) {
        const res = debouncedSearch
          ? await propertyService.searchProperties({ ...baseParams, page, search: debouncedSearch })
          : await propertyService.getProperties({ ...baseParams, page });
        const d = res.data as unknown as Record<string, unknown>;
        if (d?.success !== true) continue;
        const items = Array.isArray(d.data) ? (d.data as PropertySummary[]) : [];
        all.push(...items);
      }

      const dedup = new Map<string, PropertySummary>();
      for (const item of all) {
        dedup.set(item.id, normalizeProperty(item));
      }
      setProperties(Array.from(dedup.values()));
    } catch {
      setError("Could not load map properties.");
    } finally {
      setLoading(false);
    }
  }, [store, debouncedSearch]);

  useEffect(() => {
    fetch();
  }, [fetch]);

  return {
    properties,
    loading,
    error,
    refetch: fetch,
  };
}
