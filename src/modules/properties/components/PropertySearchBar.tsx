"use client";

import { Search, X } from "lucide-react";
import { usePropertyStore } from "@/shared/store/property.store";

export default function PropertySearchBar() {
  const search    = usePropertyStore((s) => s.filters.search);
  const setFilter = usePropertyStore((s) => s.setFilter);

  return (
    <div className="relative flex items-center">
      <Search
        size={16}
        strokeWidth={1.75}
        className="absolute left-3.5 text-gray-400 pointer-events-none"
      />
      <input
        type="text"
        placeholder="Search by area, suburb, city..."
        value={search}
        onChange={(e) => setFilter("search", e.target.value)}
        className="w-full h-11 pl-10 pr-10 rounded-xl border border-gray-200 bg-white text-sm text-gray-900 placeholder:text-gray-400 shadow-sm focus:outline-none focus:border-gray-900 focus:ring-2 focus:ring-gray-900/10"
      />
      {search && (
        <button
          onClick={() => setFilter("search", "")}
          className="absolute right-3.5 text-gray-400 hover:text-gray-600"
        >
          <X size={14} />
        </button>
      )}
    </div>
  );
}