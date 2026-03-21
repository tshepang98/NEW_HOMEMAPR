"use client";

import { useEffect, useRef, useState, useCallback, useMemo } from "react";
import { ChevronDown, Minus, Plus } from "lucide-react";
import { usePropertyStore } from "@/shared/store/property.store";
import { cn } from "@/shared/utils/cn";
import type { PropertySummary } from "../types/property.types";
import {
  getPropertyMapPosition,
  formatMapCoordinate,
  formatPriceForMapPill,
} from "../utils/propertyMapPosition";
import { buildPropertyMapPopupElement } from "../utils/propertyMapPopup";

interface PropertyMapProps {
  properties?: PropertySummary[] | undefined | null;
  onMarkerClick?: (id: string) => void;
  chrome?: boolean;
  className?: string;
}

const DEFAULT_CENTER = { lat: -26.2041, lng: 28.0473 };
const DEFAULT_ZOOM = 11;
const DEFAULT_MAP_TYPE = "hybrid" as google.maps.MapTypeId;

const PILL_STYLE_ID = "hm-map-price-pill-styles";
const PILL_RED = "#b91c1c";
const PILL_RED_ACTIVE = "#7f1d1d";

function injectPricePillStyles() {
  if (typeof document === "undefined") return;
  if (document.getElementById(PILL_STYLE_ID)) return;
  const style = document.createElement("style");
  style.id = PILL_STYLE_ID;
  style.textContent = `
    .hm-map-price-pill {
      position: absolute;
      z-index: 1000;
      background: ${PILL_RED};
      border: 1px solid rgba(255,255,255,0.95);
      box-shadow: 0 6px 16px rgba(0,0,0,0.18);
      border-radius: 999px;
      padding: 4px 9px;
      font-size: 11px;
      font-weight: 900;
      color: #ffffff;
      line-height: 1;
      transform: translate(-50%, calc(-50% - 4px));
      cursor: pointer;
      user-select: none;
      white-space: nowrap;
      transition: transform 120ms ease, box-shadow 120ms ease, background 120ms ease;
      pointer-events: auto;
      font-family: ui-sans-serif, system-ui, -apple-system, sans-serif;
    }
    .hm-map-price-pill:hover {
      transform: translate(-50%, calc(-50% - 7px));
      box-shadow: 0 10px 24px rgba(0,0,0,0.22);
    }
    .hm-map-price-pill--selected {
      background: ${PILL_RED_ACTIVE};
      border-color: rgba(255,255,255,0.98);
    }
    @media (max-width: 1023px) {
      .hm-map-price-pill {
        font-size: 10px;
        padding: 3px 8px;
      }
    }
  `;
  document.head.appendChild(style);
}

/** Smooth pan + slight zoom toward listing (Old-Frontend-style focus). */
function focusMapOnListing(map: google.maps.Map, position: google.maps.LatLngLiteral) {
  map.panTo(position);
  const z = map.getZoom() ?? DEFAULT_ZOOM;
  if (z < 13) map.setZoom(Math.min(15, 13));
}

function parsePropertyPrice(price: number | string): number {
  if (typeof price === "number") return price;
  const n = parseFloat(String(price).replace(/,/g, ""));
  return Number.isFinite(n) ? n : NaN;
}

function spreadDuplicates(
  items: Array<{ property: PropertySummary; pos: google.maps.LatLngLiteral }>
): Array<{ property: PropertySummary; pos: google.maps.LatLngLiteral }> {
  const groups = new Map<string, Array<{ property: PropertySummary; pos: google.maps.LatLngLiteral }>>();
  for (const item of items) {
    const key = `${item.pos.lat.toFixed(6)},${item.pos.lng.toFixed(6)}`;
    const arr = groups.get(key) ?? [];
    arr.push(item);
    groups.set(key, arr);
  }

  const out: Array<{ property: PropertySummary; pos: google.maps.LatLngLiteral }> = [];
  for (const arr of groups.values()) {
    if (arr.length === 1) {
      out.push(arr[0]);
      continue;
    }
    arr.forEach((item, idx) => {
      const angle = (idx / arr.length) * Math.PI * 2;
      // Small deterministic spread so overlapping pills remain usable
      // without visually drifting too far from the listing location.
      const r = 0.00006; // ~6-7m-ish in degrees
      out.push({
        property: item.property,
        pos: {
          lat: item.pos.lat + Math.sin(angle) * r,
          lng: item.pos.lng + Math.cos(angle) * r,
        },
      });
    });
  }
  return out;
}

/**
 * Single OverlayView implementation (avoid re-defining class per marker — breaks Maps internals).
 */
// Keep loose typing: Google Maps overlay class types are not stable across TS versions.
let PricePillOverlayCtor: any = null;

function ensurePricePillOverlayCtor() {
  if (PricePillOverlayCtor || typeof window === "undefined" || !window.google?.maps) return;
  const maps = window.google.maps;

  PricePillOverlayCtor = class PricePillOverlay extends maps.OverlayView {
    private el: HTMLDivElement | null = null;

    constructor(
      private readonly position: google.maps.LatLngLiteral,
      private readonly label: string,
      private readonly selected: boolean,
      private readonly onPillClick: (e: MouseEvent) => void
    ) {
      super();
    }

    onAdd() {
      this.el = document.createElement("div");
      this.el.className = `hm-map-price-pill${this.selected ? " hm-map-price-pill--selected" : ""}`;
      this.el.textContent = this.label;
      this.el.addEventListener("click", (ev) => {
        ev.stopPropagation();
        this.onPillClick(ev);
      });
      const panes = this.getPanes();
      panes?.overlayMouseTarget?.appendChild(this.el);
    }

    draw() {
      if (!this.el) return;
      const proj = this.getProjection();
      if (!proj) return;
      const pt = proj.fromLatLngToDivPixel(new maps.LatLng(this.position.lat, this.position.lng));
      if (pt) {
        this.el.style.left = `${pt.x}px`;
        this.el.style.top = `${pt.y}px`;
      }
    }

    onRemove() {
      if (this.el?.parentNode) this.el.parentNode.removeChild(this.el);
      this.el = null;
    }
  };
}

function createPricePillOverlay(
  map: google.maps.Map,
  position: google.maps.LatLngLiteral,
  label: string,
  selected: boolean,
  onPillClick: (e: MouseEvent) => void
): google.maps.OverlayView {
  ensurePricePillOverlayCtor();
  const Ctor = PricePillOverlayCtor;
  if (!Ctor) throw new Error("Google Maps not ready for overlays");
  const overlay = new Ctor(position, label, selected, onPillClick);
  overlay.setMap(map);
  return overlay;
}

export default function PropertyMap({
  properties,
  onMarkerClick,
  chrome = true,
  className,
}: PropertyMapProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstance = useRef<google.maps.Map | null>(null);
  const overlays = useRef<google.maps.OverlayView[]>([]);
  const infoWindowRef = useRef<google.maps.InfoWindow | null>(null);
  const onMarkerClickRef = useRef(onMarkerClick);
  const isDesktopMapRef = useRef(true);

  const [ready, setReady] = useState(false);
  const [mapTypeOpen, setMapTypeOpen] = useState(false);
  const [mapType, setMapType] = useState<google.maps.MapTypeId>(DEFAULT_MAP_TYPE);
  const [cursorLatLng, setCursorLatLng] = useState(DEFAULT_CENTER);
  const [activePropertyId, setActivePropertyId] = useState<string | null>(null);

  const isRoadmap = mapType === "roadmap";

  const setMapBounds = usePropertyStore((s) => s.setMapBounds);
  const setUseMapBounds = usePropertyStore((s) => s.setUseMapBounds);
  const useMapBounds = usePropertyStore((s) => s.useMapBounds);
  const flyTo = usePropertyStore((s) => s.flyTo);

  const safeProperties = Array.isArray(properties) ? properties : [];
  const markerItems = useMemo(
    () =>
      spreadDuplicates(
        safeProperties
          .map((property) => {
            const pos = getPropertyMapPosition(property);
            return pos ? { property, pos } : null;
          })
          .filter(Boolean) as Array<{ property: PropertySummary; pos: google.maps.LatLngLiteral }>
      ),
    [safeProperties]
  );

  useEffect(() => {
    onMarkerClickRef.current = onMarkerClick;
  }, [onMarkerClick]);

  useEffect(() => {
    injectPricePillStyles();
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(min-width: 1024px)");
    const sync = () => {
      isDesktopMapRef.current = mq.matches;
    };
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  const listingKey = useMemo(
    () => safeProperties.map((p) => p.id).slice().sort().join(","),
    [safeProperties]
  );
  const fitCandidates = useMemo(
    () =>
      safeProperties
        .map((p) => getPropertyMapPosition(p))
        .filter(Boolean) as google.maps.LatLngLiteral[],
    [listingKey]
  );

  // Load Google Maps script (marker library — matches Old-Frontend capability)
  useEffect(() => {
    const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
    if (!apiKey) return;

    if (window.google?.maps) {
      setReady(true);
      return;
    }

    const existing = Array.from(document.querySelectorAll<HTMLScriptElement>("script"))
      .find((s) => s.src.includes("maps.googleapis.com/maps/api/js"));
    if (existing) {
      existing.addEventListener("load", () => setReady(true), { once: true });
      // It might already be loaded.
      if (window.google?.maps) setReady(true);
      return;
    }

    const script = document.createElement("script");
    // Load both `marker` and `places` so header autocomplete can use Places.
    script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(apiKey)}&libraries=marker,places`;
    script.async = true;
    script.defer = true;
    script.dataset.gm = "true";
    script.addEventListener("load", () => setReady(true));
    document.head.appendChild(script);
  }, []);

  const openInfoForProperty = useCallback((p: PropertySummary) => {
    const map = mapInstance.current;
    const iw = infoWindowRef.current;
    if (!map || !iw) return;
    const pos = getPropertyMapPosition(p);
    if (!pos) return;

    const compact = !isDesktopMapRef.current;
    iw.setOptions({ maxWidth: compact ? 292 : 340 });
    const el = buildPropertyMapPopupElement(
      p,
      { onViewDetails: () => onMarkerClickRef.current?.(p.id) },
      { compact }
    );
    iw.setContent(el);
    iw.setPosition(pos);
    iw.open({ map });
  }, []);

  // Init map + InfoWindow + map click (close popup, update coords)
  useEffect(() => {
    if (!ready || !mapRef.current || mapInstance.current) return;

    const mapId = process.env.NEXT_PUBLIC_GOOGLE_MAP_ID?.trim();

    const map = new window.google.maps.Map(mapRef.current, {
      center: DEFAULT_CENTER,
      zoom: DEFAULT_ZOOM,
      mapTypeId: DEFAULT_MAP_TYPE,
      disableDefaultUI: true,
      zoomControl: false,
      mapTypeControl: false,
      ...(mapId ? { mapId } : {}),
    });
    mapInstance.current = map;
    infoWindowRef.current = new window.google.maps.InfoWindow({ disableAutoPan: false });

    const clickListener = map.addListener("click", (e: google.maps.MapMouseEvent) => {
      const ll = e.latLng;
      if (ll) {
        setCursorLatLng({ lat: ll.lat(), lng: ll.lng() });
      }
      infoWindowRef.current?.close();
      setActivePropertyId(null);
    });

    map.addListener("idle", () => {
      const m = mapInstance.current;
      if (!m) return;
      const center = m.getCenter();
      const bounds = m.getBounds();
      if (!center || !bounds) return;

      const ne = bounds.getNorthEast();
      const sw = bounds.getSouthWest();
      const radius = Math.round(
        (Math.max(Math.abs(ne.lat() - sw.lat()), Math.abs(ne.lng() - sw.lng())) / 2) * 111
      );

      setMapBounds({ lat: center.lat(), lng: center.lng(), radius });
    });

    return () => {
      window.google?.maps?.event?.removeListener(clickListener);
      overlays.current.forEach((o) => o.setMap(null));
      overlays.current = [];
      infoWindowRef.current?.close();
      infoWindowRef.current = null;
      mapInstance.current = null;
    };
  }, [ready, setMapBounds]);

  useEffect(() => {
    const map = mapInstance.current;
    if (!map) return;
    map.setMapTypeId(mapType);
  }, [mapType]);

  const zoomBy = useCallback((delta: number) => {
    const map = mapInstance.current;
    if (!map) return;
    const z = map.getZoom?.() ?? DEFAULT_ZOOM;
    const next = Math.max(2, Math.min(20, z + delta));
    map.setZoom?.(next);
  }, []);

  // Fit bounds when result set changes
  useEffect(() => {
    if (!mapInstance.current || !ready || fitCandidates.length === 0) return;
    if (fitCandidates.length > 200) return;

    const bounds = new window.google.maps.LatLngBounds();
    for (const pos of fitCandidates) {
      bounds.extend(pos);
    }
    mapInstance.current.fitBounds(bounds, 60);
  }, [listingKey, ready, fitCandidates]);

  // Fly when user selects a place from autocomplete.
  useEffect(() => {
    const map = mapInstance.current;
    if (!map || !ready || !flyTo) return;
    map.panTo(flyTo);
    const z = map.getZoom?.() ?? DEFAULT_ZOOM;
    if (z < 13) map.setZoom(13);
  }, [flyTo, ready]);

  // Price pills — DB coords or approximate from suburb/city (Backend often has null lat/lng)
  useEffect(() => {
    if (!mapInstance.current || !ready) return;

    overlays.current.forEach((o) => o.setMap(null));
    overlays.current = [];

    const map = mapInstance.current;
    for (const { property: p, pos } of markerItems) {
      const selected = p.id === activePropertyId;
      const priceNum = parsePropertyPrice(p.price);
      const label = formatPriceForMapPill(priceNum);

      try {
        const overlay = createPricePillOverlay(map, pos, label, selected, () => {
          setCursorLatLng(pos);
          setActivePropertyId(p.id);
          focusMapOnListing(map, pos);
          openInfoForProperty(p);
        });
        overlays.current.push(overlay);
      } catch {
        /* maps API not fully ready */
      }
    }
  }, [markerItems, ready, activePropertyId, openInfoForProperty]);

  if (!process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY) {
    return (
      <div className="w-full h-full bg-gray-800 rounded-xl flex items-center justify-center">
        <p className="text-sm text-gray-400">Add NEXT_PUBLIC_GOOGLE_MAPS_API_KEY to .env.local</p>
      </div>
    );
  }

  return (
    <div
      className={[
        "relative w-full h-full overflow-hidden",
        chrome === false ? "" : "rounded-xl border border-gray-700",
        className ?? "",
      ].join(" ")}
    >
      <div ref={mapRef} className="w-full h-full" />

      <div
        className={cn(
          "absolute z-30 rounded-md bg-white/95 px-3 py-2 text-xs shadow border border-gray-200/80",
          "left-3 max-w-[min(220px,calc(100%-24px))]",
          "bottom-[calc(5.75rem+env(safe-area-inset-bottom,0px))] md:bottom-8"
        )}
      >
        <div className="font-semibold text-gray-900">Coordinates</div>
        <div className="text-gray-700 tabular-nums">
          {formatMapCoordinate(cursorLatLng.lat)}, {formatMapCoordinate(cursorLatLng.lng)}
        </div>
      </div>

      <div className="absolute top-3 left-3 z-20">
        <div className="relative">
          <button
            type="button"
            onClick={() => setMapTypeOpen((v) => !v)}
            className={cn(
              "px-3 py-1.5 rounded-lg text-xs font-medium shadow-sm border transition-colors md:px-4 md:py-2 md:text-sm",
              isRoadmap
                ? "bg-gray-900 text-white border-gray-700 hover:bg-gray-800"
                : "bg-white text-gray-700 border-gray-200 hover:bg-gray-50",
              "inline-flex items-center gap-1.5 whitespace-nowrap"
            )}
            aria-haspopup="listbox"
            aria-expanded={mapTypeOpen}
          >
            <span className="text-xs font-medium leading-none">
              {mapType === "hybrid" ? "Hybrid" : mapType === "satellite" ? "Satellite" : "Map"}
            </span>
            <ChevronDown
              className={cn(
                "transition-transform flex-shrink-0 w-3.5 h-3.5 md:w-4 md:h-4",
                mapTypeOpen && "rotate-180",
                isRoadmap ? "text-white/80" : "text-gray-500"
              )}
            />
          </button>

          {mapTypeOpen && (
            <div
              className="absolute left-0 mt-2 w-44 rounded-xl border border-gray-200 bg-white shadow-lg overflow-hidden"
              role="listbox"
            >
              {(
                [
                  { id: "roadmap", label: "Map" },
                  { id: "hybrid", label: "Hybrid" },
                  { id: "satellite", label: "Satellite" },
                ] as const
              ).map((opt) => {
                const active = mapType === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      setMapType(opt.id as google.maps.MapTypeId);
                      setMapTypeOpen(false);
                    }}
                    className={cn(
                      "w-full text-left px-4 py-2.5 text-sm font-medium transition-colors",
                      active ? "bg-gray-900 text-white" : "text-gray-700 hover:bg-gray-50"
                    )}
                    role="option"
                    aria-selected={active}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <div
        className="absolute right-3 z-20"
        style={{
          bottom: "calc(env(safe-area-inset-bottom, 0px) + 92px)",
        }}
      >
        <div
          className={cn(
            "flex flex-col overflow-hidden rounded-lg border shadow-sm",
            isRoadmap ? "border-gray-700 bg-gray-900 text-white" : "border-gray-200 bg-white text-gray-700"
          )}
        >
          <button
            type="button"
            onClick={() => zoomBy(1)}
            className={cn(
              "h-9 w-9 inline-flex items-center justify-center",
              isRoadmap ? "hover:bg-white/10" : "hover:bg-gray-50"
            )}
            aria-label="Zoom in"
            title="Zoom in"
          >
            <Plus size={16} strokeWidth={2} />
          </button>
          <div className={cn("h-px", isRoadmap ? "bg-gray-700" : "bg-gray-200")} />
          <button
            type="button"
            onClick={() => zoomBy(-1)}
            className={cn(
              "h-9 w-9 inline-flex items-center justify-center",
              isRoadmap ? "hover:bg-white/10" : "hover:bg-gray-50"
            )}
            aria-label="Zoom out"
            title="Zoom out"
          >
            <Minus size={16} strokeWidth={2} />
          </button>
        </div>
      </div>

      <div className="absolute top-3 right-3 z-10">
        <button
          type="button"
          onClick={() => setUseMapBounds(!useMapBounds)}
          className={cn(
            "px-3 py-1.5 rounded-lg text-xs font-medium shadow-sm border transition-colors md:px-4 md:py-2 md:text-sm",
            useMapBounds
              ? "bg-gray-900 text-white border-gray-700"
              : isRoadmap
                ? "bg-gray-900 text-white border-gray-700 hover:bg-gray-800"
                : "bg-white text-gray-700 border-gray-200 hover:bg-gray-50"
          )}
        >
          {useMapBounds ? "✓ Searching this area" : "Search this area"}
        </button>
      </div>

      {!ready && (
        <div className="absolute inset-0 bg-gray-900 flex items-center justify-center">
          <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin" />
        </div>
      )}
    </div>
  );
}
