"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { usePropertyStore } from "@/shared/store/property.store";
import type { PropertySummary } from "../types/property.types";
import {
  getPropertyMapPosition,
  formatPriceForMapPill,
} from "../utils/propertyMapPosition";
import { buildPropertyMapPopupElement } from "../utils/propertyMapPopup";

const DEFAULT_CENTER = { lat: -26.2041, lng: 28.0473 };
const DEFAULT_ZOOM = 11;
const DEFAULT_MAP_TYPE = "hybrid" as google.maps.MapTypeId;

// ─── Price pill styles ────────────────────────────────────────────────────

const PILL_STYLE_ID = "hm-map-price-pill-styles";

function injectPricePillStyles() {
  if (typeof document === "undefined") return;
  if (document.getElementById(PILL_STYLE_ID)) return;

  const style = document.createElement("style");
  style.id = PILL_STYLE_ID;
  style.textContent = `
    .hm-map-price-pill {
      position: absolute;
      z-index: 1000;
      background: red;
      border: 2px solid rgba(255,255,255,0.95);
      box-shadow: 0 4px 12px rgba(0,0,0,0.20);
      border-radius: 999px;
      padding: 4px 10px;
      font-size: 11px;
      font-weight: 800;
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
      box-shadow: 0 8px 20px rgba(0,0,0,0.25);
      background: #153728;
    }
    .hm-map-price-pill--selected {
      background: #C9A96E !important;
      border-color: rgba(255,255,255,0.98) !important;
      box-shadow: 0 6px 20px rgba(201,169,110,0.45) !important;
      transform: translate(-50%, calc(-50% - 8px)) scale(1.08) !important;
      z-index: 1001 !important;
    }
  `;
  document.head.appendChild(style);
}

// ─── Spread duplicate positions ───────────────────────────────────────────

function spreadDuplicates(
  items: { property: PropertySummary; pos: google.maps.LatLngLiteral }[],
): { property: PropertySummary; pos: google.maps.LatLngLiteral }[] {
  const groups = new Map<string, typeof items>();
  for (const item of items) {
    const key = `${item.pos.lat.toFixed(5)},${item.pos.lng.toFixed(5)}`;
    const arr = groups.get(key) ?? [];
    arr.push(item);
    groups.set(key, arr);
  }

  const out: typeof items = [];
  for (const arr of groups.values()) {
    if (arr.length === 1) {
      out.push(arr[0]);
      continue;
    }

    arr.forEach((item, idx) => {
      const angle = (idx / arr.length) * Math.PI * 2;
      const r = 0.00006;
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

// ─── OverlayView factory ───────────────────────────────────────────────────

type PricePillOverlayInstance = google.maps.OverlayView & {
  setSelected: (v: boolean) => void;
};

type PricePillOverlayCtor = new (
  position: google.maps.LatLngLiteral,
  label: string,
  selected: boolean,
  onPillClick: (e: MouseEvent) => void,
) => PricePillOverlayInstance;

let PricePillOverlayCtor: PricePillOverlayCtor | null = null;

function ensurePricePillOverlayCtor() {
  if (PricePillOverlayCtor) return;
  if (typeof window === "undefined") return;
  if (!window.google?.maps) return;

  const maps = window.google.maps;

  const PricePillOverlay = class PricePillOverlay extends maps.OverlayView {
    el: HTMLDivElement | null = null;

    constructor(
      private readonly position: google.maps.LatLngLiteral,
      private readonly label: string,
      public selected: boolean,
      private readonly onPillClick: (e: MouseEvent) => void,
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
      this.getPanes()?.overlayMouseTarget?.appendChild(this.el);
    }

    draw() {
      if (!this.el) return;
      const proj = this.getProjection();
      if (!proj) return;

      const pt = proj.fromLatLngToDivPixel(
        new window.google.maps.LatLng(this.position.lat, this.position.lng),
      );

      if (pt) {
        this.el.style.left = `${pt.x}px`;
        this.el.style.top = `${pt.y}px`;
      }
    }

    setSelected(v: boolean) {
      this.selected = v;
      if (this.el) this.el.classList.toggle("hm-map-price-pill--selected", v);
    }

    onRemove() {
      if (this.el?.parentNode) this.el.parentNode.removeChild(this.el);
      this.el = null;
    }
  };

  PricePillOverlayCtor = PricePillOverlay as unknown as PricePillOverlayCtor;
}

function createPricePillOverlay(
  map: google.maps.Map,
  position: google.maps.LatLngLiteral,
  label: string,
  selected: boolean,
  onPillClick: (e: MouseEvent) => void,
): PricePillOverlayInstance {
  ensurePricePillOverlayCtor();
  if (!PricePillOverlayCtor) {
    throw new Error("Price pill overlay constructor not available");
  }

  const overlay = new PricePillOverlayCtor(position, label, selected, onPillClick);
  overlay.setMap(map);
  return overlay;
}

export function usePropertyMapController({
  properties,
  onMarkerClick,
}: {
  properties?: PropertySummary[] | null;
  onMarkerClick?: (id: string) => void;
}) {
  const hasGoogleApiKey = !!process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;

  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstance = useRef<google.maps.Map | null>(null);
  const overlays = useRef<google.maps.OverlayView[]>([]);
  const overlayById = useRef<Map<string, PricePillOverlayInstance>>(new Map());
  const infoWindowRef = useRef<google.maps.InfoWindow | null>(null);

  const onMarkerClickRef = useRef(onMarkerClick);
  const isDesktopMapRef = useRef(true);

  // Fit bounds — only once per "result set lifecycle" (we unlock on flyTo).
  const hasFitRef = useRef(false);
  const activeIdRef = useRef<string | null>(null);

  const [ready, setReady] = useState(false);
  const [mapType, setMapType] = useState<google.maps.MapTypeId>(DEFAULT_MAP_TYPE);

  const setMapBounds = usePropertyStore((s) => s.setMapBounds);
  const setUseMapBounds = usePropertyStore((s) => s.setUseMapBounds);
  const useMapBounds = usePropertyStore((s) => s.useMapBounds);
  const flyTo = usePropertyStore((s) => s.flyTo);

  const safeProperties = useMemo(
    () => (Array.isArray(properties) ? properties : []),
    [properties],
  );

  const markerItems = useMemo(
    () =>
      spreadDuplicates(
        safeProperties
          .map((p) => {
            const pos = getPropertyMapPosition(p);
            return pos ? { property: p, pos } : null;
          })
          .filter(Boolean) as { property: PropertySummary; pos: google.maps.LatLngLiteral }[],
      ),
    [safeProperties],
  );

  useEffect(() => {
    onMarkerClickRef.current = onMarkerClick;
  }, [onMarkerClick]);

  useEffect(() => {
    injectPricePillStyles();
  }, []);

  useEffect(() => {
    if (!hasGoogleApiKey) return;
    const mq = window.matchMedia("(min-width: 1024px)");
    const sync = () => {
      isDesktopMapRef.current = mq.matches;
    };
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, [hasGoogleApiKey]);

  // Load Google Maps script
  useEffect(() => {
    if (!hasGoogleApiKey) return;

    const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
    if (!apiKey) return;

    if (window.google?.maps) {
      Promise.resolve().then(() => setReady(true));
      return;
    }

    const existing = Array.from(document.querySelectorAll<HTMLScriptElement>("script")).find((s) =>
      s.src.includes("maps.googleapis.com/maps/api/js"),
    );

    if (existing) {
      existing.addEventListener("load", () => setReady(true), { once: true });
      if (window.google?.maps) Promise.resolve().then(() => setReady(true));
      return;
    }

    const script = document.createElement("script");
    script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(apiKey)}&libraries=marker,places`;
    script.async = true;
    script.defer = true;
    script.dataset.gm = "true";
    script.addEventListener("load", () => setReady(true));
    document.head.appendChild(script);
  }, [hasGoogleApiKey]);

  // Pan/selection info window content
  const openInfoForProperty = useCallback(
    (p: PropertySummary) => {
      const map = mapInstance.current;
      const iw = infoWindowRef.current;
      if (!map || !iw) return;

      const pos = getPropertyMapPosition(p);
      if (!pos) return;

      const compact = !isDesktopMapRef.current;
      iw.setOptions({ maxWidth: compact ? 292 : 340 });
      iw.setContent(
        buildPropertyMapPopupElement(
          p,
          { onViewDetails: () => onMarkerClickRef.current?.(p.id) },
          { compact },
        ),
      );
      iw.setPosition(pos);
      iw.open({ map });
    },
    [],
  );

  // Init map + listeners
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
      gestureHandling: "greedy",
      ...(mapId ? { mapId } : {}),
    });

    mapInstance.current = map;
    infoWindowRef.current = new window.google.maps.InfoWindow({ disableAutoPan: false });

    const clickListener = map.addListener("click", () => {
      infoWindowRef.current?.close();
      if (activeIdRef.current) {
        overlayById.current.get(activeIdRef.current)?.setSelected(false);
        activeIdRef.current = null;
      }
    });

    // Idle only updates bounds for "Search this area" button
    map.addListener("idle", () => {
      let attempts = 0;
      const maxAttempts = 5;

      const compute = () => {
        attempts += 1;
        const m = mapInstance.current;
        if (!m) return;

        const center = m.getCenter();
        const bounds = m.getBounds();

        if (center && bounds) {
          const ne = bounds.getNorthEast();
          const sw = bounds.getSouthWest();

          const radius = Math.max(
            1,
            Math.round(
              (Math.max(Math.abs(ne.lat() - sw.lat()), Math.abs(ne.lng() - sw.lng())) / 2) * 111,
            ),
          );

          setMapBounds({ lat: center.lat(), lng: center.lng(), radius });
          return;
        }

        if (attempts < maxAttempts) window.setTimeout(compute, 80);
      };

      compute();
    });

    return () => {
      window.google?.maps?.event?.removeListener(clickListener);
      overlays.current.forEach((o) => o.setMap(null));
      overlays.current = [];
      overlayById.current.clear();
      infoWindowRef.current?.close();
      infoWindowRef.current = null;
      mapInstance.current = null;
      hasFitRef.current = false;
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
    map.setZoom?.(Math.max(2, Math.min(20, z + delta)));
  }, []);

  // Fit bounds when result set changes (once per lifecycle)
  useEffect(() => {
    if (!mapInstance.current || !ready) return;
    if (hasFitRef.current) return;
    if (markerItems.length === 0) return;
    if (markerItems.length > 200) return;

    const bounds = new window.google.maps.LatLngBounds();
    for (const { pos } of markerItems) bounds.extend(pos);
    mapInstance.current.fitBounds(bounds, 60);
    hasFitRef.current = true;
  }, [markerItems, ready]);

  // Fly when selecting a place from autocomplete
  useEffect(() => {
    const map = mapInstance.current;
    if (!map || !ready || !flyTo) return;
    hasFitRef.current = false;
    map.panTo(flyTo);
    if ((map.getZoom?.() ?? DEFAULT_ZOOM) < 13) map.setZoom(13);
  }, [flyTo, ready]);

  // Price pills — rebuild only when markers set changes (selection handled via overlay.setSelected)
  useEffect(() => {
    if (!mapInstance.current || !ready) return;

    overlays.current.forEach((o) => o.setMap(null));
    overlays.current = [];
    overlayById.current.clear();

    const map = mapInstance.current;
    const curId = activeIdRef.current;

    for (const { property: p, pos } of markerItems) {
      const selected = p.id === curId;
      const label = formatPriceForMapPill(parseFloat(String(p.price)));

      try {
        const overlay = createPricePillOverlay(map, pos, label, selected, () => {
          // Deselect previous pill
          if (activeIdRef.current && activeIdRef.current !== p.id) {
            overlayById.current.get(activeIdRef.current)?.setSelected(false);
          }

          // Select this pill
          overlay.setSelected(true);
          activeIdRef.current = p.id;
          setTimeout(() => {
            // Ensure map UI updates even if overlays were recreated.
            // (No-op if already selected.)
          }, 0);

          // Pan + open info window
          map.panTo(pos);
          if ((map.getZoom?.() ?? DEFAULT_ZOOM) < 13) map.setZoom(13);
          openInfoForProperty(p);
        });

        overlays.current.push(overlay);
        overlayById.current.set(p.id, overlay);
      } catch {
        /* maps API not fully ready */
      }
    }
  }, [markerItems, ready, openInfoForProperty]);

  const toggleUseMapBounds = useCallback(() => {
    setUseMapBounds(!useMapBounds);
  }, [setUseMapBounds, useMapBounds]);

  return {
    hasGoogleApiKey,
    mapRef,
    ready,
    mapType,
    setMapType,
    zoomBy,
    useMapBounds,
    toggleUseMapBounds,
  };
}

