"use client";

import { useEffect, useMemo, useState } from "react";
import { Search, X } from "lucide-react";
import { usePropertyStore } from "@/shared/store/property.store";
import { cn } from "@/shared/utils/cn";

export default function PropertyHeaderSearch() {
  const search = usePropertyStore((s) => s.filters.search);
  const setFilter = usePropertyStore((s) => s.setFilter);

  const [draft, setDraft] = useState(search);

  useEffect(() => {
    setDraft(search);
  }, [search]);

  const canSearch = useMemo(() => draft.trim() !== search, [draft, search]);

  function apply() {
    const next = draft.trim();
    setDraft(next);
    setFilter("search", next);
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
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") apply();
          }}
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

