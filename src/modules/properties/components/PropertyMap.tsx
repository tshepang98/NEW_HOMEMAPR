"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { ChevronDown, Minus, Plus } from "lucide-react";
import { usePropertyStore } from "@/shared/store/property.store";
import { cn } from "@/shared/utils/cn";
import type { PropertySummary } from "../types/property.types";

interface PropertyMapProps {
  properties?:    PropertySummary[] | undefined | null;
  onMarkerClick?: (id: string) => void;
  chrome?: boolean;
  className?: string;
}

const DEFAULT_CENTER = { lat: -26.2041, lng: 28.0473 };
const DEFAULT_ZOOM   = 11;
const DEFAULT_MAP_TYPE: google.maps.MapTypeId = "hybrid";

function formatPricePill(price: number): string {
  if (price >= 1_000_000) return `R${(price / 1_000_000).toFixed(1)}m`;
  if (price >= 1_000)     return `R${(price / 1_000).toFixed(0)}k`;
  return `R${price}`;
}

export default function PropertyMap({
  properties,
  onMarkerClick,
  chrome = true,
  className,
}: PropertyMapProps) {
  const mapRef      = useRef<HTMLDivElement>(null);
  const mapInstance = useRef<google.maps.Map | null>(null);
  const overlays    = useRef<google.maps.OverlayView[]>([]);
  const [ready,     setReady] = useState(false);
  const [mapTypeOpen, setMapTypeOpen] = useState(false);
  const [mapType, setMapType] = useState<google.maps.MapTypeId>(DEFAULT_MAP_TYPE);
  const isRoadmap = mapType === "roadmap";

  const setMapBounds    = usePropertyStore((s) => s.setMapBounds);
  const setUseMapBounds = usePropertyStore((s) => s.setUseMapBounds);
  const useMapBounds    = usePropertyStore((s) => s.useMapBounds);

  // Safe array — guard against undefined/null from parent
  const safeProperties = Array.isArray(properties) ? properties : [];

  // Load Google Maps script
  useEffect(() => {
    const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
    if (!apiKey) return;

    if (window.google?.maps) { setReady(true); return; }

    const existing = document.querySelector("script[data-gm]");
    if (existing) { existing.addEventListener("load", () => setReady(true)); return; }

    const script      = document.createElement("script");
    script.src        = `https://maps.googleapis.com/maps/api/js?key=${apiKey}`;
    script.async      = true;
    script.defer      = true;
    script.dataset.gm = "true";
    script.addEventListener("load", () => setReady(true));
    document.head.appendChild(script);
  }, []);

  // Init map — satellite view by default
  useEffect(() => {
    if (!ready || !mapRef.current || mapInstance.current) return;

    mapInstance.current = new window.google.maps.Map(mapRef.current, {
      center:            DEFAULT_CENTER,
      zoom:              DEFAULT_ZOOM,
      mapTypeId:         DEFAULT_MAP_TYPE,
      disableDefaultUI:  true,
      zoomControl:       false,
      mapTypeControl:    false,
    });

    mapInstance.current.addListener("idle", () => {
      const map    = mapInstance.current;
      if (!map) return;
      const center = map.getCenter();
      const bounds = map.getBounds();
      if (!center || !bounds) return;

      const ne     = bounds.getNorthEast();
      const sw     = bounds.getSouthWest();
      const radius = Math.round(
        Math.max(Math.abs(ne.lat() - sw.lat()), Math.abs(ne.lng() - sw.lng())) / 2 * 111
      );

      setMapBounds({ lat: center.lat(), lng: center.lng(), radius });
    });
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

  // Pill marker using OverlayView
  const createPillMarker = useCallback((
    map: google.maps.Map,
    position: google.maps.LatLngLiteral,
    label: string,
    onClick: () => void
  ) => {
    class PillOverlay extends window.google.maps.OverlayView {
      private el: HTMLDivElement | null = null;

      onAdd() {
        this.el = document.createElement("div");
        this.el.style.cssText = `
          position: absolute;
          background: #111827;
          color: white;
          font-size: 11px;
          font-weight: 700;
          padding: 4px 8px;
          border-radius: 20px;
          white-space: nowrap;
          cursor: pointer;
          border: 2px solid white;
          box-shadow: 0 2px 8px rgba(0,0,0,0.35);
          transform: translate(-50%, -50%);
          transition: transform 0.1s, background 0.1s;
          user-select: none;
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
        `;
        this.el.textContent = label;
        this.el.addEventListener("mouseenter", () => {
          if (this.el) {
            this.el.style.background  = "#374151";
            this.el.style.transform   = "translate(-50%, -50%) scale(1.1)";
          }
        });
        this.el.addEventListener("mouseleave", () => {
          if (this.el) {
            this.el.style.background  = "#111827";
            this.el.style.transform   = "translate(-50%, -50%) scale(1)";
          }
        });
        this.el.addEventListener("click", onClick);
        this.getPanes()!.overlayMouseTarget.appendChild(this.el);
      }

      draw() {
        if (!this.el) return;
        const proj = this.getProjection();
        const pt   = proj.fromLatLngToDivPixel(
          new window.google.maps.LatLng(position)
        );
        if (pt) {
          this.el.style.left = `${pt.x}px`;
          this.el.style.top  = `${pt.y}px`;
        }
      }

      onRemove() {
        if (this.el?.parentNode) this.el.parentNode.removeChild(this.el);
        this.el = null;
      }
    }

    const overlay = new PillOverlay();
    overlay.setMap(map);
    return overlay;
  }, []);

  // Update pill markers when properties change
  useEffect(() => {
    if (!mapInstance.current || !ready) return;

    // Clear old overlays
    overlays.current.forEach((o) => o.setMap(null));
    overlays.current = [];

    // safeProperties is guaranteed to be an array
    safeProperties.forEach((p) => {
      if (!p.location?.latitude || !p.location?.longitude) return;

      const overlay = createPillMarker(
        mapInstance.current!,
        { lat: p.location.latitude, lng: p.location.longitude },
        formatPricePill(Number(p.price)),
        () => onMarkerClick?.(p.id)
      );
      overlays.current.push(overlay);
    });

    // Fit bounds if few enough markers
    if (safeProperties.length > 0 && safeProperties.length <= 50) {
      const bounds  = new window.google.maps.LatLngBounds();
      let hasPoints = false;
      safeProperties.forEach((p) => {
        if (p.location?.latitude && p.location?.longitude) {
          bounds.extend({ lat: p.location.latitude, lng: p.location.longitude });
          hasPoints = true;
        }
      });
      if (hasPoints) mapInstance.current.fitBounds(bounds, 60);
    }
  }, [safeProperties, ready, createPillMarker, onMarkerClick]);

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

      {/* Map type control (styled) */}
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
              {([
                { id: "roadmap", label: "Map" },
                { id: "hybrid", label: "Hybrid" },
                { id: "satellite", label: "Satellite" },
              ] as const).map((opt) => {
                const active = mapType === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      setMapType(opt.id);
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

      {/* Zoom controls (styled, positioned above bottom bar on mobile) */}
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

      {/* Search this area toggle */}
      <div className="absolute top-3 right-3 z-10">
        <button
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