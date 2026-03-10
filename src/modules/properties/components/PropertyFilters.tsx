"use client";

import { SlidersHorizontal, X } from "lucide-react";
import { usePropertyStore } from "@/shared/store/property.store";
import Select from "@/shared/components/ui/Select";
import Button from "@/shared/components/ui/Button";

const LISTING_TYPE_OPTIONS = [
  { value: "FOR_SALE", label: "For Sale" },
  { value: "TO_LET",   label: "To Let"   },
];

const PROPERTY_TYPE_OPTIONS = [
  { value: "HOUSE",        label: "House"        },
  { value: "APARTMENT",    label: "Apartment"    },
  { value: "TOWNHOUSE",    label: "Townhouse"    },
  { value: "VACANT_LAND",  label: "Vacant Land"  },
  { value: "FARM",         label: "Farm"         },
  { value: "COMMERCIAL",   label: "Commercial"   },
];

const BEDROOM_OPTIONS = [
  { value: "1", label: "1+" },
  { value: "2", label: "2+" },
  { value: "3", label: "3+" },
  { value: "4", label: "4+" },
  { value: "5", label: "5+" },
];

const PRICE_MIN_OPTIONS = [
  { value: "500000",   label: "R500k"   },
  { value: "1000000",  label: "R1m"     },
  { value: "1500000",  label: "R1.5m"   },
  { value: "2000000",  label: "R2m"     },
  { value: "3000000",  label: "R3m"     },
  { value: "5000000",  label: "R5m"     },
];

const PRICE_MAX_OPTIONS = [
  { value: "1000000",  label: "R1m"     },
  { value: "1500000",  label: "R1.5m"   },
  { value: "2000000",  label: "R2m"     },
  { value: "3000000",  label: "R3m"     },
  { value: "5000000",  label: "R5m"     },
  { value: "10000000", label: "R10m+"   },
];

export default function PropertyFilters() {
  const filters      = usePropertyStore((s) => s.filters);
  const setFilter    = usePropertyStore((s) => s.setFilter);
  const resetFilters = usePropertyStore((s) => s.resetFilters);

  const hasActiveFilters = Object.values(filters).some((v) => v !== "" && v !== null);

  return (
    <div className="bg-white border border-gray-200 rounded-xl shadow-sm p-4">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2 text-sm font-medium text-gray-700">
          <SlidersHorizontal size={15} strokeWidth={1.75} />
          Filters
        </div>
        {hasActiveFilters && (
          <button
            onClick={resetFilters}
            className="flex items-center gap-1 text-xs text-gray-400 hover:text-gray-700 transition-colors"
          >
            <X size={12} />
            Clear all
          </button>
        )}
      </div>

      <div className="flex flex-col gap-3">
        <Select
          label="Listing type"
          placeholder="Any"
          value={filters.listingType}
          onChange={(e) => setFilter("listingType", e.target.value as typeof filters.listingType)}
          options={LISTING_TYPE_OPTIONS}
        />

        <Select
          label="Property type"
          placeholder="Any"
          value={filters.propertyType}
          onChange={(e) => setFilter("propertyType", e.target.value as typeof filters.propertyType)}
          options={PROPERTY_TYPE_OPTIONS}
        />

        <Select
          label="Min price"
          placeholder="No min"
          value={filters.minPrice === "" ? "" : String(filters.minPrice)}
          onChange={(e) => setFilter("minPrice", e.target.value === "" ? "" : Number(e.target.value))}
          options={PRICE_MIN_OPTIONS}
        />

        <Select
          label="Max price"
          placeholder="No max"
          value={filters.maxPrice === "" ? "" : String(filters.maxPrice)}
          onChange={(e) => setFilter("maxPrice", e.target.value === "" ? "" : Number(e.target.value))}
          options={PRICE_MAX_OPTIONS}
        />

        <Select
          label="Bedrooms"
          placeholder="Any"
          value={filters.bedrooms === "" ? "" : String(filters.bedrooms)}
          onChange={(e) => setFilter("bedrooms", e.target.value === "" ? "" : Number(e.target.value))}
          options={BEDROOM_OPTIONS}
        />
      </div>
    </div>
  );
}