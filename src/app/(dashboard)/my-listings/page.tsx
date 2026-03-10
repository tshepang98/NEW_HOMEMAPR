"use client";

import { useState } from "react";
import Link from "next/link";
import { PlusSquare, Pencil, Trash2, Loader2, Eye } from "lucide-react";
import { useMyListings } from "@/modules/properties/hooks/useMyListings";
import * as listingService from "@/modules/listings/services/listing.service";
import { useUiStore }  from "@/shared/store/ui.store";
import Badge   from "@/shared/components/ui/Badge";
import Button  from "@/shared/components/ui/Button";
import Modal   from "@/shared/components/ui/Modal";
import EmptyState from "@/shared/components/feedback/EmptyState";
import { usePagination } from "@/shared/hooks/usePagination";

export default function MyListingsPage() {
  const addToast = useUiStore((s) => s.addToast);
  const { listings, loading, error, total, totalPages, page, setPage, refetch } = useMyListings();

  const [deleteId,      setDeleteId]      = useState<string | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const { pages, canPrev, canNext, prev, next } = usePagination({
    totalPages,
    currentPage: page,
    onPageChange: setPage,
  });

  async function confirmDelete() {
    if (!deleteId) return;
    setDeleteLoading(true);
    try {
      const { data } = await listingService.deleteListing(deleteId);
      if (data.success) {
        addToast("Listing deleted.", "success");
        setDeleteId(null);
        refetch();
      } else {
        addToast("message" in data ? data.message : "Failed to delete.", "error");
      }
    } catch {
      addToast("Something went wrong.", "error");
    } finally {
      setDeleteLoading(false);
    }
  }

  return (
    <div className="flex flex-col gap-6 max-w-4xl">

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-lg font-semibold text-gray-900">My Listings</h1>
          <p className="text-sm text-gray-400 mt-0.5">{total} listing{total !== 1 ? "s" : ""}</p>
        </div>
        <Link href="/new-listing">
          <Button leftIcon={<PlusSquare size={14} strokeWidth={1.75} />}>
            New listing
          </Button>
        </Link>
      </div>

      {/* Table */}
      {loading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 size={22} className="animate-spin text-gray-300" />
        </div>
      ) : error ? (
        <EmptyState title="Could not load listings" description={error} />
      ) : listings.length === 0 ? (
        <EmptyState
          title="No listings yet"
          description="Create your first listing to get started."
          action={
            <Link href="/new-listing">
              <Button leftIcon={<PlusSquare size={14} />}>New listing</Button>
            </Link>
          }
        />
      ) : (
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50">
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Property</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider hidden sm:table-cell">Price</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider hidden md:table-cell">Type</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Status</th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {listings.map((l) => (
                  <tr key={l.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-gray-100 flex-shrink-0 overflow-hidden">
                          {l.primaryImage && (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={l.primaryImage} alt="" className="w-full h-full object-cover" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="font-medium text-gray-900 truncate max-w-[180px]">{l.title}</p>
                          <p className="text-xs text-gray-400 truncate">{l.location.suburb}, {l.location.city}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 hidden sm:table-cell text-gray-700">
                      {new Intl.NumberFormat("en-ZA", { style: "currency", currency: "ZAR", maximumFractionDigits: 0 }).format(l.price)}
                      {l.listingType === "TO_LET" && <span className="text-gray-400 text-xs">/mo</span>}
                    </td>
                    <td className="px-4 py-3 hidden md:table-cell">
                      <Badge variant="outline">
                        {l.listingType === "FOR_SALE" ? "For Sale" : "To Let"}
                      </Badge>
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant={l.status === "ACTIVE" ? "success" : "default"} dot>
                        {l.status.charAt(0) + l.status.slice(1).toLowerCase()}
                      </Badge>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1">
                        <Link href={`/properties/${l.id}`}>
                          <button className="p-1.5 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors">
                            <Eye size={14} strokeWidth={1.75} />
                          </button>
                        </Link>
                        <Link href={`/new-listing?edit=${l.id}`}>
                          <button className="p-1.5 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors">
                            <Pencil size={14} strokeWidth={1.75} />
                          </button>
                        </Link>
                        <button
                          onClick={() => setDeleteId(l.id)}
                          className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                        >
                          <Trash2 size={14} strokeWidth={1.75} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-1 px-4 py-3 border-t border-gray-100">
              <button onClick={prev} disabled={!canPrev} className="px-3 py-1.5 text-sm rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed">Previous</button>
              {pages.map((p, i) =>
                p === "..." ? (
                  <span key={`e-${i}`} className="px-2 text-gray-400 text-sm">…</span>
                ) : (
                  <button key={p} onClick={() => setPage(p)} className={`w-9 h-9 text-sm rounded-lg border transition-colors ${p === page ? "bg-gray-900 text-white border-gray-900" : "border-gray-200 text-gray-600 hover:bg-gray-50"}`}>{p}</button>
                )
              )}
              <button onClick={next} disabled={!canNext} className="px-3 py-1.5 text-sm rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed">Next</button>
            </div>
          )}
        </div>
      )}

      {/* Delete confirm modal */}
      <Modal
        open={!!deleteId}
        onClose={() => setDeleteId(null)}
        title="Delete listing"
        description="This action cannot be undone. The listing will be permanently removed."
        size="sm"
      >
        <div className="flex gap-3 justify-end mt-2">
          <Button variant="secondary" onClick={() => setDeleteId(null)}>Cancel</Button>
          <Button variant="danger" loading={deleteLoading} onClick={confirmDelete}>Delete</Button>
        </div>
      </Modal>
    </div>
  );
}