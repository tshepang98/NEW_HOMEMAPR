"use client";

// src/modules/properties/components/FilterBar.tsx
// Rule: Component only. Filter state in usePropertyStore.

import { useRef, useState } from "react";
import { Search, X, ChevronDown } from "lucide-react";
import { usePropertyStore } from "@/shared/store/property.store";
import { cn }               from "@/shared/utils/cn";

type ListingType  = "FOR_SALE" | "TO_LET" | "";
type PropertyType = "HOUSE" | "APARTMENT" | "TOWNHOUSE" | "VACANT_LAND" | "FARM" | "COMMERCIAL" | "";

const LISTING_TYPES = [
  { value: "" as ListingType,         label: "Buy & Rent" },
  { value: "FOR_SALE" as ListingType, label: "For Sale"   },
  { value: "TO_LET"   as ListingType, label: "To Let"     },
];

const PROPERTY_TYPES = [
  { value: ""              as PropertyType, label: "All types"   },
  { value: "HOUSE"         as PropertyType, label: "House"       },
  { value: "APARTMENT"     as PropertyType, label: "Apartment"   },
  { value: "TOWNHOUSE"     as PropertyType, label: "Townhouse"   },
  { value: "VACANT_LAND"   as PropertyType, label: "Vacant Land" },
  { value: "FARM"          as PropertyType, label: "Farm"        },
  { value: "COMMERCIAL"    as PropertyType, label: "Commercial"  },
];

const BEDROOM_OPTIONS = [
  { value: "",  label: "Any beds" },
  { value: "1", label: "1+"       },
  { value: "2", label: "2+"       },
  { value: "3", label: "3+"       },
  { value: "4", label: "4+"       },
  { value: "5", label: "5+"       },
];

const PRICE_PRESETS_SALE = [
  { label: "Any price",    min: "",        max: ""        },
  { label: "Under R500k",  min: "",        max: "500000"  },
  { label: "R500k–R1m",    min: "500000",  max: "1000000" },
  { label: "R1m–R2m",      min: "1000000", max: "2000000" },
  { label: "R2m–R5m",      min: "2000000", max: "5000000" },
  { label: "R5m+",         min: "5000000", max: ""        },
];

const PRICE_PRESETS_RENT = [
  { label: "Any price",  min: "",       max: ""      },
  { label: "Under R5k",  min: "",       max: "5000"  },
  { label: "R5k–R10k",   min: "5000",   max: "10000" },
  { label: "R10k–R20k",  min: "10000",  max: "20000" },
  { label: "R20k–R40k",  min: "20000",  max: "40000" },
  { label: "R40k+",      min: "40000",  max: ""      },
];

// ─── Select pill ──────────────────────────────────────────────────────────

function PillSelect({ value, options, onChange, active }: {
  value:    string;
  options:  { value: string; label: string }[];
  onChange: (v: string) => void;
  active?:  boolean;
}) {
  const [open, setOpen] = useState(false);
  const ref             = useRef<HTMLDivElement>(null);
  const selected        = options.find((o) => o.value === value) ?? options[0];

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        className={cn(
          "flex items-center gap-1.5 h-9 px-3.5 rounded-xl text-[13px] font-medium border transition-all",
          active || value
            ? "bg-[#1B4332] text-white border-[#1B4332]"
            : "bg-white text-gray-700 border-gray-200 hover:border-gray-300",
        )}
      >
        {selected.label}
        <ChevronDown size={13} strokeWidth={2.5} className={cn("transition-transform", open && "rotate-180")} />
      </button>
      {open && (
        <div
          className="absolute top-full left-0 mt-1.5 bg-white border border-gray-100 rounded-xl shadow-[0_8px_30px_rgba(0,0,0,0.10)] py-1 z-30 min-w-[160px]"
          onMouseLeave={() => setOpen(false)}
        >
          {options.map((opt) => (
            <button
              key={opt.value}
              onClick={() => { onChange(opt.value); setOpen(false); }}
              className={cn(
                "w-full text-left px-4 py-2.5 text-[13px] transition-colors",
                opt.value === value
                  ? "text-[#1B4332] font-semibold bg-[#1B4332]/5"
                  : "text-gray-700 hover:bg-gray-50",
              )}
            >
              {opt.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Main FilterBar ───────────────────────────────────────────────────────

export default function FilterBar({ total }: { total?: number }) {
  const { filters, setFilter, resetFilters } = usePropertyStore();

  const pricePresets = filters.listingType === "TO_LET" ? PRICE_PRESETS_RENT : PRICE_PRESETS_SALE;

  const hasActiveFilters =
    filters.listingType || filters.propertyType ||
    filters.bedrooms !== "" || filters.minPrice !== "" || filters.maxPrice !== "";

  return (
    <div className="bg-white border-b border-gray-200 sticky top-[64px] z-30" style={{ fontFamily: "'DM Sans', system-ui, sans-serif" }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex items-center gap-2.5 flex-wrap">

        {/* Search */}
        <div className="flex items-center gap-2 flex-1 min-w-[200px] h-9 px-3 bg-gray-50 border border-gray-200 rounded-xl focus-within:border-[#1B4332] focus-within:ring-2 focus-within:ring-[#1B4332]/10 transition-all">
          <Search size={14} className="text-gray-400 flex-shrink-0" strokeWidth={1.75} />
          <input
            type="text"
            value={filters.search}
            onChange={(e) => setFilter("search", e.target.value)}
            placeholder="Search suburb, city or area..."
            className="flex-1 bg-transparent text-[13px] text-gray-900 placeholder:text-gray-400 focus:outline-none"
          />
          {filters.search && (
            <button onClick={() => setFilter("search", "")} className="text-gray-400 hover:text-gray-600">
              <X size={13} />
            </button>
          )}
        </div>

        <div className="hidden sm:block w-px h-5 bg-gray-200" />

        <PillSelect
          value={filters.listingType}
          options={LISTING_TYPES}
          onChange={(v) => setFilter("listingType", v as ListingType)}
          active={!!filters.listingType}
        />

        <PillSelect
          value={filters.propertyType}
          options={PROPERTY_TYPES}
          onChange={(v) => setFilter("propertyType", v as PropertyType)}
          active={!!filters.propertyType}
        />

        <PillSelect
          value={`${filters.minPrice}|${filters.maxPrice}`}
          options={pricePresets.map((p) => ({ value: `${p.min}|${p.max}`, label: p.label }))}
          onChange={(v) => {
            const [min, max] = v.split("|");
            setFilter("minPrice", min ? Number(min) : "");
            setFilter("maxPrice", max ? Number(max) : "");
          }}
          active={!!(filters.minPrice || filters.maxPrice)}
        />

        <PillSelect
          value={String(filters.bedrooms)}
          options={BEDROOM_OPTIONS}
          onChange={(v) => setFilter("bedrooms", v ? Number(v) : "")}
          active={filters.bedrooms !== ""}
        />

        {hasActiveFilters && (
          <button
            onClick={resetFilters}
            className="flex items-center gap-1.5 h-9 px-3 text-[13px] text-gray-500 hover:text-[#1B4332] transition-colors"
          >
            <X size={13} strokeWidth={2.5} />Clear
          </button>
        )}

        {total != null && (
          <span className="ml-auto text-[12.5px] text-gray-400 hidden sm:block flex-shrink-0">
            {total.toLocaleString()} {total === 1 ? "property" : "properties"}
          </span>
        )}
      </div>
    </div>
  );
}