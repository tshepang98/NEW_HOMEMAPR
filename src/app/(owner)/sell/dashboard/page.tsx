// src/app/(owner)/sell/dashboard/page.tsx
// Redirects /sell/dashboard to the proper owner dashboard.
// The real dashboard content is here — owner sees their listings.
"use client";

import { useEffect }      from "react";
import Link               from "next/link";
import { PlusSquare, Eye, MessageSquare, AlertCircle, Loader2 } from "lucide-react";
import { useOwnerDashboard } from "@/modules/owners/hooks/useOwnerDashboard";
import { formatPrice, formatDate } from "@/shared/utils/format";
import { cn } from "@/shared/utils/cn";

export default function OwnerDashboardPage() {
  const { properties, loading, error } = useOwnerDashboard();

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 size={24} className="animate-spin text-[#1B4332]" />
      </div>
    );
  }

  return (
    <div className="p-6 sm:p-8 space-y-7" style={{ fontFamily: "'DM Sans', system-ui, sans-serif" }}>
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-[24px] font-bold text-gray-900" style={{ fontFamily: "'Fraunces', Georgia, serif" }}>
            My Listings
          </h1>
          <p className="text-[14px] text-gray-500 mt-0.5">Manage your private listings.</p>
        </div>
        <Link href="/sell/new"
          className="flex items-center gap-2 px-4 py-2.5 bg-[#1B4332] text-white text-[13.5px] font-semibold rounded-xl hover:bg-[#1B4332]/90 transition-all">
          <PlusSquare size={15} strokeWidth={2} /> New Listing
        </Link>
      </div>

      {error && (
        <div className="flex items-center gap-2.5 bg-red-50 border border-red-200 text-red-700 text-[13px] px-4 py-3 rounded-xl">
          <AlertCircle size={15} strokeWidth={1.75} /> {error}
        </div>
      )}

      {properties.length === 0 && !error && (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="w-14 h-14 rounded-2xl bg-gray-200 flex items-center justify-center mb-4">
            <span className="text-2xl">🏠</span>
          </div>
          <p className="text-[15px] font-semibold text-gray-700 mb-1">No listings yet</p>
          <p className="text-[13px] text-gray-400 mb-5">Create your first listing to get started.</p>
          <Link href="/sell/new"
            className="px-5 py-2.5 bg-[#1B4332] text-white text-[13.5px] font-semibold rounded-xl hover:bg-[#1B4332]/90 transition-all">
            Create listing
          </Link>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {properties.map((p) => (
          <div key={p.id} className="bg-white rounded-2xl border border-gray-100 overflow-hidden shadow-sm">
            {/* Cover image */}
            <div className="aspect-[16/9] bg-gray-100 relative overflow-hidden">
              {p.media?.[0]?.url ? (
                <img src={p.media[0].url} alt={p.title} className="w-full h-full object-cover" />
              ) : (
                <div className="absolute inset-0 flex items-center justify-center">
                  <p className="text-[12px] text-gray-400">No photo</p>
                </div>
              )}
              {/* Status badge */}
              <span className={cn(
                "absolute top-3 left-3 text-[11px] font-bold px-2.5 py-1 rounded-lg",
                p.status === "ACTIVE"  ? "bg-green-500 text-white" :
                p.status === "DRAFT"   ? "bg-amber-400 text-white" :
                p.status === "EXPIRED" ? "bg-red-500 text-white"   : "bg-gray-400 text-white"
              )}>
                {p.status}
                {!p.isPaid && " · Unpaid"}
              </span>
            </div>
            <div className="p-4 space-y-2">
              <p className="text-[15px] font-bold text-gray-900 truncate">{p.title}</p>
              <p className="text-[18px] font-bold text-[#1B4332]">{formatPrice(p.price)}</p>
              <div className="flex items-center justify-between text-[12px] text-gray-400">
                <span className="flex items-center gap-1"><Eye size={12} strokeWidth={1.75} />{p.viewCount ?? 0} views</span>
                <span className="flex items-center gap-1"><MessageSquare size={12} strokeWidth={1.75} />{p._count?.leads ?? 0} enquiries</span>
                {p.expiresAt && <span>Expires {formatDate(p.expiresAt)}</span>}
              </div>
              {!p.isPaid && (
                <Link href={`/sell/pay/${p.id}`}
                  className="block w-full text-center py-2 mt-1 bg-amber-500 text-white text-[13px] font-semibold rounded-xl hover:bg-amber-600 transition-all">
                  Complete payment to publish
                </Link>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}