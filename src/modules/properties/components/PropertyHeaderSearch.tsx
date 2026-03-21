"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Search, X } from "lucide-react";
import { usePropertyStore } from "@/shared/store/property.store";
import { cn } from "@/shared/utils/cn";
import { useGooglePlacesAutocomplete } from "@/modules/properties/hooks/useGooglePlacesAutocomplete";

export default function PropertyHeaderSearch() {
  const search = usePropertyStore((s) => s.filters.search);
  const setFilter = usePropertyStore((s) => s.setFilter);
  const setUseMapBounds = usePropertyStore((s) => s.setUseMapBounds);
  const setMapBounds = usePropertyStore((s) => s.setMapBounds);
  const setPage = usePropertyStore((s) => s.setPage);
  const setFlyTo = usePropertyStore((s) => s.setFlyTo);

  const [draft, setDraft] = useState(search);
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  // Ensure Google Places dropdown is visible above our fixed header,
  // and make it match the app theme.
  useEffect(() => {
    const id = "hm-pac-style";
    if (document.getElementById(id)) return;

    const style = document.createElement("style");
    style.id = id;
    style.textContent = `
      .pac-container {
        z-index: 99999 !important;
        background: rgba(17, 24, 39, 0.98) !important; /* gray-900 */
        border: 1px solid rgba(31, 41, 55, 0.9) !important;
        border-radius: 12px !important;
        overflow: hidden !important;
        box-shadow: 0 20px 60px rgba(0,0,0,0.25) !important;
        font-family: ui-sans-serif, system-ui, -apple-system, sans-serif !important;
      }
      .pac-item {
        background: transparent !important;
        border-top: 1px solid rgba(31, 41, 55, 0.65) !important;
      }
      .pac-item:first-child {
        border-top: 0 !important;
      }
      .pac-item-selected {
        background: rgba(255, 255, 255, 0.06) !important;
      }
      .pac-item-query,
      .pac-item,
      .pac-item span {
        color: rgba(229, 231, 235, 0.95) !important; /* gray-200 */
      }
      .pac-item:hover {
        background: rgba(255, 255, 255, 0.06) !important;
      }
      .pac-matched {
        color: rgba(255,255,255,0.98) !important;
      }
    `;
    document.head.appendChild(style);
  }, []);

  useGooglePlacesAutocomplete({
    inputRef: searchInputRef,
    enabled: true,
    onSelectLabel: (label) => {
      setDraft(label);
      setFilter("search", label);
    },
    onSelectPlace: (place, label) => {
      // Map fly-to + client filtering based on map viewport.
      try {
        const loc = place?.geometry?.location;
        if (loc && typeof loc.lat === "function" && typeof loc.lng === "function") {
          setFlyTo({ lat: loc.lat(), lng: loc.lng() });
        }
      } catch {
        // no-op
      }

      setUseMapBounds(true);
      setMapBounds(null);
      setPage(1);
      // Keep filter set to the selected label
      setDraft(label);
      setFilter("search", label);
    },
  });

  useEffect(() => {
    setDraft(search);
  }, [search]);

  const canSearch = useMemo(() => draft.trim() !== search, [draft, search]);

  function apply() {
    const next = draft.trim();
    setDraft(next);
    setFilter("search", next);
    // Manual search should not keep the previous place-based viewport filter.
    setUseMapBounds(false);
    setMapBounds(null);
    setFlyTo(null);
    setPage(1);
  }

  return (
    <div className="flex items-center min-w-0">
      <div className="relative flex-1 min-w-0">
        <Search
          size={16}
          strokeWidth={1.75}
          className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
        />
        <input
          type="text"
          placeholder="Search suburb, area or city..."
          value={draft}
          ref={searchInputRef}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") apply();
          }}
          autoComplete="off"
          spellCheck={false}
          className={cn(
            "w-full h-10 pl-10 pr-9 rounded-l-lg border border-gray-700 bg-white/5 text-sm text-white placeholder:text-gray-400",
            "focus:outline-none focus:border-white/30 focus:ring-2 focus:ring-white/10"
          )}
        />
        {draft && (
          <button
            type="button"
            onClick={() => {
              setDraft("");
              setFilter("search", "");
              setUseMapBounds(false);
              setMapBounds(null);
              setFlyTo(null);
              setPage(1);
            }}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-200"
            aria-label="Clear search"
          >
            <X size={14} />
          </button>
        )}
      </div>

      <button
        type="button"
        onClick={apply}
        disabled={!canSearch && draft.trim() === search}
        className={cn(
          "h-10 px-4 rounded-r-lg border border-l-0 border-gray-700",
          "text-sm font-semibold whitespace-nowrap",
          "bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-60 disabled:cursor-not-allowed"
        )}
      >
        Search
      </button>
    </div>
  );
}

