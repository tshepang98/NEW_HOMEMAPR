"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { Bed, Bath, Maximize2, MapPin, ChevronLeft, ChevronRight, Eye } from "lucide-react";
import type { PropertySummary } from "../types/property.types";
import Badge from "@/shared/components/ui/Badge";
import { cn } from "@/shared/utils/cn";
import { propertyImageUrls } from "../utils/normalizePropertyMedia";

interface PropertyCardProps {
  property: PropertySummary;
}

function formatPrice(price: number | string): string {
  return new Intl.NumberFormat("en-ZA", {
    style: "currency",
    currency: "ZAR",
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
    const city = p.suburb.city?.name ?? "";
    return [suburb, city].filter(Boolean).join(", ");
  }
  const suburb = p.location?.suburb ?? "";
  const city = p.location?.city ?? "";
  return [suburb, city].filter(Boolean).join(", ") || "—";
}

function CardImageCarousel({ p, urls }: { p: PropertySummary; urls: string[] }) {
  const [slide, setSlide] = useState(0);
  const n = urls.length;

  useEffect(() => {
    setSlide(0);
  }, [p.id]);

  const go = (delta: number, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setSlide((i) => (i + delta + n) % n);
  };

  return (
    <div className="relative aspect-[4/3] bg-gray-100 overflow-hidden">
      {urls.map((url, i) => (
        <div
          key={`${p.id}-${i}-${url.slice(-32)}`}
          className={cn(
            "absolute inset-0 transition-opacity duration-300",
            i === slide ? "z-[2] opacity-100" : "z-0 opacity-0 pointer-events-none"
          )}
        >
          <Image
            src={url}
            alt=""
            fill
            className="object-cover group-hover:scale-105 transition-transform duration-300"
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          />
        </div>
      ))}

      <Link
        href={`/properties/${p.id}`}
        className="absolute inset-0 z-[6]"
        aria-label={`View ${p.title}`}
      />

      <button
        type="button"
        aria-label="Previous photo"
        className="absolute left-2 top-1/2 z-20 -translate-y-1/2 flex h-8 w-8 items-center justify-center rounded-full bg-white/95 text-gray-800 shadow-md border border-gray-200/80 hover:bg-white transition-opacity opacity-90 hover:opacity-100"
        onClick={(e) => go(-1, e)}
      >
        <ChevronLeft size={18} strokeWidth={2} />
      </button>
      <button
        type="button"
        aria-label="Next photo"
        className="absolute right-2 top-1/2 z-20 -translate-y-1/2 flex h-8 w-8 items-center justify-center rounded-full bg-white/95 text-gray-800 shadow-md border border-gray-200/80 hover:bg-white transition-opacity opacity-90 hover:opacity-100"
        onClick={(e) => go(1, e)}
      >
        <ChevronRight size={18} strokeWidth={2} />
      </button>

      <div
        className="absolute bottom-2 left-0 right-0 z-20 flex justify-center gap-1 pointer-events-none"
        aria-hidden
      >
        {urls.map((_, i) => (
          <span
            key={i}
            className={cn(
              "h-1.5 rounded-full transition-all",
              i === slide ? "w-4 bg-white shadow-sm" : "w-1.5 bg-white/60"
            )}
          />
        ))}
      </div>
    </div>
  );
}

export default function PropertyCard({ property: p }: PropertyCardProps) {
  const urls = propertyImageUrls(p);
  const location = getLocation(p);
  const type = p.type ?? p.propertyType;
  const size = p.size ?? p.floorSize ?? null;
  const views = p.viewCount ?? 0;

  const badges = (
    <>
      <div className="absolute top-3 left-3 z-30 flex gap-1.5 pointer-events-none">
        {p.listingType && (
          <Badge variant={p.listingType === "FOR_SALE" ? "info" : "success"}>
            {p.listingType === "FOR_SALE" ? "For Sale" : "To Let"}
          </Badge>
        )}
      </div>

      {p.status !== "ACTIVE" && (
        <div className="absolute inset-0 z-[25] bg-black/40 flex items-center justify-center pointer-events-none">
          <Badge variant="warning">
            {p.status.charAt(0) + p.status.slice(1).toLowerCase()}
          </Badge>
        </div>
      )}
    </>
  );

  if (urls.length > 1) {
    return (
      <article className="group bg-white rounded-xl border border-gray-200 shadow-sm hover:shadow-md hover:border-gray-300 transition-all duration-200 overflow-hidden">
        <div className="relative">
          <CardImageCarousel p={p} urls={urls} />
          {badges}
        </div>
        <Link
          href={`/properties/${p.id}`}
          className="block p-4 focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-gray-900"
        >
          <p className="text-lg font-semibold text-gray-900 mb-0.5">{formatPrice(p.price)}</p>
          <p className="text-sm text-gray-700 font-medium truncate mb-1">{p.title}</p>
          <div className="flex items-center gap-1 text-xs text-gray-400 mb-3">
            <MapPin size={11} strokeWidth={1.75} className="flex-shrink-0" />
            <span className="truncate">{location}</span>
          </div>
          <div className="flex items-center gap-2 text-xs text-gray-500 mb-3">
            <span className="inline-flex items-center gap-1 text-gray-400">
              <Eye size={12} strokeWidth={1.75} />
              {views} {views === 1 ? "view" : "views"}
            </span>
          </div>
          <div className="flex items-center gap-3 text-xs text-gray-500 pt-3 border-t border-gray-100 min-w-0">
            <span className="text-gray-400 text-[11px] truncate min-w-0 flex-1">{formatType(type)}</span>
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
        </Link>
      </article>
    );
  }

  const image = urls[0] ?? null;

  return (
    <Link
      href={`/properties/${p.id}`}
      className="group block bg-white rounded-xl border border-gray-200 shadow-sm hover:shadow-md hover:border-gray-300 transition-all duration-200 overflow-hidden"
    >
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

      <div className="p-4">
        <p className="text-lg font-semibold text-gray-900 mb-0.5">{formatPrice(p.price)}</p>
        <p className="text-sm text-gray-700 font-medium truncate mb-1">{p.title}</p>
        <div className="flex items-center gap-1 text-xs text-gray-400 mb-3">
          <MapPin size={11} strokeWidth={1.75} className="flex-shrink-0" />
          <span className="truncate">{location}</span>
        </div>
          <div className="flex items-center gap-2 text-xs text-gray-500 mb-3">
            <span className="inline-flex items-center gap-1 text-gray-400">
              <Eye size={12} strokeWidth={1.75} />
              {views} {views === 1 ? "view" : "views"}
            </span>
          </div>
        <div className="flex items-center gap-3 text-xs text-gray-500 pt-3 border-t border-gray-100 min-w-0">
          <span className="text-gray-400 text-[11px] truncate min-w-0 flex-1">{formatType(type)}</span>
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
