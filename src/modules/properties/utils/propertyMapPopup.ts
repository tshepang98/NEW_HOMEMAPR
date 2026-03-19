import type { PropertySummary } from "../types/property.types";
import { propertyImageUrls } from "./normalizePropertyMedia";
import { getPropertyMapLocationLabel } from "./propertyMapPosition";

export type PropertyMapPopupHandlers = {
  onViewDetails: () => void;
};

export type PropertyMapPopupOptions = {
  /** Narrow viewport — smaller image, typography, full-width CTA (viewport under 1024px). */
  compact?: boolean;
};

function formatPriceFull(p: PropertySummary): string {
  const formatted = new Intl.NumberFormat("en-ZA", {
    style: "currency",
    currency: "ZAR",
    maximumFractionDigits: 0,
  }).format(Number(p.price));
  return p.listingType === "TO_LET" ? `${formatted}/mo` : formatted;
}

function formatPropertyType(p: PropertySummary): string {
  const t = p.type ?? p.propertyType;
  if (!t) return "—";
  return t.replace(/_/g, " ").toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase());
}

/**
 * DOM content for `google.maps.InfoWindow` — mirrors Old-Frontend popup structure (simplified: no ads/fav).
 */
export function buildPropertyMapPopupElement(
  property: PropertySummary,
  handlers: PropertyMapPopupHandlers,
  options?: PropertyMapPopupOptions
): HTMLDivElement {
  const compact =
    options?.compact ??
    (typeof window !== "undefined" &&
      window.matchMedia("(max-width: 1023px)").matches);

  const wrap = document.createElement("div");
  if (compact) {
    wrap.style.cssText =
      "width:min(280px,calc(100vw - 28px));max-width:100%;box-sizing:border-box;font-family:ui-sans-serif,system-ui,-apple-system,sans-serif;position:relative;padding:0;";
  } else {
    wrap.style.cssText =
      "width:300px;max-width:min(300px,calc(100vw - 48px));box-sizing:border-box;font-family:ui-sans-serif,system-ui,-apple-system,sans-serif;position:relative;";
  }

  const photos = propertyImageUrls(property);
  const media = document.createElement("div");
  const mediaH = compact ? "108px" : "140px";
  const mediaRadius = compact ? "10px" : "12px";
  const mediaMb = compact ? "8px" : "10px";
  media.style.cssText = `position:relative;width:100%;height:${mediaH};border-radius:${mediaRadius};overflow:hidden;margin-bottom:${mediaMb};background:#f3f4f6;`;

  if (photos[0]) {
    const img = document.createElement("img");
    img.src = photos[0];
    img.alt = property.title || "Property";
    img.style.cssText = "width:100%;height:100%;object-fit:cover;display:block;";
    media.appendChild(img);
  } else {
    media.style.display = "flex";
    media.style.alignItems = "center";
    media.style.justifyContent = "center";
    media.style.fontSize = compact ? "36px" : "48px";
    media.textContent = "🏠";
  }

  const price = document.createElement("div");
  price.textContent = formatPriceFull(property);
  price.style.cssText = compact
    ? "font-weight:800;font-size:13px;color:#111827;line-height:1.25;"
    : "font-weight:800;font-size:15px;color:#111827;";

  const beds = property.bedrooms ?? "—";
  const baths = property.bathrooms ?? "—";
  const meta = document.createElement("div");
  meta.textContent = `${beds} bd • ${baths} ba • ${formatPropertyType(property)}`;
  meta.style.cssText = compact
    ? "margin-top:3px;font-size:11px;color:#4b5563;line-height:1.35;"
    : "margin-top:4px;font-size:12px;color:#4b5563;";

  const loc = document.createElement("div");
  loc.textContent = getPropertyMapLocationLabel(property);
  loc.style.cssText = compact
    ? "margin-top:4px;font-size:11px;color:#111827;line-height:1.35;max-height:2.8em;overflow:hidden;"
    : "margin-top:6px;font-size:12px;color:#111827;";

  const row = document.createElement("div");
  row.style.cssText = compact
    ? "display:flex;flex-direction:column;gap:8px;margin-top:10px;align-items:stretch;"
    : "display:flex;gap:10px;margin-top:12px;align-items:center;flex-wrap:wrap;";

  const badge = document.createElement("span");
  badge.textContent = property.listingType === "TO_LET" ? "To Let" : "For Sale";
  badge.style.cssText = compact
    ? "font-size:11px;font-weight:800;padding:5px 9px;border-radius:999px;border:1px solid #d1d5db;color:#111827;background:#fff;align-self:flex-start;"
    : "font-size:12px;font-weight:800;padding:6px 10px;border-radius:999px;border:1px solid #d1d5db;color:#111827;background:#fff;";

  const btn = document.createElement("button");
  btn.type = "button";
  btn.textContent = "View details";
  btn.setAttribute("data-view-details", "1");
  btn.style.cssText = compact
    ? "width:100%;box-sizing:border-box;font-size:12px;font-weight:800;padding:9px 10px;border-radius:10px;border:1px solid #111827;background:#ffffff;color:#111827;cursor:pointer;-webkit-tap-highlight-color:transparent;"
    : "margin-left:auto;font-size:12px;font-weight:800;padding:10px 12px;border-radius:10px;border:1px solid #111827;background:#ffffff;color:#111827;cursor:pointer;";
  // Google Maps / host page styles can force light text on buttons — lock readable label.
  btn.style.setProperty("color", "#111827", "important");
  btn.style.setProperty("-webkit-text-fill-color", "#111827", "important");
  btn.addEventListener("click", (ev) => {
    ev.preventDefault();
    ev.stopPropagation();
    handlers.onViewDetails();
  });

  row.appendChild(badge);
  row.appendChild(btn);

  wrap.appendChild(media);
  wrap.appendChild(price);
  wrap.appendChild(meta);
  wrap.appendChild(loc);
  wrap.appendChild(row);

  return wrap;
}
