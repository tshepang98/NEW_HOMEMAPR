"use client";

import { useState } from "react";
import { ChevronDown, Minus, Plus } from "lucide-react";
import { cn } from "@/shared/utils/cn";
import type { PropertySummary } from "../types/property.types";
import { usePropertyMapController } from "../hooks/usePropertyMapController";

interface PropertyMapProps {
  properties?: PropertySummary[] | null;
  onMarkerClick?: (id: string) => void;
  chrome?: boolean;
  className?: string;
}

export default function PropertyMap({
  properties,
  onMarkerClick,
  chrome = true,
  className,
}: PropertyMapProps) {
  const [mapTypeOpen, setMapTypeOpen] = useState(false);

  const {
    hasGoogleApiKey,
    mapRef,
    ready,
    mapType,
    setMapType,
    zoomBy,
    useMapBounds,
    toggleUseMapBounds,
  } = usePropertyMapController({ properties, onMarkerClick });

  const isRoadmap = mapType === "roadmap";

  if (!hasGoogleApiKey) {
    return (
      <div className="w-full h-full bg-gray-100 rounded-xl flex items-center justify-center">
        <p className="text-sm text-gray-400">Add NEXT_PUBLIC_GOOGLE_MAPS_API_KEY to .env.local</p>
      </div>
    );
  }

  return (
    <div
      className={cn(
        "relative w-full h-full overflow-hidden",
        chrome === false ? "" : "rounded-xl border border-gray-700",
        className ?? "",
      )}
    >
      <div ref={mapRef} className="w-full h-full" />

      {/* Map type switcher — top left */}
      <div className="absolute top-3 left-3 z-20">
        <div className="relative">
          <button
            type="button"
            onClick={() => setMapTypeOpen((v) => !v)}
            className={cn(
              "px-3 py-1.5 rounded-lg text-xs font-semibold shadow-sm border transition-colors",
              "inline-flex items-center gap-1.5 whitespace-nowrap",
              isRoadmap
                ? "bg-gray-900 text-white border-gray-700 hover:bg-gray-800"
                : "bg-white/90 backdrop-blur-sm text-gray-700 border-white/50 hover:bg-white",
            )}
          >
            {mapType === "hybrid" ? "Hybrid" : mapType === "satellite" ? "Satellite" : "Map"}
            <ChevronDown className={cn("w-3 h-3 transition-transform", mapTypeOpen && "rotate-180")} />
          </button>

          {mapTypeOpen && (
            <div className="absolute left-0 mt-1.5 w-36 rounded-xl border border-gray-200 bg-white shadow-lg overflow-hidden z-30">
              {([
                { id: "roadmap", label: "Map" },
                { id: "hybrid", label: "Hybrid" },
                { id: "satellite", label: "Satellite" },
              ] as const).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    setMapType(opt.id as google.maps.MapTypeId);
                    setMapTypeOpen(false);
                  }}
                  className={cn(
                    "w-full text-left px-3.5 py-2.5 text-[13px] font-medium transition-colors",
                    mapType === opt.id ? "bg-gray-900 text-white" : "text-gray-700 hover:bg-gray-50",
                  )}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Search this area — top right */}
      <div className="absolute top-3 right-3 z-20">
        <button
          type="button"
          onClick={toggleUseMapBounds}
          className={cn(
            "px-3 py-1.5 rounded-lg text-xs font-semibold shadow-sm border transition-colors whitespace-nowrap",
            useMapBounds
              ? "bg-[#1B4332] text-white border-[#1B4332]/50"
              : "bg-white/90 backdrop-blur-sm text-gray-700 border-white/50 hover:bg-white",
          )}
        >
          {useMapBounds ? "✓ Searching this area" : "Search this area"}
        </button>
      </div>

      {/* Zoom controls — right side */}
      <div
        className="absolute right-3 z-20"
        style={{ bottom: "calc(env(safe-area-inset-bottom, 0px) + 16px)" }}
      >
        <div
          className={cn(
            "flex flex-col overflow-hidden rounded-xl border shadow-sm",
            isRoadmap ? "border-gray-700 bg-gray-900" : "border-gray-200/80 bg-white/90 backdrop-blur-sm",
          )}
        >
          <button
            type="button"
            onClick={() => zoomBy(1)}
            className={cn(
              "w-9 h-9 flex items-center justify-center transition-colors",
              isRoadmap ? "text-white hover:bg-white/10" : "text-gray-700 hover:bg-gray-100",
            )}
            aria-label="Zoom in"
          >
            <Plus size={16} strokeWidth={2} />
          </button>
          <div className={cn("h-px", isRoadmap ? "bg-gray-700" : "bg-gray-200")} />
          <button
            type="button"
            onClick={() => zoomBy(-1)}
            className={cn(
              "w-9 h-9 flex items-center justify-center transition-colors",
              isRoadmap ? "text-white hover:bg-white/10" : "text-gray-700 hover:bg-gray-100",
            )}
            aria-label="Zoom out"
          >
            <Minus size={16} strokeWidth={2} />
          </button>
        </div>
      </div>

      {/* Loading overlay */}
      {!ready && (
        <div className="absolute inset-0 bg-gray-100 flex items-center justify-center">
          <div className="w-6 h-6 border-2 border-[#1B4332] border-t-transparent rounded-full animate-spin" />
        </div>
      )}
    </div>
  );
}

