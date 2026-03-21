import { useState, useEffect, useCallback } from "react";
import { usePropertyStore } from "@/shared/store/property.store";
import { useDebounce }      from "@/shared/hooks/useDebounce";
import * as propertyService from "../services/property.service";
import type { PropertySummary } from "../types/property.types";
import { normalizeProperty } from "../utils/normalizePropertyMedia";
import { getPropertyMapPosition } from "../utils/propertyMapPosition";

const PAGE_SIZE = 12;
const MAP_FETCH_LIMIT = 50;

function haversineKm(a: { lat: number; lng: number }, b: { lat: number; lng: number }): number {
  const R = 6371;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const lat1 = (a.lat * Math.PI) / 180;
  const lat2 = (b.lat * Math.PI) / 180;

  const s =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  return 2 * R * Math.atan2(Math.sqrt(s), Math.sqrt(1 - s));
}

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
      const q = debouncedSearch.trim();

      // If map-bounds filtering is enabled, fetch all pages (up to backend limits),
      // filter client-side by current map viewport, and paginate in-memory.
      if (store.useMapBounds && !store.mapBounds) {
        // Map bounds not ready yet (e.g. right after fly-to). Avoid showing stale results.
        setProperties([]);
        setTotal(0);
        setTotalPages(1);
        return;
      }

      if (store.useMapBounds && store.mapBounds) {
        const baseParams = { ...store.toQueryParams(), page: 1, limit: MAP_FETCH_LIMIT };
        const all: PropertySummary[] = [];

        const first = q
          ? await propertyService.searchProperties({ ...baseParams, search: q })
          : await propertyService.getProperties(baseParams);

        const firstData = first.data as unknown as Record<string, unknown>;
        if (firstData?.success !== true) {
          setError((firstData?.message as string | undefined) ?? "Failed to load properties.");
          return;
        }

        const firstItems = Array.isArray(firstData.data) ? (firstData.data as PropertySummary[]) : [];
        all.push(...firstItems);

        const meta = firstData.meta as Record<string, unknown> | undefined;
        const totalPages = Math.max(1, Number(meta?.totalPages ?? 1));

        for (let page = 2; page <= totalPages; page++) {
          const res = q
            ? await propertyService.searchProperties({ ...baseParams, page, search: q })
            : await propertyService.getProperties({ ...baseParams, page });
          const d = res.data as unknown as Record<string, unknown>;
          if (d?.success !== true) continue;
          const items = Array.isArray(d.data) ? (d.data as PropertySummary[]) : [];
          all.push(...items);
        }

        const dedup = new Map<string, PropertySummary>();
        for (const item of all) dedup.set(item.id, normalizeProperty(item));

        const center = { lat: store.mapBounds.lat, lng: store.mapBounds.lng };
        const radiusKm = store.mapBounds.radius;

        const filtered = Array.from(dedup.values()).filter((p) => {
          const pos = getPropertyMapPosition(p);
          if (!pos) return false;
          return haversineKm(center, pos) <= radiusKm;
        });

        const start = (store.page - 1) * PAGE_SIZE;
        const pageSlice = filtered.slice(start, start + PAGE_SIZE);

        setProperties(pageSlice);
        setTotal(filtered.length);
        setTotalPages(Math.max(1, Math.ceil(filtered.length / PAGE_SIZE)));
        return;
      }

      // Default: backend paginated results.
      const params = store.toQueryParams();
      const { data } = q
        ? await propertyService.searchProperties({ ...params, search: q })
        : await propertyService.getProperties(params);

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
