// src/shared/utils/format.ts
// Pure formatting functions. No imports, no side effects.

export function formatPrice(price: string | number): string {
  const n = Number(price);
  if (isNaN(n)) return "Price on request";
  return `R ${n.toLocaleString("en-ZA")}`;
}

export function formatPriceCompact(price: string | number): string {
  const n = Number(price);
  if (isNaN(n)) return "POA";
  if (n >= 1_000_000) return `R ${(n / 1_000_000).toFixed(n % 1_000_000 === 0 ? 0 : 1)}m`;
  if (n >= 1_000)     return `R ${(n / 1_000).toFixed(0)}k`;
  return `R ${n}`;
}

export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-ZA", {
    year: "numeric", month: "short", day: "numeric",
  });
}

export function formatRelative(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const days = Math.floor(diff / 86_400_000);
  if (days === 0) return "Today";
  if (days === 1) return "Yesterday";
  if (days < 7)  return `${days} days ago`;
  if (days < 30) return `${Math.floor(days / 7)} weeks ago`;
  return formatDate(iso);
}

export function formatPropertyType(type: string): string {
  const map: Record<string, string> = {
    HOUSE:        "House",
    APARTMENT:    "Apartment",
    TOWNHOUSE:    "Townhouse",
    VACANT_LAND:  "Vacant Land",
    FARM:         "Farm",
    COMMERCIAL:   "Commercial",
  };
  return map[type] ?? type;
}

export function formatListingType(type?: string): string {
  if (type === "FOR_SALE") return "For Sale";
  if (type === "TO_LET")   return "To Let";
  return "";
}

export function formatSize(m2?: number | null): string {
  if (!m2) return "";
  return `${m2.toLocaleString("en-ZA")} m²`;
}

export function pluralise(n: number, singular: string, plural?: string): string {
  return n === 1 ? `${n} ${singular}` : `${n} ${plural ?? singular + "s"}`;
}