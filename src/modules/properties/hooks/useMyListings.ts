import { useState, useEffect, useCallback } from "react";
import * as propertyService from "../services/property.service";
import type { PropertySummary } from "../types/property.types";

export function useMyListings() {
  const [listings,   setListings]   = useState<PropertySummary[]>([]);
  const [loading,    setLoading]    = useState(false);
  const [error,      setError]      = useState<string | null>(null);
  const [total,      setTotal]      = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [page,       setPage]       = useState(1);

  const fetch = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const { data } = await propertyService.getMyListings({ page, limit: 10 });
      if (data.success) {
        setListings(data.data.properties);
        setTotal(data.data.total);
        setTotalPages(data.data.totalPages);
      } else {
        setError("message" in data ? data.message : "Failed to load your listings.");
      }
    } catch {
      setError("Could not load your listings. Please try again.");
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => { fetch(); }, [fetch]);

  return {
    listings,
    loading,
    error,
    total,
    totalPages,
    page,
    setPage,
    refetch: fetch,
  };
}