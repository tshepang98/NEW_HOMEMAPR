"use client";

// src/app/(main)/properties/page.tsx
// Layout: sticky map left (50%) | scrollable card list right (50%) 2-per-row
// Rule: page is thin — uses hooks for data, components for UI.

import { useEffect, useCallback } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AlertCircle, ChevronLeft, ChevronRight } from "lucide-react";
import { useProperties }    from "@/modules/properties/hooks/useProperties";
import { useMapProperties } from "@/modules/properties/hooks/useMapProperties";
import { useFavourites }    from "@/modules/favourites/hooks/useFavourites";
import PropertyCard, { PropertyCardSkeleton } from "@/modules/properties/components/PropertyCard";
import PropertyMap          from "@/modules/properties/components/PropertyMap";
import FilterBar            from "@/modules/properties/components/FilterBar";
import { usePropertyStore } from "@/shared/store/property.store";
import { cn }               from "@/shared/utils/cn";

type ListingType  = "FOR_SALE" | "TO_LET" | "";
type PropertyType = "HOUSE" | "APARTMENT" | "TOWNHOUSE" | "VACANT_LAND" | "FARM" | "COMMERCIAL" | "";

export default function PropertiesPage() {
  const router       = useRouter();
  const searchParams = useSearchParams();
  const store        = usePropertyStore();

  // Sync URL params → store on mount only
  useEffect(() => {
    const lt = searchParams.get("listingType") as ListingType | null;
    const pt = searchParams.get("type")        as PropertyType | null;
    const q  = searchParams.get("q");
    if (lt) store.setFilter("listingType", lt);
    if (pt) store.setFilter("propertyType", pt);
    if (q)  store.setFilter("search", q);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Paginated list → right-side cards
  const { properties, loading, error, total, totalPages, page, setPage } = useProperties();

  // All markers → left-side map (fetches all pages so every pin shows)
  const { properties: mapProperties } = useMapProperties();

  const { isFavourited, toggle } = useFavourites();

  // Map pin click → navigate to property detail
  const handleMarkerClick = useCallback((id: string) => {
    router.push(`/properties/${id}`);
  }, [router]);

  const skeletons = Array.from({ length: 6 });

  return (
    <div
      className="flex flex-col"
      style={{ height: "calc(100vh - 64px)", fontFamily: "'DM Sans', system-ui, sans-serif" }}
    >
      {/* Filter bar — full width, sticky beneath navbar */}
      <FilterBar total={total} />

      {/* Main body — map | cards */}
      <div className="flex flex-1 min-h-0 overflow-hidden">

        {/* ── Left: Google Map — sticky, fills full height ─────────────── */}
        <div className="hidden lg:flex w-1/2 flex-shrink-0 flex-col relative border-r border-gray-200">
          <PropertyMap
            properties={mapProperties}
            onMarkerClick={handleMarkerClick}
            chrome={false}
            className="absolute inset-0 w-full h-full"
          />
        </div>

        {/* ── Right: scrollable card list ───────────────────────────────── */}
        <div className="w-full lg:w-1/2 flex-1 overflow-y-auto bg-gray-50">
          <div className="p-4 sm:p-5">

            {/* Error */}
            {error && (
              <div className="flex items-center gap-3 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl mb-5 text-[13.5px]">
                <AlertCircle size={15} strokeWidth={1.75} />
                {error}
              </div>
            )}

            {/* 2-column grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {loading
                ? skeletons.map((_, i) => <PropertyCardSkeleton key={i} />)
                : properties.map((p) => (
                    <PropertyCard
                      key={p.id}
                      property={p}
                      isFavourited={isFavourited(p.id)}
                      onFavourite={toggle}
                    />
                  ))
              }
            </div>

            {/* Empty state */}
            {!loading && !error && properties.length === 0 && (
              <div className="flex flex-col items-center justify-center py-20 text-center">
                <div className="w-14 h-14 rounded-2xl bg-gray-200 flex items-center justify-center mb-4">
                  <span className="text-2xl">🏠</span>
                </div>
                <p className="text-[15px] font-semibold text-gray-700 mb-1">No properties found</p>
                <p className="text-[13px] text-gray-400 max-w-xs">
                  Try adjusting your filters or searching a different area.
                </p>
              </div>
            )}

            {/* Pagination */}
            {!loading && totalPages > 1 && (
              <div className="flex items-center justify-center gap-2 mt-8 pb-2">
                <button
                  onClick={() => setPage(page - 1)}
                  disabled={page === 1}
                  className={cn(
                    "w-9 h-9 flex items-center justify-center rounded-xl border text-[13px] transition-all",
                    page === 1
                      ? "border-gray-200 text-gray-300 cursor-not-allowed"
                      : "border-gray-200 text-gray-600 hover:border-[#1B4332] hover:text-[#1B4332]",
                  )}
                >
                  <ChevronLeft size={16} strokeWidth={2} />
                </button>

                {Array.from({ length: Math.min(totalPages, 7) }, (_, i) => {
                  let p: number;
                  if (totalPages <= 7)             p = i + 1;
                  else if (page <= 4)              p = i + 1;
                  else if (page >= totalPages - 3) p = totalPages - 6 + i;
                  else                             p = page - 3 + i;
                  return (
                    <button
                      key={p}
                      onClick={() => setPage(p)}
                      className={cn(
                        "w-9 h-9 flex items-center justify-center rounded-xl border text-[13px] font-medium transition-all",
                        p === page
                          ? "bg-[#1B4332] text-white border-[#1B4332]"
                          : "border-gray-200 text-gray-600 hover:border-[#1B4332] hover:text-[#1B4332]",
                      )}
                    >
                      {p}
                    </button>
                  );
                })}

                <button
                  onClick={() => setPage(page + 1)}
                  disabled={page === totalPages}
                  className={cn(
                    "w-9 h-9 flex items-center justify-center rounded-xl border text-[13px] transition-all",
                    page === totalPages
                      ? "border-gray-200 text-gray-300 cursor-not-allowed"
                      : "border-gray-200 text-gray-600 hover:border-[#1B4332] hover:text-[#1B4332]",
                  )}
                >
                  <ChevronRight size={16} strokeWidth={2} />
                </button>
              </div>
            )}

          </div>
        </div>
      </div>
    </div>
  );
}