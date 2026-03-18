"use client";

import Image from "next/image";
import Link  from "next/link";
import { Bed, Bath, Maximize2, MapPin } from "lucide-react";
import type { PropertySummary } from "../types/property.types";
import Badge from "@/shared/components/ui/Badge";

interface PropertyCardProps {
  property: PropertySummary;
}

function formatPrice(price: number | string): string {
  return new Intl.NumberFormat("en-ZA", {
    style:                 "currency",
    currency:              "ZAR",
    maximumFractionDigits: 0,
  }).format(Number(price));
}

function formatType(type: string | undefined): string {
  if (!type) return "";
  return type.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

function getLocation(p: PropertySummary): string {
  if (p.suburb) {
    const suburb = p.suburb.name ?? "";
    const city   = p.suburb.city?.name ?? "";
    return [suburb, city].filter(Boolean).join(", ");
  }
  const suburb = p.location?.suburb ?? "";
  const city   = p.location?.city   ?? "";
  return [suburb, city].filter(Boolean).join(", ") || "—";
}

function getImage(p: PropertySummary): string | null {
  if (p.media?.length) {
    return p.media.find((m) => m.isPrimary)?.url ?? p.media[0].url;
  }
  return p.primaryImage ?? null;
}

export default function PropertyCard({ property: p }: PropertyCardProps) {
  const image    = getImage(p);
  const location = getLocation(p);
  const type     = p.type ?? p.propertyType;
  const size     = p.size ?? p.floorSize ?? null;

  return (
    <Link
      href={`/properties/${p.id}`}
      className="group block bg-white rounded-xl border border-gray-200 shadow-sm hover:shadow-md hover:border-gray-300 transition-all duration-200 overflow-hidden"
    >
      {/* Image */}
      <div className="relative aspect-[4/3] bg-gray-100 overflow-hidden">
        {image ? (
          <Image
            src={image}
            alt={p.title}
            fill
            className="object-cover group-hover:scale-105 transition-transform duration-300"
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gray-100">
            <span className="text-gray-300 text-4xl">🏠</span>
          </div>
        )}

        {/* Listing type badge */}
        <div className="absolute top-3 left-3 flex gap-1.5">
          {p.listingType && (
            <Badge variant={p.listingType === "FOR_SALE" ? "info" : "success"}>
              {p.listingType === "FOR_SALE" ? "For Sale" : "To Let"}
            </Badge>
          )}
        </div>

        {p.status !== "ACTIVE" && (
          <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
            <Badge variant="warning">
              {p.status.charAt(0) + p.status.slice(1).toLowerCase()}
            </Badge>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-4">
        <p className="text-lg font-semibold text-gray-900 mb-0.5">
          {formatPrice(p.price)}
        </p>

        <p className="text-sm text-gray-700 font-medium truncate mb-1">{p.title}</p>

        <div className="flex items-center gap-1 text-xs text-gray-400 mb-3">
          <MapPin size={11} strokeWidth={1.75} className="flex-shrink-0" />
          <span className="truncate">{location}</span>
        </div>

        <div className="flex items-center gap-3 text-xs text-gray-500 pt-3 border-t border-gray-100 min-w-0">
          <span className="text-gray-400 text-[11px] truncate min-w-0 flex-1">
            {formatType(type)}
          </span>
          <div className="flex items-center gap-3 flex-shrink-0">
            {p.bedrooms != null && (
              <span className="flex items-center gap-1">
                <Bed size={12} strokeWidth={1.75} /> {p.bedrooms}
              </span>
            )}
            {p.bathrooms != null && (
              <span className="flex items-center gap-1">
                <Bath size={12} strokeWidth={1.75} /> {p.bathrooms}
              </span>
            )}
            {size != null && (
              <span className="flex items-center gap-1">
                <Maximize2 size={12} strokeWidth={1.75} /> {size}m²
              </span>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
}