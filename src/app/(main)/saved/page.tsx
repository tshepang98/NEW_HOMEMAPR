"use client";

// src/app/(main)/saved/page.tsx
// Rule: page is thin — uses hook for data, components for UI.

import Link                    from "next/link";
import Image                   from "next/image";
import {
  Heart, MapPin, Bed, Bath, Maximize2,
  Loader2, AlertCircle, ArrowRight, Trash2,
} from "lucide-react";
import { useSavedProperties, type SavedProperty }  from "@/modules/favourites/hooks/useSavedProperties";
import { formatPrice, formatPropertyType, formatListingType, formatSize } from "@/shared/utils/format";
import { useAuthStore }        from "@/shared/store/auth.store";

// ─── Empty state ──────────────────────────────────────────────────────────

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center py-24 text-center">
      <div className="w-16 h-16 rounded-2xl bg-gray-100 flex items-center justify-center mb-4">
        <Heart size={28} className="text-gray-300" strokeWidth={1.5} />
      </div>
      <p className="text-[16px] font-semibold text-gray-700 mb-1">No saved properties</p>
      <p className="text-[14px] text-gray-400 mb-6 max-w-xs">
        Tap the heart on any property to save it here for later.
      </p>
      <Link
        href="/properties"
        className="flex items-center gap-2 px-5 py-2.5 bg-[#1B4332] text-white text-[14px] font-semibold rounded-xl hover:bg-[#1B4332]/90 transition-all"
      >
        Browse properties <ArrowRight size={15} strokeWidth={2} />
      </Link>
    </div>
  );
}

// ─── Saved property card ──────────────────────────────────────────────────

function SavedCard({
  item,
  onRemove,
}: {
  item:     SavedProperty;
  onRemove: (propertyId: string) => void;
}) {
  const p      = item.property;
  const cover  = p.media?.[0]?.url;
  const location = [p.suburb?.name, p.suburb?.city?.name].filter(Boolean).join(", ");

  return (
    <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden hover:shadow-[0_4px_20px_rgba(0,0,0,0.07)] transition-all group">
      {/* Image */}
      <div className="relative aspect-[16/9] bg-gray-100 overflow-hidden">
        {cover ? (
          <Image
            src={cover}
            alt={p.title}
            fill
            sizes="(max-width: 640px) 100vw, 50vw"
            className="object-cover group-hover:scale-[1.02] transition-transform duration-300"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center">
            <p className="text-[12px] text-gray-400">No photo</p>
          </div>
        )}
        <span className={[
          "absolute top-3 left-3 text-[11px] font-semibold px-2.5 py-1 rounded-lg",
          p.listingType === "TO_LET" ? "bg-blue-600 text-white" : "bg-[#1B4332] text-white",
        ].join(" ")}>
          {formatListingType(p.listingType) || "For Sale"}
        </span>
        <button
          onClick={() => onRemove(p.id)}
          className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/90 backdrop-blur-sm flex items-center justify-center text-red-500 hover:bg-red-50 transition-all"
          aria-label="Remove from saved"
        >
          <Trash2 size={14} strokeWidth={2} />
        </button>
      </div>

      {/* Content */}
      <div className="p-4">
        <p className="text-[18px] font-bold text-gray-900 mb-0.5">{formatPrice(p.price)}</p>
        <Link
          href={`/properties/${p.id}`}
          className="text-[14px] font-semibold text-gray-800 hover:text-[#1B4332] transition-colors line-clamp-1 block mb-1"
        >
          {p.title}
        </Link>
        {location && (
          <div className="flex items-center gap-1 mb-3">
            <MapPin size={12} className="text-gray-400 flex-shrink-0" strokeWidth={1.75} />
            <p className="text-[12.5px] text-gray-500 truncate">{location}</p>
          </div>
        )}
        <div className="flex items-center gap-3 text-[12.5px] text-gray-500 mb-3">
          {(p.bedrooms ?? 0) > 0 && (
            <span className="flex items-center gap-1"><Bed size={12} strokeWidth={1.75} className="text-gray-400" />{p.bedrooms}</span>
          )}
          {(p.bathrooms ?? 0) > 0 && (
            <span className="flex items-center gap-1"><Bath size={12} strokeWidth={1.75} className="text-gray-400" />{p.bathrooms}</span>
          )}
          {p.size && (
            <span className="flex items-center gap-1 ml-auto"><Maximize2 size={12} strokeWidth={1.75} className="text-gray-400" />{formatSize(p.size)}</span>
          )}
        </div>
        <Link
          href={`/properties/${p.id}`}
          className="flex items-center justify-center gap-1.5 w-full h-9 border border-[#1B4332]/30 text-[#1B4332] text-[13px] font-semibold rounded-xl hover:bg-[#1B4332] hover:text-white transition-all"
        >
          View property <ArrowRight size={13} strokeWidth={2} />
        </Link>
      </div>
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────

export default function SavedPage() {
  const isLoggedIn           = useAuthStore((s) => s.isLoggedIn);
  const { saved, loading, error, remove } = useSavedProperties();

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10" style={{ fontFamily: "'DM Sans', system-ui, sans-serif" }}>
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-[26px] font-bold text-gray-900" style={{ fontFamily: "'Fraunces', Georgia, serif" }}>
          Saved Properties
        </h1>
        <p className="text-[14px] text-gray-500 mt-1">
          {saved.length > 0
            ? `${saved.length} saved ${saved.length === 1 ? "property" : "properties"}`
            : "Properties you save will appear here"}
        </p>
      </div>

      {/* Not logged in */}
      {!isLoggedIn && (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <p className="text-[15px] font-semibold text-gray-700 mb-2">Sign in to see your saved properties</p>
          <Link href="/login?next=/saved"
            className="mt-4 px-5 py-2.5 bg-[#1B4332] text-white text-[14px] font-semibold rounded-xl hover:bg-[#1B4332]/90 transition-all">
            Sign in
          </Link>
        </div>
      )}

      {/* Loading */}
      {isLoggedIn && loading && (
        <div className="flex justify-center py-20">
          <Loader2 size={24} className="animate-spin text-[#1B4332]" />
        </div>
      )}

      {/* Error */}
      {isLoggedIn && error && (
        <div className="flex items-center gap-2.5 bg-red-50 border border-red-200 text-red-700 text-[13px] px-4 py-3 rounded-xl">
          <AlertCircle size={15} strokeWidth={1.75} /> {error}
        </div>
      )}

      {/* Empty */}
      {isLoggedIn && !loading && !error && saved.length === 0 && <EmptyState />}

      {/* Grid */}
      {isLoggedIn && !loading && saved.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {saved.map((item) => (
            <SavedCard key={item.id} item={item} onRemove={remove} />
          ))}
        </div>
      )}
    </div>
  );
}