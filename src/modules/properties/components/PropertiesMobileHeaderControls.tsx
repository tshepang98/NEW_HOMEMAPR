"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ChevronDown, SlidersHorizontal, X } from "lucide-react";
import { usePropertyStore } from "@/shared/store/property.store";
import { cn } from "@/shared/utils/cn";
import Button from "@/shared/components/ui/Button";
import Select from "@/shared/components/ui/Select";
import PropertyHeaderSearch from "@/modules/properties/components/PropertyHeaderSearch";

const PROPERTY_TYPE_OPTIONS = [
  { value: "", label: "Property type" },
  { value: "HOUSE", label: "House" },
  { value: "APARTMENT", label: "Apartment" },
  { value: "TOWNHOUSE", label: "Townhouse" },
  { value: "VACANT_LAND", label: "Vacant Land" },
  { value: "FARM", label: "Farm" },
  { value: "COMMERCIAL", label: "Commercial" },
] as const;

const BEDROOM_OPTIONS = [
  { value: "", label: "Any bedrooms" },
  { value: "1", label: "1+" },
  { value: "2", label: "2+" },
  { value: "3", label: "3+" },
  { value: "4", label: "4+" },
  { value: "5", label: "5+" },
] as const;

const PRICE_MIN_OPTIONS = [
  { value: "", label: "Min" },
  { value: "500000", label: "R500k" },
  { value: "1000000", label: "R1m" },
  { value: "1500000", label: "R1.5m" },
  { value: "2000000", label: "R2m" },
  { value: "3000000", label: "R3m" },
  { value: "5000000", label: "R5m" },
] as const;

const PRICE_MAX_OPTIONS = [
  { value: "", label: "Max" },
  { value: "1000000", label: "R1m" },
  { value: "1500000", label: "R1.5m" },
  { value: "2000000", label: "R2m" },
  { value: "3000000", label: "R3m" },
  { value: "5000000", label: "R5m" },
  { value: "10000000", label: "R10m+" },
] as const;

type SelectOption = { value: string; label: string };

export default function PropertiesMobileHeaderControls() {
  const filters = usePropertyStore((s) => s.filters);
  const setFilter = usePropertyStore((s) => s.setFilter);
  const resetFilters = usePropertyStore((s) => s.resetFilters);
  const useMapBounds = usePropertyStore((s) => s.useMapBounds);
  const setUseMapBounds = usePropertyStore((s) => s.setUseMapBounds);

  const [filtersOpen, setFiltersOpen] = useState(false);
  const [propertyTypeOpen, setPropertyTypeOpen] = useState(false);

  const hasActiveFilters = useMemo(() => {
    return Object.entries(filters).some(([k, v]) => {
      if (k === "search") return false;
      return v !== "" && v !== null;
    });
  }, [filters]);

  return (
    <div className="space-y-3">
      {/* Search row */}
      <PropertyHeaderSearch />

      {/* Buttons row */}
      <div className="flex items-center gap-2">
        <div className="flex items-center rounded-lg border border-gray-700 overflow-hidden flex-shrink-0">
          <button
            type="button"
            onClick={() => setFilter("listingType", "FOR_SALE")}
            className={cn(
              "px-3 py-2 text-sm font-semibold transition-colors",
              filters.listingType === "FOR_SALE"
                ? "bg-blue-600 text-white"
                : "bg-white/5 text-gray-200 hover:bg-white/10 hover:text-white"
            )}
          >
            Buy
          </button>
          <button
            type="button"
            onClick={() => setFilter("listingType", "TO_LET")}
            className={cn(
              "px-3 py-2 text-sm font-semibold transition-colors",
              filters.listingType === "TO_LET"
                ? "bg-blue-600 text-white"
                : "bg-white/5 text-gray-200 hover:bg-white/10 hover:text-white"
            )}
          >
            Rent
          </button>
        </div>

        <div className="relative flex-1 min-w-0">
          <button
            type="button"
            onClick={() => {
              setPropertyTypeOpen((v) => !v);
              setFiltersOpen(false);
            }}
            className={cn(
              "h-11 w-full rounded-lg border border-gray-700 bg-white/5 px-3",
              "text-base font-semibold text-white",
              "inline-flex items-center justify-between gap-2",
              "hover:bg-white/10 transition-colors"
            )}
            aria-haspopup="listbox"
            aria-expanded={propertyTypeOpen}
          >
            <span className="truncate">
              {filters.propertyType
                ? (PROPERTY_TYPE_OPTIONS.find((o) => o.value === filters.propertyType)?.label ??
                  "Property type")
                : "Property type"}
            </span>
            <ChevronDown
              size={18}
              className={cn("text-gray-300 transition-transform", propertyTypeOpen && "rotate-180")}
            />
          </button>

          {propertyTypeOpen && (
            <div
              className="absolute left-0 right-0 mt-2 rounded-xl border border-gray-800 bg-gray-950 shadow-2xl overflow-hidden z-[3200]"
              role="listbox"
            >
              {PROPERTY_TYPE_OPTIONS.map((opt) => {
                const active = filters.propertyType === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => {
                      setFilter("propertyType", opt.value);
                      setPropertyTypeOpen(false);
                    }}
                    className={cn(
                      "w-full text-left px-4 py-3 text-base font-semibold",
                      "transition-colors",
                      active ? "bg-white/10 text-white" : "text-gray-200 hover:bg-white/5"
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

        <Button
          type="button"
          variant="secondary"
          size="md"
          className="h-11 px-3 bg-white/5 border-gray-700 text-gray-200 hover:bg-white/10 hover:text-white whitespace-nowrap flex-shrink-0"
          leftIcon={<SlidersHorizontal size={16} strokeWidth={1.75} />}
          onClick={() => {
            setFiltersOpen((v) => !v);
            setPropertyTypeOpen(false);
          }}
        >
          Filters
        </Button>
      </div>

      {/* Small row removed — moved into hamburger menu */}

      {filtersOpen && (
        <div className="rounded-xl border border-gray-800 bg-gray-950/60 p-3 shadow-xl">
          <div className="flex items-center justify-between">
            <div className="text-xs font-bold text-gray-200">More filters</div>
            <button
              type="button"
              onClick={() => setFiltersOpen(false)}
              className="h-8 w-8 inline-flex items-center justify-center rounded-lg hover:bg-white/5 text-gray-300"
              aria-label="Close filters"
            >
              <X size={16} />
            </button>
          </div>

          <div className="mt-3 grid grid-cols-2 gap-2">
            <Select
              value={filters.minPrice === "" ? "" : String(filters.minPrice)}
              onChange={(e) =>
                setFilter("minPrice", e.target.value === "" ? "" : Number(e.target.value))
              }
              options={PRICE_MIN_OPTIONS as unknown as SelectOption[]}
              className="bg-white/5 text-white border-gray-700"
            />
            <Select
              value={filters.maxPrice === "" ? "" : String(filters.maxPrice)}
              onChange={(e) =>
                setFilter("maxPrice", e.target.value === "" ? "" : Number(e.target.value))
              }
              options={PRICE_MAX_OPTIONS as unknown as SelectOption[]}
              className="bg-white/5 text-white border-gray-700"
            />
            <Select
              value={filters.bedrooms === "" ? "" : String(filters.bedrooms)}
              onChange={(e) =>
                setFilter("bedrooms", e.target.value === "" ? "" : Number(e.target.value))
              }
              options={BEDROOM_OPTIONS as unknown as SelectOption[]}
              className="bg-white/5 text-white border-gray-700 col-span-2"
            />
          </div>

          <div className="mt-3 flex items-center justify-end gap-2">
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
              onClick={() => setFiltersOpen(false)}
            >
              Done
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

