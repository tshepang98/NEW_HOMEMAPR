import type { PropertySummary } from "../types/property.types";

export type LatLngLiteral = { lat: number; lng: number };

/**
 * Prefer top-level API fields; fall back to nested `location` (legacy) and common aliases.
 */
export function getPropertyLatLng(p: PropertySummary): LatLngLiteral | null {
  const anyP = p as PropertySummary & {
    lat?: unknown;
    lng?: unknown;
    lon?: unknown;
    long?: unknown;
    location?: {
      latitude?: unknown;
      longitude?: unknown;
      lat?: unknown;
      lng?: unknown;
      lon?: unknown;
      long?: unknown;
    };
  };

  const latRaw =
    p.latitude ??
    anyP.lat ??
    p.location?.latitude ??
    anyP.location?.lat ??
    (Array.isArray((anyP.location as { coordinates?: unknown[] } | undefined)?.coordinates)
      ? (anyP.location as { coordinates?: unknown[] }).coordinates?.[1]
      : undefined);
  const lngRaw =
    p.longitude ??
    anyP.lng ??
    anyP.lon ??
    anyP.long ??
    p.location?.longitude ??
    anyP.location?.lng ??
    anyP.location?.lon ??
    anyP.location?.long ??
    (Array.isArray((anyP.location as { coordinates?: unknown[] } | undefined)?.coordinates)
      ? (anyP.location as { coordinates?: unknown[] }).coordinates?.[0]
      : undefined);
  if (latRaw == null || lngRaw == null) return null;
  const lat = Number(latRaw);
  const lng = Number(lngRaw);
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
  return { lat, lng };
}

/**
 * When DB `latitude` / `longitude` are null (common before geocoding), approximate from
 * suburb → city → province (same idea as Old-Frontend `approximateCoords`).
 */
export function approximateCoordsFromProperty(p: PropertySummary): LatLngLiteral | null {
  const city =
    (p.suburb?.city?.name ?? p.location?.city ?? "").toLowerCase();
  const province =
    (p.suburb?.city?.province?.name ?? p.location?.province ?? "").toLowerCase();

  if (!city && !province) return null;

  if (
    city.includes("johannesburg") ||
    city.includes("joburg") ||
    city.includes("sandton")
  ) {
    return { lat: -26.2041, lng: 28.0473 };
  }
  if (city.includes("pretoria") || city.includes("tshwane")) {
    return { lat: -25.7479, lng: 28.2293 };
  }
  if (city.includes("cape town") || city.includes("capetown")) {
    return { lat: -33.9249, lng: 18.4241 };
  }
  if (city.includes("durban") || city.includes("ethekwini")) {
    return { lat: -29.8587, lng: 31.0218 };
  }
  if (city.includes("gqeberha") || city.includes("port elizabeth")) {
    return { lat: -33.9608, lng: 25.6022 };
  }
  if (city.includes("ekurhuleni") || city.includes("benoni") || city.includes("kempton")) {
    return { lat: -26.17, lng: 28.25 };
  }
  if (city.includes("stellenbosch")) return { lat: -33.9326, lng: 18.8664 };
  if (city.includes("george")) return { lat: -33.9648, lng: 22.4617 };
  if (city.includes("pietermaritzburg")) return { lat: -29.6006, lng: 30.3794 };

  if (province.includes("western cape")) return { lat: -33.9249, lng: 18.4241 };
  if (province.includes("kwazulu")) return { lat: -29.8587, lng: 31.0218 };
  if (province.includes("eastern cape")) return { lat: -33.9608, lng: 25.6022 };
  if (province.includes("gauteng")) return { lat: -26.2041, lng: 28.0473 };

  return { lat: -26.2041, lng: 28.0473 };
}

/** Spread multiple listings that share the same approximate centre (deterministic per id). */
function stableOffsetForId(id: string): LatLngLiteral {
  let h = 2166136261;
  for (let i = 0; i < id.length; i++) {
    h ^= id.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  const u = (h >>> 0) / 0xffffffff;
  const h2 = Math.imul(h, 31) >>> 0;
  const v = h2 / 0xffffffff;
  const dLat = (u - 0.5) * 0.08;
  const dLng = (v - 0.5) * 0.08;
  return { lat: dLat, lng: dLng };
}

/**
 * Position for map markers: exact coords when present; otherwise approximate + small jitter.
 * If suburb/city are missing from the payload (e.g. cached list), still place a pill near
 * default Gauteng centre so the map matches Old-Frontend behaviour (always visible markers).
 */
export function getPropertyMapPosition(p: PropertySummary): LatLngLiteral | null {
  const exact = getPropertyLatLng(p);
  if (exact) return exact;

  const approx =
    approximateCoordsFromProperty(p) ?? ({ lat: -26.2041, lng: 28.0473 } satisfies LatLngLiteral);

  const off = stableOffsetForId(p.id);
  return { lat: approx.lat + off.lat, lng: approx.lng + off.lng };
}

export function formatMapCoordinate(n: number): string {
  return Number.isFinite(n) ? n.toFixed(6) : "—";
}

export function getPropertyMapLocationLabel(p: PropertySummary): string {
  if (p.suburb) {
    return [p.suburb.name, p.suburb.city?.name, p.suburb.city?.province?.name]
      .filter(Boolean)
      .join(", ");
  }
  return [p.location?.suburb, p.location?.city, p.location?.province]
    .filter(Boolean)
    .join(", ") || "—";
}

function trimZeros(s: string) {
  return s.replace(/(\.\d*?[1-9])0+$/g, "$1").replace(/\.0+$/g, "");
}

/** Compact label on map pills (similar to Old-Frontend). */
export function formatPriceForMapPill(n: number): string {
  if (!Number.isFinite(n) || n <= 0) return "—";
  if (n >= 1_000_000) {
    const v = n / 1_000_000;
    return `${trimZeros(v.toFixed(2))}M`;
  }
  if (n >= 1_000) {
    const v = n / 1_000;
    return `${trimZeros(v.toFixed(1))}K`;
  }
  return String(Math.round(n));
}
