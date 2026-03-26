"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ChevronDown, SlidersHorizontal } from "lucide-react";
import { usePropertyStore } from "@/shared/store/property.store";
import { cn } from "@/shared/utils/cn";
import Button from "@/shared/components/ui/Button";
import Select from "@/shared/components/ui/Select";
import PropertyHeaderSearch from "@/modules/properties/components/PropertyHeaderSearch";

const LISTING_TYPE_OPTIONS = [
  { value: "FOR_SALE", label: "Buy" },
  { value: "TO_LET", label: "Rent" },
] as const;

const PROPERTY_TYPE_OPTIONS = [
  { value: "", label: "Any" },
  { value: "HOUSE", label: "House" },
  { value: "APARTMENT", label: "Apartment" },
  { value: "TOWNHOUSE", label: "Townhouse" },
  { value: "VACANT_LAND", label: "Vacant Land" },
  { value: "FARM", label: "Farm" },
  { value: "COMMERCIAL", label: "Commercial" },
] as const;

const BEDROOM_OPTIONS = [
  { value: "", label: "Any" },
  { value: "1", label: "1+" },
  { value: "2", label: "2+" },
  { value: "3", label: "3+" },
  { value: "4", label: "4+" },
  { value: "5", label: "5+" },
] as const;

const PRICE_MIN_OPTIONS = [
  { value: "", label: "No min" },
  { value: "500000", label: "R500k" },
  { value: "1000000", label: "R1m" },
  { value: "1500000", label: "R1.5m" },
  { value: "2000000", label: "R2m" },
  { value: "3000000", label: "R3m" },
  { value: "5000000", label: "R5m" },
] as const;

const PRICE_MAX_OPTIONS = [
  { value: "", label: "No max" },
  { value: "1000000", label: "R1m" },
  { value: "1500000", label: "R1.5m" },
  { value: "2000000", label: "R2m" },
  { value: "3000000", label: "R3m" },
  { value: "5000000", label: "R5m" },
  { value: "10000000", label: "R10m+" },
] as const;

type SelectOption = { value: string; label: string };
type PropertyTypeOption = (typeof PROPERTY_TYPE_OPTIONS)[number]["value"];

export default function PropertiesHeaderControls() {
  const filters = usePropertyStore((s) => s.filters);
  const setFilter = usePropertyStore((s) => s.setFilter);
  const resetFilters = usePropertyStore((s) => s.resetFilters);
  const useMapBounds = usePropertyStore((s) => s.useMapBounds);
  const setUseMapBounds = usePropertyStore((s) => s.setUseMapBounds);

  const [moreOpen, setMoreOpen] = useState(false);

  const hasActiveFilters = useMemo(() => {
    return Object.entries(filters).some(([k, v]) => {
      if (k === "search") return false;
      return v !== "" && v !== null;
    });
  }, [filters]);

  return (
    <div className="flex items-center gap-2 min-w-0">
      {/* Buy / Rent */}
      <div className="flex items-center rounded-lg border border-gray-700 overflow-hidden flex-shrink-0">
        {LISTING_TYPE_OPTIONS.map((opt) => {
          const active = filters.listingType === opt.value;
          return (
            <button
              key={opt.value}
              type="button"
              onClick={() => setFilter("listingType", opt.value)}
              className={cn(
                "px-3 py-1.5 text-sm font-medium transition-colors",
                active
                  ? "bg-white/10 text-white"
                  : "text-gray-300 hover:text-white hover:bg-white/5"
              )}
            >
              {opt.label}
            </button>
          );
        })}
      </div>

      {/* Property type */}
      <div className="w-[160px] flex-shrink-0">
        <Select
          label=""
          value={filters.propertyType}
          onChange={(e) => setFilter("propertyType", e.target.value as PropertyTypeOption)}
          options={PROPERTY_TYPE_OPTIONS as unknown as SelectOption[]}
          className="text-sm bg-white/5 text-white border-gray-700"
        />
      </div>

      {/* More filters */}
      <div className="relative flex-shrink-0">
        <Button
          type="button"
          variant="secondary"
          size="md"
          className="h-10 px-3 bg-white/5 border-gray-700 text-gray-200 hover:bg-white/10 hover:text-white whitespace-nowrap"
          leftIcon={<SlidersHorizontal size={16} strokeWidth={1.75} />}
          rightIcon={
            <ChevronDown
              size={16}
              className={cn("transition-transform", moreOpen && "rotate-180")}
            />
          }
          onClick={() => setMoreOpen((v) => !v)}
        >
          More Filters
        </Button>

        {moreOpen && (
          <div className="absolute left-0 mt-2 w-[min(920px,80vw)] rounded-2xl border border-gray-800 bg-gray-900 shadow-2xl p-4 z-[2200]">
            <div className="grid gap-3 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
              <Select
                label="Min price"
                placeholder="No min"
                value={filters.minPrice === "" ? "" : String(filters.minPrice)}
                onChange={(e) =>
                  setFilter(
                    "minPrice",
                    e.target.value === "" ? "" : Number(e.target.value)
                  )
                }
                options={PRICE_MIN_OPTIONS as unknown as SelectOption[]}
              />
              <Select
                label="Max price"
                placeholder="No max"
                value={filters.maxPrice === "" ? "" : String(filters.maxPrice)}
                onChange={(e) =>
                  setFilter(
                    "maxPrice",
                    e.target.value === "" ? "" : Number(e.target.value)
                  )
                }
                options={PRICE_MAX_OPTIONS as unknown as SelectOption[]}
              />
              <Select
                label="Bedrooms"
                placeholder="Any"
                value={filters.bedrooms === "" ? "" : String(filters.bedrooms)}
                onChange={(e) =>
                  setFilter(
                    "bedrooms",
                    e.target.value === "" ? "" : Number(e.target.value)
                  )
                }
                options={BEDROOM_OPTIONS as unknown as SelectOption[]}
              />
              <div className="flex items-end">
                <Button
                  type="button"
                  variant="secondary"
                  className="w-full bg-white/5 border-gray-700 text-gray-200 hover:bg-white/10 hover:text-white"
                  onClick={() => setUseMapBounds(!useMapBounds)}
                >
                  Map: {useMapBounds ? "On" : "Off"}
                </Button>
              </div>
            </div>

            <div className="mt-4 flex items-center justify-end gap-2">
              {hasActiveFilters && (
                <Button
                  type="button"
                  variant="secondary"
                  className="bg-white/5 border-gray-700 text-gray-200 hover:bg-white/10 hover:text-white"
                  onClick={() => resetFilters()}
                >
                  Clear all
                </Button>
              )}
              <Button
                type="button"
                variant="secondary"
                className="bg-white/5 border-gray-700 text-gray-200 hover:bg-white/10 hover:text-white"
                onClick={() => setMoreOpen(false)}
              >
                Done
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Search */}
      <div className="flex-1 min-w-0 w-[min(520px,45vw)]">
        <PropertyHeaderSearch />
      </div>

      {/* Map bounds quick toggle */}
      <Button
        type="button"
        variant="secondary"
        size="md"
        className="h-10 px-3 bg-white/5 border-gray-700 text-gray-200 hover:bg-white/10 hover:text-white whitespace-nowrap flex-shrink-0"
        onClick={() => setUseMapBounds(!useMapBounds)}
      >
        Map: {useMapBounds ? "On" : "Off"}
      </Button>

      {/* CTA */}
      <Link
        href="/list-privately"
        className="h-10 inline-flex items-center rounded-lg bg-red-700 px-4 text-sm font-semibold text-white hover:bg-red-800 whitespace-nowrap flex-shrink-0"
      >
        List Privately
      </Link>
    </div>
  );
}

