"use client";

// src/app/(main)/properties/page.tsx
// ─────────────────────────────────────────────────────────────────────────────
// Layout:  [sticky map 50%] | [scrollable cards 50%, 2-per-row]
// UX:      Search flies map → pins update → cards update
//          Card hover highlights map pin
//          Map pin click → property detail
//          "Search this area" re-fetches for viewport
//          Mobile: tab toggle between Map / List
// SOLID:   Page is thin — hooks own data, components own UI
// ─────────────────────────────────────────────────────────────────────────────

import { Suspense, useEffect, useCallback, useState } from "react";
import { useRouter, useSearchParams }                 from "next/navigation";
import {
  AlertCircle, ChevronLeft, ChevronRight,
  Map, LayoutGrid, SlidersHorizontal, X,
} from "lucide-react";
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

// ─── Pagination ───────────────────────────────────────────────────────────

function Pagination({
  page, totalPages, setPage,
}: { page: number; totalPages: number; setPage: (p: number) => void }) {
  if (totalPages <= 1) return null;

  const pages = Array.from({ length: Math.min(totalPages, 7) }, (_, i) => {
    if (totalPages <= 7)             return i + 1;
    if (page <= 4)                   return i + 1;
    if (page >= totalPages - 3)      return totalPages - 6 + i;
    return page - 3 + i;
  });

  return (
    <div className="flex items-center justify-center gap-1.5 mt-8 pb-2">
      <button
        onClick={() => setPage(page - 1)}
        disabled={page === 1}
        className={cn(
          "w-8 h-8 flex items-center justify-center rounded-lg border text-[12px] transition-all",
          page === 1
            ? "border-gray-200 text-gray-300 cursor-not-allowed"
            : "border-gray-200 text-gray-600 hover:border-[#1B4332] hover:text-[#1B4332]",
        )}
      >
        <ChevronLeft size={14} strokeWidth={2} />
      </button>

      {pages.map((p) => (
        <button
          key={p}
          onClick={() => setPage(p)}
          className={cn(
            "w-8 h-8 flex items-center justify-center rounded-lg border text-[12px] font-medium transition-all",
            p === page
              ? "bg-[#1B4332] text-white border-[#1B4332]"
              : "border-gray-200 text-gray-600 hover:border-[#1B4332] hover:text-[#1B4332]",
          )}
        >
          {p}
        </button>
      ))}

      <button
        onClick={() => setPage(page + 1)}
        disabled={page === totalPages}
        className={cn(
          "w-8 h-8 flex items-center justify-center rounded-lg border text-[12px] transition-all",
          page === totalPages
            ? "border-gray-200 text-gray-300 cursor-not-allowed"
            : "border-gray-200 text-gray-600 hover:border-[#1B4332] hover:text-[#1B4332]",
        )}
      >
        <ChevronRight size={14} strokeWidth={2} />
      </button>
    </div>
  );
}

// ─── Empty state ──────────────────────────────────────────────────────────

function EmptyState({ onClear }: { onClear: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center px-4">
      <div className="w-16 h-16 rounded-2xl bg-gray-100 flex items-center justify-center mb-4">
        <span className="text-3xl">🏠</span>
      </div>
      <p className="text-[15px] font-semibold text-gray-800 mb-1.5">No properties found</p>
      <p className="text-[13px] text-gray-400 max-w-xs mb-5">
        Try a different suburb, adjust your filters, or broaden your price range.
      </p>
      <button
        onClick={onClear}
        className="px-4 py-2 bg-[#1B4332] text-white text-[13px] font-semibold rounded-xl hover:bg-[#1B4332]/90 transition-all"
      >
        Clear all filters
      </button>
    </div>
  );
}

// ─── Mobile view toggle ───────────────────────────────────────────────────

function MobileToggle({
  view, setView,
}: { view: "map" | "list"; setView: (v: "map" | "list") => void }) {
  return (
    <div className="lg:hidden fixed bottom-5 left-1/2 -translate-x-1/2 z-40">
      <div className="flex items-center bg-gray-900 rounded-full shadow-[0_4px_20px_rgba(0,0,0,0.25)] p-1 gap-1">
        <button
          onClick={() => setView("list")}
          className={cn(
            "flex items-center gap-1.5 px-4 py-2 rounded-full text-[13px] font-semibold transition-all",
            view === "list" ? "bg-white text-gray-900" : "text-white/70 hover:text-white",
          )}
        >
          <LayoutGrid size={14} strokeWidth={2} />
          List
        </button>
        <button
          onClick={() => setView("map")}
          className={cn(
            "flex items-center gap-1.5 px-4 py-2 rounded-full text-[13px] font-semibold transition-all",
            view === "map" ? "bg-white text-gray-900" : "text-white/70 hover:text-white",
          )}
        >
          <Map size={14} strokeWidth={2} />
          Map
        </button>
      </div>
    </div>
  );
}

// ─── Active filter chips ──────────────────────────────────────────────────

function ActiveFilters() {
  const { filters, setFilter, resetFilters } = usePropertyStore();

  const chips = [
    filters.listingType  && { label: filters.listingType === "FOR_SALE" ? "For Sale" : "To Let",    clear: () => setFilter("listingType",  "") },
    filters.propertyType && { label: filters.propertyType.replace("_", " "),                        clear: () => setFilter("propertyType", "") },
    filters.bedrooms     && { label: `${filters.bedrooms}+ beds`,                                    clear: () => setFilter("bedrooms",     "") },
    filters.minPrice     && { label: `From R${Number(filters.minPrice).toLocaleString("en-ZA")}`,   clear: () => setFilter("minPrice",     "") },
    filters.maxPrice     && { label: `To R${Number(filters.maxPrice).toLocaleString("en-ZA")}`,     clear: () => setFilter("maxPrice",     "") },
  ].filter(Boolean) as { label: string; clear: () => void }[];

  if (chips.length === 0) return null;

  return (
    <div className="flex items-center gap-2 px-4 sm:px-5 py-2 bg-[#1B4332]/4 border-b border-[#1B4332]/10 overflow-x-auto scrollbar-hide">
      <span className="text-[11.5px] font-semibold text-[#1B4332]/70 flex-shrink-0">Filters:</span>
      {chips.map(({ label, clear }) => (
        <button
          key={label}
          onClick={clear}
          className="flex items-center gap-1 px-2.5 py-1 bg-[#1B4332] text-white text-[11.5px] font-semibold rounded-lg flex-shrink-0 hover:bg-[#1B4332]/80 transition-all"
        >
          {label}
          <X size={10} strokeWidth={3} />
        </button>
      ))}
      <button
        onClick={resetFilters}
        className="ml-auto flex-shrink-0 text-[11.5px] text-[#1B4332] font-semibold hover:underline"
      >
        Clear all
      </button>
    </div>
  );
}

// ─── Properties content ───────────────────────────────────────────────────

function PropertiesContent() {
  const router       = useRouter();
  const searchParams = useSearchParams();
  const store        = usePropertyStore();
  const [mobileView, setMobileView] = useState<"map" | "list">("list");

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

  const {
    properties, loading, error,
    total, totalPages, page, setPage,
  } = useProperties();

  const { properties: mapProperties, loading: mapLoading } = useMapProperties();
  const { isFavourited, toggle } = useFavourites();

  const handleMarkerClick = useCallback((id: string) => {
    router.push(`/properties/${id}`);
  }, [router]);

  const skeletons = Array.from({ length: 6 });

  const hasActiveFilters =
    store.filters.listingType || store.filters.propertyType ||
    store.filters.bedrooms !== "" ||
    store.filters.minPrice !== "" || store.filters.maxPrice !== "";

  return (
    <div
      className="flex flex-col bg-white"
      style={{ height: "calc(100vh - 64px)", fontFamily: "'DM Sans', system-ui, sans-serif" }}
    >
      {/* Filter bar */}
      <FilterBar total={total} />

      {/* Active filter chips */}
      <ActiveFilters />

      {/* Body */}
      <div className="flex flex-1 min-h-0 overflow-hidden">

        {/* ── Map (desktop: always visible, mobile: toggle) ── */}
        <div className={cn(
          "w-1/2 flex-shrink-0 relative border-r border-gray-200",
          "hidden lg:block",                          // desktop: always show
          mobileView === "map" && "!block w-full",    // mobile: show when map tab active
        )}>
          {/* Map loading overlay */}
          {mapLoading && (
            <div className="absolute inset-0 bg-white/60 backdrop-blur-[2px] z-10 flex items-center justify-center">
              <div className="w-5 h-5 border-2 border-[#1B4332] border-t-transparent rounded-full animate-spin" />
            </div>
          )}
          <PropertyMap
            properties={mapProperties}
            onMarkerClick={handleMarkerClick}
            chrome={false}
            className="absolute inset-0 w-full h-full"
          />
        </div>

        {/* ── Card list (desktop: always visible, mobile: toggle) ── */}
        <div className={cn(
          "w-full lg:w-1/2 flex-1 overflow-y-auto bg-gray-50/50",
          mobileView === "map" && "hidden lg:block",  // mobile: hide when map active
        )}>
          <div className="p-4 sm:p-5">

            {/* Results summary */}
            {!loading && !error && total > 0 && (
              <p className="text-[12.5px] text-gray-400 mb-4">
                Showing <span className="font-semibold text-gray-700">{((page - 1) * 12) + 1}–{Math.min(page * 12, total)}</span> of <span className="font-semibold text-gray-700">{total.toLocaleString()}</span> properties
              </p>
            )}

            {/* Error */}
            {error && (
              <div className="flex items-center gap-3 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl mb-5 text-[13.5px]">
                <AlertCircle size={15} strokeWidth={1.75} />
                <span>{error}</span>
              </div>
            )}

            {/* Grid */}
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
              <EmptyState onClear={store.resetFilters} />
            )}

            {/* Pagination */}
            <Pagination page={page} totalPages={totalPages} setPage={setPage} />

          </div>
        </div>
      </div>

      {/* Mobile map/list toggle */}
      <MobileToggle view={mobileView} setView={setMobileView} />
    </div>
  );
}

// ─── Page export ──────────────────────────────────────────────────────────

export default function PropertiesPage() {
  return (
    <Suspense fallback={
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-6 h-6 border-2 border-[#1B4332] border-t-transparent rounded-full animate-spin" />
      </div>
    }>
      <PropertiesContent />
    </Suspense>
  );
}