import type { PropertyMedia, PropertySummary } from "../types/property.types";

/**
 * Coerce API payloads (camelCase / snake_case / alternate keys) into a single `media[]`
 * the UI can render. Backend may expose `media`, `images`, string URLs, etc.
 */
function asRecord(v: unknown): Record<string, unknown> | null {
  return v && typeof v === "object" && !Array.isArray(v) ? (v as Record<string, unknown>) : null;
}

function pickUrl(o: Record<string, unknown>): string | null {
  const candidates = [o.url, o.fileUrl, o.imageUrl, o.src, o.path];
  for (const c of candidates) {
    if (typeof c === "string" && c.length > 0) return c;
  }
  return null;
}

function parseMediaItem(item: unknown, index: number): PropertyMedia | null {
  if (typeof item === "string" && item.trim()) {
    const url = item.trim();
    return {
      id:        `media-${index}-${url.slice(-24)}`,
      url,
      order:     index,
      isPrimary: index === 0,
    };
  }

  const o = asRecord(item);
  if (!o) return null;

  const url = pickUrl(o);
  if (!url) return null;

  const id =
    typeof o.id === "string" && o.id
      ? o.id
      : `media-${index}-${url.slice(-20)}`;

  const orderRaw = o.order ?? o.sortOrder ?? o.sort_order ?? o.position;
  const order =
    typeof orderRaw === "number" && Number.isFinite(orderRaw) ? orderRaw : index;

  const primaryRaw = o.isPrimary ?? o.is_primary ?? o.primary ?? o.isCover ?? o.is_cover;
  const isPrimary = primaryRaw === true || primaryRaw === 1 || primaryRaw === "true";

  return { id, url, order, isPrimary, type: typeof o.type === "string" ? o.type : undefined };
}

/** Collect raw media arrays from common API shapes */
function extractRawMediaList(p: Record<string, unknown>): unknown[] {
  const keys = [
    "media",
    "images",
    "photos",
    "propertyMedia",
    "property_media",
    "imageUrls",
    "image_urls",
  ] as const;

  for (const key of keys) {
    const v = p[key];
    if (Array.isArray(v) && v.length > 0) return v;
  }
  return [];
}

function sortMediaItems(items: PropertyMedia[]): PropertyMedia[] {
  const copy = [...items];
  copy.sort((a, b) => {
    const ao = a.order ?? 0;
    const bo = b.order ?? 0;
    if (ao !== bo) return ao - bo;
    return a.id.localeCompare(b.id);
  });
  const hasPrimary = copy.some((m) => m.isPrimary);
  if (!hasPrimary && copy.length > 0) {
    return copy.map((m, i) => ({ ...m, isPrimary: i === 0 }));
  }
  return copy;
}

/** Ordered by `order`, then primary image first (hero + thumbnails). */
export function orderedPropertyMedia(media: PropertyMedia[]): PropertyMedia[] {
  const sorted = sortMediaItems([...media]);
  const primIdx = sorted.findIndex((m) => m.isPrimary);
  if (primIdx <= 0) return sorted;
  const primary = sorted[primIdx]!;
  return [primary, ...sorted.slice(0, primIdx), ...sorted.slice(primIdx + 1)];
}

export function normalizePropertyMediaFromUnknown(raw: unknown): PropertyMedia[] {
  if (!Array.isArray(raw) || raw.length === 0) return [];
  const out: PropertyMedia[] = [];
  raw.forEach((item, i) => {
    const m = parseMediaItem(item, i);
    if (m) out.push(m);
  });
  return sortMediaItems(out);
}

/**
 * Merge normalized media with legacy `primaryImage` when API omits `media[]`.
 */
export function normalizeProperty<T extends PropertySummary>(property: T): T {
  const p = property as T & Record<string, unknown>;
  const rawFromRecord = extractRawMediaList(p);
  const fromMediaProp = Array.isArray(property.media) ? property.media : [];
  const source =
    rawFromRecord.length > 0 ? rawFromRecord : (fromMediaProp as unknown[]);

  let media = normalizePropertyMediaFromUnknown(source);

  if (media.length === 0) {
    const primary =
      (typeof p.primaryImage === "string" && p.primaryImage) ||
      (typeof p.primary_image === "string" && p.primary_image) ||
      (typeof p.coverImage === "string" && p.coverImage) ||
      (typeof p.cover_image === "string" && p.cover_image) ||
      "";

    if (primary) {
      media = [
        {
          id:        "primary",
          url:       primary,
          order:     0,
          isPrimary: true,
        },
      ];
    }
  }

  return { ...property, media };
}

export function propertyImageUrls(property: PropertySummary): string[] {
  const ordered = orderedPropertyMedia(property.media ?? []);
  const seen = new Set<string>();
  const out: string[] = [];
  for (const m of ordered) {
    if (!m.url || seen.has(m.url)) continue;
    seen.add(m.url);
    out.push(m.url);
  }
  return out;
}
