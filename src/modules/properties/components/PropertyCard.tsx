"use client";

// src/modules/properties/components/PropertyCard.tsx
// ─────────────────────────────────────────────────────────────────────────────
// Rule: Component only — JSX, props, UI logic.
// Single Responsibility: renders one property card.
// Open/Closed: extend via props, never modify internals for new features.
// ─────────────────────────────────────────────────────────────────────────────

import { useState }   from "react";
import Link           from "next/link";
import Image          from "next/image";
import {
  Bed, Bath, Car, Maximize2, Heart,
  MapPin, CheckCircle, Star, Eye,
} from "lucide-react";
import {
  formatPrice,
  formatPropertyType,
  formatListingType,
  formatSize,
} from "@/shared/utils/format";
import { cn }                from "@/shared/utils/cn";
import type { PropertySummary } from "../types/property.types";

export type Property = PropertySummary;

// ─── Props ────────────────────────────────────────────────────────────────

interface PropertyCardProps {
  property:      Property;
  isFavourited?: boolean;
  onFavourite?:  (id: string) => void;
}

// ─── Skeleton ─────────────────────────────────────────────────────────────

export function PropertyCardSkeleton() {
  return (
    <div className="bg-white rounded-2xl overflow-hidden border border-gray-100 animate-pulse">
      <div className="aspect-[4/3] bg-gray-200" />
      <div className="p-4 space-y-3">
        <div className="h-5 bg-gray-200 rounded-lg w-2/3" />
        <div className="h-4 bg-gray-200 rounded-lg w-1/2" />
        <div className="flex gap-3">
          {[1,2,3].map(i => <div key={i} className="h-4 bg-gray-200 rounded w-12" />)}
        </div>
        <div className="h-px bg-gray-100" />
        <div className="flex justify-between items-center">
          <div className="h-4 bg-gray-200 rounded-lg w-24" />
          <div className="h-4 bg-gray-200 rounded w-16" />
        </div>
      </div>
    </div>
  );
}

// ─── View count display ───────────────────────────────────────────────────
// Separate sub-component — Single Responsibility

function ViewCount({ count }: { count: number | null | undefined }) {
  const n = count ?? 0;
  if (n <= 0) return null;
  return (
    <span className="flex items-center gap-1 text-[11.5px] text-gray-400 flex-shrink-0">
      <Eye size={12} strokeWidth={1.75} />
      {n.toLocaleString("en-ZA")}
    </span>
  );
}

// ─── Agent avatar ─────────────────────────────────────────────────────────

function AgentAvatar({ agent }: { agent: Property["agent"] }) {
  if (!agent) {
    return (
      <div className="w-6 h-6 rounded-full bg-gray-200 flex-shrink-0 flex items-center justify-center">
        <span className="text-[9px] font-bold text-gray-500">P</span>
      </div>
    );
  }
  return (
    <div className="w-6 h-6 rounded-full bg-[#1B4332]/10 flex-shrink-0 flex items-center justify-center overflow-hidden">
      {agent.avatarUrl ? (
        <Image
          src={agent.avatarUrl}
          alt=""
          width={24}
          height={24}
          className="object-cover w-full h-full"
        />
      ) : (
        <span className="text-[9px] font-bold text-[#1B4332]">
          {agent.firstName?.[0] ?? "A"}
        </span>
      )}
    </div>
  );
}

// ─── Main card ────────────────────────────────────────────────────────────

export default function PropertyCard({
  property,
  isFavourited = false,
  onFavourite,
}: PropertyCardProps) {
  const [imgError, setImgError] = useState(false);
  const [favLocal, setFavLocal] = useState(isFavourited);

  const coverUrl = !imgError && property.media?.[0]?.url
    ? property.media[0].url
    : null;

  const location = [
    property.suburb?.name,
    property.suburb?.city?.name,
  ].filter(Boolean).join(", ");

  const isFeatured = property.tier === "FEATURED";

  function handleFavClick(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    setFavLocal((v) => !v);
    onFavourite?.(property.id);
  }

  return (
    <Link
      href={`/properties/${property.id}`}
      className="group block bg-white rounded-2xl overflow-hidden border border-gray-100 hover:border-gray-200 hover:shadow-[0_8px_30px_rgba(0,0,0,0.08)] transition-all duration-200"
    >
      {/* ── Image ── */}
      <div className="relative aspect-[4/3] bg-gray-100 overflow-hidden">
        {coverUrl ? (
          <Image
            src={coverUrl}
            alt={property.title}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-cover group-hover:scale-[1.03] transition-transform duration-300"
            onError={() => setImgError(true)}
          />
        ) : (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-gray-100">
            <Maximize2 size={22} className="text-gray-300 mb-1" strokeWidth={1.5} />
            <p className="text-[11px] text-gray-400">No photo</p>
          </div>
        )}

        {/* Top-left: listing type + featured badge */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5">
          <span className={cn(
            "inline-flex items-center px-2.5 py-1 rounded-lg text-[11px] font-semibold",
            property.listingType === "TO_LET"
              ? "bg-blue-600 text-white"
              : "bg-[#1B4332] text-white",
          )}>
            {formatListingType(property.listingType) || "For Sale"}
          </span>
          {isFeatured && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-[#C9A96E] text-white">
              <Star size={10} strokeWidth={2.5} />
              Featured
            </span>
          )}
        </div>

        {/* Top-right: favourite button */}
        <button
          onClick={handleFavClick}
          aria-label={favLocal ? "Remove from saved" : "Save property"}
          className={cn(
            "absolute top-3 right-3 w-8 h-8 rounded-full flex items-center justify-center transition-all",
            favLocal
              ? "bg-red-500 text-white"
              : "bg-white/90 backdrop-blur-sm text-gray-500 hover:text-red-500 hover:bg-white",
          )}
        >
          <Heart
            size={15}
            strokeWidth={2}
            className={cn(favLocal && "fill-current")}
          />
        </button>

        {/* Bottom-right: photo count */}
        {property.media.length > 1 && (
          <div className="absolute bottom-3 right-3 bg-black/50 backdrop-blur-sm text-white text-[11px] font-medium px-2 py-0.5 rounded-md">
            +{property.media.length - 1}
          </div>
        )}
      </div>

      {/* ── Content ── */}
      <div className="p-4">
        {/* Price + type */}
        <div className="flex items-start justify-between gap-2 mb-1.5">
          <p className="text-[19px] font-bold text-gray-900 leading-tight">
            {formatPrice(property.price)}
          </p>
          <span className="text-[11px] text-gray-400 bg-gray-100 px-2 py-0.5 rounded-md font-medium flex-shrink-0 mt-0.5">
            {formatPropertyType(property.type)}
          </span>
        </div>

        {/* Title */}
        <h3 className="text-[14px] font-semibold text-gray-800 leading-snug line-clamp-1 mb-1">
          {property.title}
        </h3>

        {/* Location */}
        {location && (
          <div className="flex items-center gap-1 mb-3">
            <MapPin size={12} className="text-gray-400 flex-shrink-0" strokeWidth={1.75} />
            <p className="text-[12.5px] text-gray-500 truncate">{location}</p>
          </div>
        )}

        {/* Specs */}
        {(property.bedrooms || property.bathrooms || property.parkingSpaces || property.size) ? (
          <div className="flex items-center gap-3 mb-3 text-[12.5px] text-gray-600">
            {(property.bedrooms ?? 0) > 0 && (
              <span className="flex items-center gap-1">
                <Bed size={13} strokeWidth={1.75} className="text-gray-400" />
                {property.bedrooms}
              </span>
            )}
            {(property.bathrooms ?? 0) > 0 && (
              <span className="flex items-center gap-1">
                <Bath size={13} strokeWidth={1.75} className="text-gray-400" />
                {property.bathrooms}
              </span>
            )}
            {(property.parkingSpaces ?? 0) > 0 && (
              <span className="flex items-center gap-1">
                <Car size={13} strokeWidth={1.75} className="text-gray-400" />
                {property.parkingSpaces}
              </span>
            )}
            {property.size && (
              <span className="flex items-center gap-1 ml-auto">
                <Maximize2 size={12} strokeWidth={1.75} className="text-gray-400" />
                {formatSize(property.size)}
              </span>
            )}
          </div>
        ) : null}

        {/* Divider */}
        <div className="h-px bg-gray-100 mb-3" />

        {/* Agent + view count */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <AgentAvatar agent={property.agent} />
            <p className="text-[12px] text-gray-500 truncate">
              {property.agent
                ? `${property.agent.firstName} ${property.agent.lastName}`
                : "Private Seller"}
            </p>
            {property.agent?.verified && (
              <CheckCircle
                size={12}
                className="text-[#1B4332] flex-shrink-0"
                strokeWidth={2}
              />
            )}
          </div>
          <ViewCount count={property.viewCount} />
        </div>
      </div>
    </Link>
  );
}