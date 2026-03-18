"use client";

import { Home } from "lucide-react";
import PropertyCard  from "./PropertyCard";
import EmptyState    from "@/shared/components/feedback/EmptyState";
import LoadingScreen from "@/shared/components/feedback/LoadingScreen";
import { usePagination } from "@/shared/hooks/usePagination";
import type { PropertySummary } from "../types/property.types";

interface PropertyGridProps {
  properties:   PropertySummary[] | undefined | null;
  loading:      boolean;
  error:        string | null;
  total:        number;
  totalPages:   number;
  page:         number;
  onPageChange: (page: number) => void;
  layout?:      "default" | "sidebar";
}

export default function PropertyGrid({
  properties, loading, error, total, totalPages, page, onPageChange,
  layout = "default",
}: PropertyGridProps) {
  const { pages, canPrev, canNext, prev, next } = usePagination({
    totalPages,
    currentPage: page,
    onPageChange,
  });

  if (loading) return <LoadingScreen message="Loading properties..." />;

  if (error) {
    return (
      <EmptyState
        icon={<span className="text-2xl">⚠️</span>}
        title="Could not load properties"
        description={error}
      />
    );
  }

  const safeProperties = Array.isArray(properties) ? properties : [];

  if (safeProperties.length === 0) {
    return (
      <EmptyState
        icon={<Home size={22} />}
        title="No properties found"
        description="Try adjusting your filters or search term."
      />
    );
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Count */}
      <p className="text-sm text-gray-500">
        <span className="font-medium text-gray-900">{total}</span>{" "}
        {total === 1 ? "property" : "properties"} found
      </p>

      {/* Grid */}
      <div
        className={
          layout === "sidebar"
            ? "grid grid-cols-1 md:grid-cols-2 gap-5"
            : "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5"
        }
      >
        {safeProperties.map((p) => (
          <PropertyCard key={p.id} property={p} />
        ))}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-1 pt-4">
          <button
            onClick={prev}
            disabled={!canPrev}
            className="px-3 py-1.5 text-sm rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            Previous
          </button>

          {pages.map((p, i) =>
            p === "..." ? (
              <span key={`ellipsis-${i}`} className="px-2 text-gray-400 text-sm">…</span>
            ) : (
              <button
                key={p}
                onClick={() => onPageChange(p)}
                className={`w-9 h-9 text-sm rounded-lg border transition-colors ${
                  p === page
                    ? "bg-gray-900 text-white border-gray-900"
                    : "border-gray-200 text-gray-600 hover:bg-gray-50"
                }`}
              >
                {p}
              </button>
            )
          )}

          <button
            onClick={next}
            disabled={!canNext}
            className="px-3 py-1.5 text-sm rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}