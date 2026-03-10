"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Map, Grid3x3 } from "lucide-react";
import PropertySearchBar from "@/modules/properties/components/PropertySearchBar";
import PropertyFilters   from "@/modules/properties/components/PropertyFilters";
import PropertyGrid      from "@/modules/properties/components/PropertyGrid";
import PropertyMap       from "@/modules/properties/components/PropertyMap";
import { useProperties } from "@/modules/properties/hooks/useProperties";
import { cn }            from "@/shared/utils/cn";

type View = "map" | "grid";

export default function PropertiesPage() {
  const router = useRouter();
  const [view, setView] = useState<View>("map");   // map first

  const {
    properties, loading, error,
    total, totalPages, page, setPage,
  } = useProperties();

  return (
    <div className="flex flex-col h-[calc(100vh-56px)]">

      {/* Top bar */}
      <div className="bg-white border-b border-gray-200 px-4 sm:px-6 py-3 flex items-center gap-3 flex-shrink-0">
        <div className="flex-1 max-w-xl">
          <PropertySearchBar />
        </div>

        {/* View toggle */}
        <div className="flex items-center border border-gray-200 rounded-lg overflow-hidden flex-shrink-0">
          <button
            onClick={() => setView("map")}
            className={cn(
              "flex items-center gap-1.5 px-3 py-2 text-sm transition-colors",
              view === "map"
                ? "bg-gray-900 text-white"
                : "text-gray-500 hover:bg-gray-50"
            )}
          >
            <Map size={14} strokeWidth={1.75} />
            <span className="hidden sm:inline">Map</span>
          </button>
          <button
            onClick={() => setView("grid")}
            className={cn(
              "flex items-center gap-1.5 px-3 py-2 text-sm transition-colors",
              view === "grid"
                ? "bg-gray-900 text-white"
                : "text-gray-500 hover:bg-gray-50"
            )}
          >
            <Grid3x3 size={14} strokeWidth={1.75} />
            <span className="hidden sm:inline">List</span>
          </button>
        </div>
      </div>

      {/* Body */}
      <div className="flex flex-1 overflow-hidden">

        {/* Filters sidebar — hidden on map view on mobile */}
        <aside className="hidden lg:block w-64 flex-shrink-0 border-r border-gray-200 bg-white overflow-y-auto p-4">
          <PropertyFilters />
        </aside>

        {/* Content */}
        <div className="flex-1 overflow-hidden">
          {view === "map" ? (
            <div className="h-full p-3">
              <PropertyMap
                properties={properties}
                onMarkerClick={(id) => router.push(`/properties/${id}`)}
              />
            </div>
          ) : (
            <div className="h-full overflow-y-auto p-4 sm:p-6">
              <PropertyGrid
                properties={properties}
                loading={loading}
                error={error}
                total={total}
                totalPages={totalPages}
                page={page}
                onPageChange={setPage}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}