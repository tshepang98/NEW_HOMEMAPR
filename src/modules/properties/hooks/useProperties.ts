import { useState, useEffect, useCallback } from "react";
import { usePropertyStore } from "@/shared/store/property.store";
import { useDebounce }      from "@/shared/hooks/useDebounce";
import * as propertyService from "../services/property.service";
import type { PropertySummary } from "../types/property.types";

export function useProperties() {
  const [properties, setProperties] = useState<PropertySummary[]>([]);
  const [loading,    setLoading]    = useState(false);
  const [error,      setError]      = useState<string | null>(null);
  const [total,      setTotal]      = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  const store        = usePropertyStore();
  const debouncedSearch = useDebounce(store.filters.search, 400);

  const fetch = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = store.toQueryParams();

      // Use search endpoint when there is a search term
      const { data } = debouncedSearch
        ? await propertyService.searchProperties({ ...params, search: debouncedSearch })
        : await propertyService.getProperties(params);

      if (data.success) {
        setProperties(data.data.properties);
        setTotal(data.data.total);
        setTotalPages(data.data.totalPages);
      } else {
        setError("message" in data ? data.message : "Failed to load properties.");
      }
    } catch {
      setError("Could not load properties. Please try again.");
    } finally {
      setLoading(false);
    }
  }, [store, debouncedSearch]);

  // Re-fetch whenever filters or page change
  useEffect(() => { fetch(); }, [fetch]);

  return {
    properties,
    loading,
    error,
    total,
    totalPages,
    page:      store.page,
    setPage:   store.setPage,
    refetch:   fetch,
  };
}