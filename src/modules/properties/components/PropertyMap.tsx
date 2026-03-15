"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { usePropertyStore } from "@/shared/store/property.store";
import type { PropertySummary } from "../types/property.types";

interface PropertyMapProps {
  properties?:    PropertySummary[] | undefined | null;
  onMarkerClick?: (id: string) => void;
}

const DEFAULT_CENTER = { lat: -26.2041, lng: 28.0473 };
const DEFAULT_ZOOM   = 11;

function formatPricePill(price: number): string {
  if (price >= 1_000_000) return `R${(price / 1_000_000).toFixed(1)}m`;
  if (price >= 1_000)     return `R${(price / 1_000).toFixed(0)}k`;
  return `R${price}`;
}

export default function PropertyMap({ properties, onMarkerClick }: PropertyMapProps) {
  const mapRef      = useRef<HTMLDivElement>(null);
  const mapInstance = useRef<google.maps.Map | null>(null);
  const overlays    = useRef<google.maps.OverlayView[]>([]);
  const [ready,     setReady] = useState(false);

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
      mapTypeId:         "hybrid",
      disableDefaultUI:  true,
      zoomControl:       true,
      mapTypeControl:    true,
      mapTypeControlOptions: {
        style:      window.google.maps.MapTypeControlStyle.DROPDOWN_MENU,
        position:   window.google.maps.ControlPosition.TOP_LEFT,
        mapTypeIds: ["hybrid", "roadmap"],
      },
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
    <div className="relative w-full h-full rounded-xl overflow-hidden border border-gray-700">
      <div ref={mapRef} className="w-full h-full" />

      {/* Search this area toggle */}
      <div className="absolute top-3 right-3 z-10">
        <button
          onClick={() => setUseMapBounds(!useMapBounds)}
          className={`px-3 py-1.5 rounded-lg text-xs font-medium shadow-sm border transition-colors ${
            useMapBounds
              ? "bg-gray-900 text-white border-gray-700"
              : "bg-white text-gray-700 border-gray-200 hover:bg-gray-50"
          }`}
        >
          {useMapBounds ? "✓ Searching this area" : "Search this area"}
        </button>
      </div>

      {!ready && (
        <div className="absolute inset-0 bg-gray-900 flex items-center justify-center rounded-xl">
          <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin" />
        </div>
      )}
    </div>
  );
}