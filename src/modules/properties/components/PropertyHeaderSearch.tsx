"use client";

// src/modules/properties/components/PropertyHeaderSearch.tsx
// Google Places autocomplete for suburb/area/city search.
// When user selects a place → flies map to that location + filters listings.
// Used inside FilterBar on the properties page.

import { useEffect, useMemo, useRef, useState } from "react";
import { Search, X, Loader2 } from "lucide-react";
import { usePropertyStore }   from "@/shared/store/property.store";
import { cn }                 from "@/shared/utils/cn";
import { useGooglePlacesAutocomplete } from "@/modules/properties/hooks/useGooglePlacesAutocomplete";

export default function PropertyHeaderSearch() {
  const search        = usePropertyStore((s) => s.filters.search);
  const setFilter     = usePropertyStore((s) => s.setFilter);
  const setUseMapBounds = usePropertyStore((s) => s.setUseMapBounds);
  const setMapBounds  = usePropertyStore((s) => s.setMapBounds);
  const setPage       = usePropertyStore((s) => s.setPage);
  const setFlyTo      = usePropertyStore((s) => s.setFlyTo);

  const [draft,    setDraft]    = useState(search);
  const [loading,  setLoading]  = useState(false);
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  // Keep draft in sync when store changes externally
  useEffect(() => { setDraft(search); }, [search]);

  useGooglePlacesAutocomplete({
    inputRef: searchInputRef,
    enabled:  true,
    onSelectLabel: (label) => {
      setDraft(label);
      setFilter("search", label);
      setLoading(false);
    },
    onSelectPlace: (place, label) => {
      try {
        const loc = place?.geometry?.location;
        if (loc && typeof loc.lat === "function" && typeof loc.lng === "function") {
          setFlyTo({ lat: loc.lat(), lng: loc.lng() });
        }
      } catch {}
      setUseMapBounds(true);
      setMapBounds(null);
      setPage(1);
      setDraft(label);
      setFilter("search", label);
      setLoading(false);
    },
  });

  function apply() {
    const next = draft.trim();
    setDraft(next);
    setFilter("search", next);
    setUseMapBounds(false);
    setMapBounds(null);
    setFlyTo(null);
    setPage(1);
  }

  function clear() {
    setDraft("");
    setFilter("search", "");
    setUseMapBounds(false);
    setMapBounds(null);
    setFlyTo(null);
    setPage(1);
  }

  return (
    <div className="flex items-center w-full">
      {/* Input */}
      <div className="relative flex-1 min-w-0">
        <Search
          size={14}
          strokeWidth={1.75}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
        />
        <input
          ref={searchInputRef}
          type="text"
          placeholder="Search suburb, area or city..."
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter") apply(); }}
          autoComplete="off"
          spellCheck={false}
          className={cn(
            "w-full h-9 pl-9 pr-8 text-[13px] text-gray-900 placeholder:text-gray-400",
            "bg-gray-50 border border-gray-200 rounded-xl",
            "focus:outline-none focus:border-[#1B4332] focus:ring-2 focus:ring-[#1B4332]/10 focus:bg-white",
            "transition-all",
          )}
        />
        {draft && (
          <button
            type="button"
            onClick={clear}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
            aria-label="Clear search"
          >
            {loading
              ? <Loader2 size={13} className="animate-spin" />
              : <X size={13} strokeWidth={2} />
            }
          </button>
        )}
      </div>
    </div>
  );
}