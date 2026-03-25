"use client";

// src/app/(main)/properties/page.tsx
// ─────────────────────────────────────────────────────────────────────────────
// Rule: Page = thin. Uses hooks for data, components for UI.
// ─────────────────────────────────────────────────────────────────────────────

import { useEffect }          from "react";
import { useSearchParams }    from "next/navigation";
import { ChevronLeft, ChevronRight, AlertCircle } from "lucide-react";
import { useProperties }      from "@/modules/properties/hooks/useProperties";
import { useFavourites }      from "@/modules/favourites/hooks/useFavourites";
import PropertyCard, { PropertyCardSkeleton } from "@/modules/properties/components/PropertyCard";
import FilterBar              from "@/modules/properties/components/FilterBar";
import { usePropertyStore }   from "@/shared/store/property.store";
import { cn }                 from "@/shared/utils/cn";
type ListingType = "FOR_SALE" | "TO_LET" | "";
type PropertyType = "HOUSE" | "APARTMENT" | "TOWNHOUSE" | "VACANT_LAND" | "FARM" | "COMMERCIAL" | "";

export default function PropertiesPage() {
  const searchParams = useSearchParams();
  const store        = usePropertyStore();

  // Sync URL params → store on mount
  useEffect(() => {
    const lt = searchParams.get("listingType") as ListingType | null;
    const pt = searchParams.get("type")        as PropertyType | null;
    const q  = searchParams.get("q");
    if (lt) store.setFilter("listingType", lt);
    if (pt) store.setFilter("propertyType", pt);
    if (q)  store.setFilter("search", q);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const { properties, loading, error, total, totalPages, page, setPage } = useProperties();
  const { isFavourited, toggle } = useFavourites();

  const skeletons = Array.from({ length: 12 });

  return (
    <div className="min-h-screen bg-gray-50" style={{ fontFamily: "'DM Sans', system-ui, sans-serif" }}>
      <FilterBar total={total} />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">

        {/* Error state */}
        {error && (
          <div className="flex items-center gap-3 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl mb-6 text-[14px]">
            <AlertCircle size={16} strokeWidth={1.75} />
            {error}
          </div>
        )}

        {/* Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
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
            <div className="w-16 h-16 rounded-2xl bg-gray-200 flex items-center justify-center mb-4">
              <span className="text-2xl">🏠</span>
            </div>
            <p className="text-[16px] font-semibold text-gray-700 mb-1">No properties found</p>
            <p className="text-[14px] text-gray-400 max-w-xs">
              Try adjusting your filters or searching a different area.
            </p>
          </div>
        )}

        {/* Pagination */}
        {!loading && totalPages > 1 && (
          <div className="flex items-center justify-center gap-2 mt-10">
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
              // Smart page number range
              let p: number;
              if (totalPages <= 7) {
                p = i + 1;
              } else if (page <= 4) {
                p = i + 1;
              } else if (page >= totalPages - 3) {
                p = totalPages - 6 + i;
              } else {
                p = page - 3 + i;
              }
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
  );
}