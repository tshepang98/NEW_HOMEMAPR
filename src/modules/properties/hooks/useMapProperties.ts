// src/modules/properties/hooks/useMapProperties.ts
// ─────────────────────────────────────────────────────────────────────────────
// Fix: instead of depending on `store` (whole object, changes every render),
// depend only on the specific values that should trigger a re-fetch.
// This stops the infinite fetch loop when the map pans.
// ─────────────────────────────────────────────────────────────────────────────

import { useState, useEffect, useCallback, useRef } from "react";
import { usePropertyStore } from "@/shared/store/property.store";
import { useDebounce }      from "@/shared/hooks/useDebounce";
import * as propertyService from "../services/property.service";
import type { PropertySummary } from "../types/property.types";
import { normalizeProperty }    from "../utils/normalizePropertyMedia";
import { getPropertyMapPosition } from "../utils/propertyMapPosition";

const MAP_FETCH_LIMIT = 50;

function haversineKm(
  a: { lat: number; lng: number },
  b: { lat: number; lng: number }
): number {
  const R    = 6371;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const lat1 = (a.lat * Math.PI) / 180;
  const lat2 = (b.lat * Math.PI) / 180;
  const s    =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.atan2(Math.sqrt(s), Math.sqrt(1 - s));
}

export function useMapProperties() {
  const [properties, setProperties] = useState<PropertySummary[]>([]);
  const [loading,    setLoading]    = useState(false);
  const [error,      setError]      = useState<string | null>(null);

  // ── Subscribe to only the values that should trigger a re-fetch ──
  // NOT the whole store object — that changes on every render.
  const search      = usePropertyStore((s) => s.filters.search);
  const listingType = usePropertyStore((s) => s.filters.listingType);
  const propType    = usePropertyStore((s) => s.filters.propertyType);
  const minPrice    = usePropertyStore((s) => s.filters.minPrice);
  const maxPrice    = usePropertyStore((s) => s.filters.maxPrice);
  const bedrooms    = usePropertyStore((s) => s.filters.bedrooms);
  const useMapBounds = usePropertyStore((s) => s.useMapBounds);
  const mapBounds   = usePropertyStore((s) => s.mapBounds);
  const toQueryParams = usePropertyStore((s) => s.toQueryParams);

  const debouncedSearch = useDebounce(search, 500);
  const abortRef        = useRef<AbortController | null>(null);

  const fetch = useCallback(async () => {
    // Cancel any in-flight request
    abortRef.current?.abort();
    abortRef.current = new AbortController();

    // If "search this area" is active but we haven't got bounds yet —
    // wait for the idle event to provide them.
    if (useMapBounds && !mapBounds) {
      setProperties([]);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const baseParams = {
        ...toQueryParams(),
        page:  1,
        limit: MAP_FETCH_LIMIT,
        ...(debouncedSearch ? { search: debouncedSearch } : {}),
      };

      const all: PropertySummary[] = [];

      const first = await propertyService.getProperties(baseParams);
      const firstData = first.data as unknown as Record<string, unknown>;

      if (firstData?.success !== true) {
        setError((firstData?.message as string) ?? "Failed to load map properties.");
        return;
      }

      const firstItems = Array.isArray(firstData.data)
        ? (firstData.data as PropertySummary[])
        : [];
      all.push(...firstItems);

      const meta       = firstData.meta as Record<string, unknown> | undefined;
      const totalPages = Math.max(1, Number(meta?.totalPages ?? 1));

      // Fetch remaining pages for complete map coverage
      for (let page = 2; page <= Math.min(totalPages, 10); page++) {
        const res = await propertyService.getProperties({ ...baseParams, page });
        const d   = res.data as unknown as Record<string, unknown>;
        if (d?.success !== true) continue;
        const items = Array.isArray(d.data) ? (d.data as PropertySummary[]) : [];
        all.push(...items);
      }

      // Deduplicate
      const dedup = new Map<string, PropertySummary>();
      for (const item of all) dedup.set(item.id, normalizeProperty(item));
      const normalized = Array.from(dedup.values());

      // Client-side viewport filter when "Search this area" is active
      if (useMapBounds && mapBounds) {
        const center   = { lat: mapBounds.lat, lng: mapBounds.lng };
        const radiusKm = mapBounds.radius;
        setProperties(
          normalized.filter((p) => {
            const pos = getPropertyMapPosition(p);
            return pos ? haversineKm(center, pos) <= radiusKm : false;
          })
        );
      } else {
        setProperties(normalized);
      }
    } catch (e: unknown) {
      if ((e as Error)?.name !== "AbortError") {
        setError("Could not load map properties.");
      }
    } finally {
      setLoading(false);
    }
  }, [
    // ── Only re-fetch when these specific values change ──
    debouncedSearch,
    listingType,
    propType,
    minPrice,
    maxPrice,
    bedrooms,
    useMapBounds,
    // mapBounds intentionally omitted — panning updates mapBounds constantly.
    // Only re-fetch when user explicitly clicks "Search this area".
    toQueryParams,
  ]);

  useEffect(() => { fetch(); }, [fetch]);

  return { properties, loading, error, refetch: fetch };
}