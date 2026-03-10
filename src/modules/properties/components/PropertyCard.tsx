"use client";

import Image from "next/image";
import Link  from "next/link";
import { Bed, Bath, Car, Maximize2, MapPin } from "lucide-react";
import type { PropertySummary } from "../types/property.types";
import Badge from "@/shared/components/ui/Badge";

interface PropertyCardProps {
  property: PropertySummary;
}

function formatPrice(price: number, listingType: string): string {
  const formatted = new Intl.NumberFormat("en-ZA", {
    style:    "currency",
    currency: "ZAR",
    maximumFractionDigits: 0,
  }).format(price);
  return listingType === "TO_LET" ? `${formatted}/mo` : formatted;
}

function formatPropertyType(type: string): string {
  return type.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

export default function PropertyCard({ property }: PropertyCardProps) {
  return (
    <Link
      href={`/properties/${property.id}`}
      className="group block bg-white rounded-xl border border-gray-200 shadow-sm hover:shadow-md hover:border-gray-300 transition-all duration-200 overflow-hidden"
    >
      {/* Image */}
      <div className="relative aspect-[4/3] bg-gray-100 overflow-hidden">
        {property.primaryImage ? (
          <Image
            src={property.primaryImage}
            alt={property.title}
            fill
            className="object-cover group-hover:scale-105 transition-transform duration-300"
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gray-100">
            <span className="text-gray-300 text-4xl">🏠</span>
          </div>
        )}

        {/* Badges */}
        <div className="absolute top-3 left-3 flex gap-1.5">
          <Badge variant={property.listingType === "FOR_SALE" ? "info" : "success"}>
            {property.listingType === "FOR_SALE" ? "For Sale" : "To Let"}
          </Badge>
        </div>

        {property.status !== "ACTIVE" && (
          <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
            <Badge variant="warning">
              {property.status.charAt(0) + property.status.slice(1).toLowerCase()}
            </Badge>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-4">
        {/* Price */}
        <p className="text-lg font-semibold text-gray-900 mb-0.5">
          {formatPrice(property.price, property.listingType)}
        </p>

        {/* Title */}
        <p className="text-sm text-gray-700 font-medium truncate mb-1">{property.title}</p>

        {/* Location */}
        <div className="flex items-center gap-1 text-xs text-gray-400 mb-3">
          <MapPin size={11} strokeWidth={1.75} className="flex-shrink-0" />
          <span className="truncate">
            {property.location.suburb}, {property.location.city}
          </span>
        </div>

        {/* Stats */}
        <div className="flex items-center gap-3 text-xs text-gray-500 pt-3 border-t border-gray-100">
          <span className="text-gray-400 text-[11px]">
            {formatPropertyType(property.propertyType)}
          </span>
          <div className="flex items-center gap-3 ml-auto">
            {property.bedrooms !== null && (
              <span className="flex items-center gap-1">
                <Bed size={12} strokeWidth={1.75} />
                {property.bedrooms}
              </span>
            )}
            {property.bathrooms !== null && (
              <span className="flex items-center gap-1">
                <Bath size={12} strokeWidth={1.75} />
                {property.bathrooms}
              </span>
            )}
            {property.floorSize !== null && (
              <span className="flex items-center gap-1">
                <Maximize2 size={12} strokeWidth={1.75} />
                {property.floorSize}m²
              </span>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
}