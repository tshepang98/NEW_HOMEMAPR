"use client";

import { useState } from "react";
import Link          from "next/link";
import { Plus, Loader2, Pencil, Trash2, Eye } from "lucide-react";
import { useMyListings }  from "@/modules/properties/hooks/useMyListings";
import { deleteProperty } from "@/modules/properties/services/property.service";
import Badge  from "@/shared/components/ui/Badge";
import Button from "@/shared/components/ui/Button";
import type { PropertySummary } from "@/modules/properties/types/property.types";

function formatPrice(price: number | string): string {
  return new Intl.NumberFormat("en-ZA", {
    style:                 "currency",
    currency:              "ZAR",
    maximumFractionDigits: 0,
  }).format(Number(price)); // ← Number() fixes TS2769
}

function getLocation(l: PropertySummary): string {
  // Prefer structured suburb object
  if (l.suburb) {
    return [l.suburb.name, l.suburb.city?.name].filter(Boolean).join(", ");
  }
  // Optional-chain legacy location object
  const suburb = l.location?.suburb ?? "";
  const city   = l.location?.city   ?? "";
  return [suburb, city].filter(Boolean).join(", ") || "—";
}

export default function MyListingsPage() {
  const { listings, loading, error, page, totalPages, setPage, refetch } = useMyListings();
  const [deleting, setDeleting] = useState<string | null>(null);

  async function handleDelete(id: string) {
    if (!confirm("Delete this listing?")) return;
    setDeleting(id);
    try {
      await deleteProperty(id);
      refetch();
    } finally {
      setDeleting(null);
    }
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-xl font-semibold text-gray-900">My Listings</h1>
        <Link href="/new-listing">
          <Button size="sm" leftIcon={<Plus size={14} />}>New listing</Button>
        </Link>
      </div>

      {loading && (
        <div className="flex justify-center py-20">
          <Loader2 size={20} className="animate-spin text-gray-300" />
        </div>
      )}

      {error && (
        <p className="text-sm text-red-500 text-center py-10">{error}</p>
      )}

      {!loading && !error && listings.length === 0 && (
        <div className="text-center py-20">
          <p className="text-gray-400 text-sm mb-4">No listings yet.</p>
          <Link href="/new-listing">
            <Button size="sm">Create your first listing</Button>
          </Link>
        </div>
      )}

      {!loading && listings.length > 0 && (
        <div className="space-y-3">
          {listings.map((l) => (
            <div
              key={l.id}
              className="flex items-center gap-4 bg-white border border-gray-200 rounded-xl p-4 hover:border-gray-300 transition-colors"
            >
              {/* Thumbnail */}
              <div className="w-16 h-16 rounded-lg bg-gray-100 flex-shrink-0 overflow-hidden flex items-center justify-center">
                {l.media?.[0]?.url ? (
                  <img src={l.media[0].url} alt="" className="w-full h-full object-cover" />
                ) : (
                  <span className="text-2xl">🏠</span>
                )}
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-gray-900 truncate">{l.title}</p>
                {/* FIX: optional-chain location, prefer suburb object */}
                <p className="text-xs text-gray-400 truncate">{getLocation(l)}</p>
                <p className="text-xs text-gray-500 inline-flex items-center gap-1.5">
                  <Eye size={13} strokeWidth={1.75} className="text-gray-400" />
                  {l.viewCount ?? 0} {l.viewCount === 1 ? "view" : "views"}
                </p>
                <p className="text-sm font-medium text-gray-700 mt-0.5">{formatPrice(l.price)}</p>
              </div>

              {/* Status */}
              <Badge variant={l.status === "ACTIVE" ? "success" : "default"} dot>
                {l.status.charAt(0) + l.status.slice(1).toLowerCase()}
              </Badge>

              {/* Actions */}
              <div className="flex items-center gap-2 flex-shrink-0">
                <Link href={`/edit-listing/${l.id}`}>
                  <button className="p-1.5 text-gray-400 hover:text-gray-700 rounded transition-colors">
                    <Pencil size={14} />
                  </button>
                </Link>
                <button
                  onClick={() => handleDelete(l.id)}
                  disabled={deleting === l.id}
                  className="p-1.5 text-gray-400 hover:text-red-500 rounded transition-colors disabled:opacity-50"
                >
                  {deleting === l.id
                    ? <Loader2 size={14} className="animate-spin" />
                    : <Trash2 size={14} />
                  }
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-3 mt-8">
          <button
            onClick={() => setPage(page - 1)}
            disabled={page <= 1}
            className="px-3 py-1.5 text-sm border border-gray-200 rounded-lg disabled:opacity-40 hover:border-gray-300 transition-colors"
          >
            Previous
          </button>
          <span className="text-sm text-gray-500">{page} / {totalPages}</span>
          <button
            onClick={() => setPage(page + 1)}
            disabled={page >= totalPages}
            className="px-3 py-1.5 text-sm border border-gray-200 rounded-lg disabled:opacity-40 hover:border-gray-300 transition-colors"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}