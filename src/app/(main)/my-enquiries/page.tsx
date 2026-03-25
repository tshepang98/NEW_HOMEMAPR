"use client";

import { MessageSquare, Loader2 } from "lucide-react";
import Badge from "@/shared/components/ui/Badge";
import EmptyState from "@/shared/components/feedback/EmptyState";
import Link from "next/link";
import { useMyEnquiries } from "@/modules/leads/hooks/useMyEnquiries";

const STATUS_VARIANT: Record<string, "info" | "warning" | "success" | "default"> = {
  NEW:       "info",
  CONTACTED: "warning",
  QUALIFIED: "success",
  CLOSED:    "default",
};

export default function MyEnquiriesPage() {
  const { enquiries, loading, error } = useMyEnquiries();

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <div className="flex items-center gap-3 mb-6">
        <MessageSquare size={20} className="text-gray-700" />
        <h1 className="text-xl font-semibold text-gray-900">My enquiries</h1>
        {!loading && <span className="text-sm text-gray-400">({enquiries.length})</span>}
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <Loader2 size={22} className="animate-spin text-gray-300" />
        </div>
      ) : error ? (
        <EmptyState title="Could not load enquiries" description={error} />
      ) : enquiries.length === 0 ? (
        <div className="text-center py-20">
          <MessageSquare size={40} className="text-gray-200 mx-auto mb-4" strokeWidth={1.5} />
          <p className="text-gray-400 text-sm mb-2">You haven&apos;t submitted any enquiries yet.</p>
          <Link href="/properties" className="text-sm text-gray-900 font-medium underline underline-offset-2">
            Browse properties
          </Link>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {enquiries.map((e) => (
            <div key={e.id} className="bg-white border border-gray-200 rounded-xl p-4 hover:border-gray-300 transition-colors">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  {e.property ? (
                    <Link
                      href={`/properties/${e.property.id}`}
                      className="text-sm font-semibold text-gray-900 hover:underline truncate block"
                    >
                      {e.property.title}
                    </Link>
                  ) : (
                    <p className="text-sm font-semibold text-gray-900">Property enquiry</p>
                  )}
                  <p className="text-xs text-gray-400 mt-0.5">
                    {new Date(e.createdAt).toLocaleDateString("en-ZA", {
                      day: "numeric", month: "long", year: "numeric"
                    })}
                  </p>
                  <p className="text-sm text-gray-600 mt-2 line-clamp-2">{e.message}</p>
                </div>
                <Badge variant={STATUS_VARIANT[e.status] ?? "default"} dot>
                  {e.status.charAt(0) + e.status.slice(1).toLowerCase()}
                </Badge>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}