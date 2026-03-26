"use client";

import { useState, useRef, useEffect } from "react";
import { useRouter }   from "next/navigation";
import { Search, X, Loader2, Home, MapPin, Building2 } from "lucide-react";
import { useDebounce } from "@/shared/hooks/useDebounce";
import { apiClient }   from "@/shared/services/api.client";
import { API }         from "@/config/api.config";
import { usePropertyStore } from "@/shared/store/property.store";

// Matches the actual API response shape
interface AutocompleteItem {
  type:     "property" | "suburb" | "city";
  id:       string;
  label:    string;
  subLabel: string;
}

const TYPE_ICON = {
  property: Home,
  suburb:   MapPin,
  city:     Building2,
} as const;

const TYPE_LABEL = {
  property: "Property",
  suburb:   "Suburb",
  city:     "City",
} as const;

export default function PropertySearchBar() {
  const router = useRouter();
  const store  = usePropertyStore();

  const [query,    setQuery]    = useState(store.filters.search ?? "");
  const [results,  setResults]  = useState<AutocompleteItem[]>([]);
  const [open,     setOpen]     = useState(false);
  const [fetching, setFetching] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef     = useRef<HTMLInputElement>(null);
  const debouncedQ   = useDebounce(query, 300);

  // Fetch autocomplete suggestions
  useEffect(() => {
    if (debouncedQ.trim().length < 2) {
      // Avoid setState synchronously inside the effect callback
      Promise.resolve().then(() => {
        setResults([]);
        setOpen(false);
        setFetching(false);
      });
      return;
    }
    Promise.resolve().then(() => setFetching(true));
    apiClient<Record<string, unknown>>(
      `${API.properties.autocomplete}?q=${encodeURIComponent(debouncedQ)}`,
      { method: "GET", auth: false }
    )
      .then(({ data }) => {
        const d = data as Record<string, unknown>;
        if (d?.success === true && Array.isArray(d.data)) {
          setResults(d.data as AutocompleteItem[]);
          setOpen((d.data as AutocompleteItem[]).length > 0);
        }
      })
      .catch(() => {})
      .finally(() => setFetching(false));
  }, [debouncedQ]);

  // Close on outside click
  useEffect(() => {
    function handler(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  function handleSearch(e?: React.FormEvent) {
    e?.preventDefault();
    if (!query.trim()) return;
    store.setFilter("search", query.trim());
    setOpen(false);
    router.push("/properties");
  }

  function handleSelect(item: AutocompleteItem) {
    setOpen(false);
    if (item.type === "property") {
      // Navigate directly to property detail
      router.push(`/properties/${item.id}`);
    } else {
      // Filter by suburb or city — set search term and navigate to list
      setQuery(item.label);
      store.setFilter("search", item.label);
      router.push("/properties");
    }
  }

  function handleClear() {
    setQuery("");
    setResults([]);
    setOpen(false);
    store.setFilter("search", "");
    inputRef.current?.focus();
  }

  return (
    <div ref={containerRef} className="relative w-full">
      <form onSubmit={handleSearch}>
        <div className="relative flex items-center">
          <Search
            size={15}
            className="absolute left-3.5 text-gray-400 pointer-events-none"
            strokeWidth={1.75}
          />
          <input
            ref={inputRef}
            id="property-search"
            name="q"
            type="search"
            placeholder="Search suburb, city or property..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => results.length > 0 && setOpen(true)}
            autoComplete="off"
            className="w-full pl-9 pr-9 py-2 text-sm bg-white/10 text-white placeholder:text-gray-400 border border-gray-700 rounded-lg focus:outline-none focus:border-gray-400 focus:bg-white/15 transition-colors"
          />
          <div className="absolute right-3 flex items-center gap-1">
            {fetching && <Loader2 size={13} className="animate-spin text-gray-400" />}
            {query && !fetching && (
              <button
                type="button"
                onClick={handleClear}
                className="text-gray-400 hover:text-white transition-colors"
                aria-label="Clear"
              >
                <X size={13} />
              </button>
            )}
          </div>
        </div>
      </form>

      {/* Dropdown */}
      {open && results.length > 0 && (
        <div className="absolute top-full left-0 right-0 mt-1.5 bg-white border border-gray-200 rounded-xl shadow-xl overflow-hidden z-50">
          {results.map((item, idx) => {
            const Icon = TYPE_ICON[item.type];
            return (
              <button
                key={`${item.type}-${item.id}-${idx}`}
                type="button"
                onClick={() => handleSelect(item)}
                className="w-full flex items-center gap-3 px-4 py-2.5 text-left hover:bg-gray-50 transition-colors border-b border-gray-50 last:border-0"
              >
                <div className="w-7 h-7 rounded-lg bg-gray-100 flex items-center justify-center flex-shrink-0">
                  <Icon size={13} className="text-gray-500" strokeWidth={1.75} />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-gray-900 truncate">{item.label}</p>
                  <p className="text-xs text-gray-400">{item.subLabel}</p>
                </div>
                <span className="text-[10px] text-gray-300 flex-shrink-0 uppercase tracking-wide">
                  {TYPE_LABEL[item.type]}
                </span>
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => handleSearch()}
            className="w-full px-4 py-2.5 text-xs text-gray-500 hover:bg-gray-50 transition-colors text-center border-t border-gray-100"
          >
            Search all results for &ldquo;{query}&rdquo;
          </button>
        </div>
      )}
    </div>
  );
}