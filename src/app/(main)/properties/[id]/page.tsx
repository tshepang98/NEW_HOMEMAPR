"use client";

import { useParams, useRouter } from "next/navigation";
import Image from "next/image";
import {
  ArrowLeft, Bed, Bath, Car, Maximize2,
  MapPin, Phone, Mail,
} from "lucide-react";
import { useProperty } from "@/modules/properties/hooks/useProperty";
import LoadingScreen   from "@/shared/components/feedback/LoadingScreen";
import Badge           from "@/shared/components/ui/Badge";
import Button          from "@/shared/components/ui/Button";

function formatPrice(price: number, listingType: string): string {
  const formatted = new Intl.NumberFormat("en-ZA", {
    style: "currency", currency: "ZAR", maximumFractionDigits: 0,
  }).format(price);
  return listingType === "TO_LET" ? `${formatted}/mo` : formatted;
}

export default function PropertyDetailPage() {
  const params   = useParams();
  const router   = useRouter();
  const id       = typeof params.id === "string" ? params.id : "";
  const { property, loading, error } = useProperty(id);

  if (loading) return <LoadingScreen message="Loading property..." />;

  if (error || !property) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center">
        <p className="text-gray-500 mb-4">{error ?? "Property not found."}</p>
        <Button onClick={() => router.back()} variant="secondary">
          Go back
        </Button>
      </div>
    );
  }

  const primaryImage = property.media.find((m) => m.isPrimary)?.url
    ?? property.media[0]?.url
    ?? null;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6">

      {/* Back */}
      <button
        onClick={() => router.back()}
        className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-900 mb-5 transition-colors"
      >
        <ArrowLeft size={15} strokeWidth={2} />
        Back to listings
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Left — images + details */}
        <div className="lg:col-span-2 flex flex-col gap-5">

          {/* Primary image */}
          <div className="relative aspect-[16/9] rounded-xl overflow-hidden bg-gray-100">
            {primaryImage ? (
              <Image src={primaryImage} alt={property.title} fill className="object-cover" sizes="(max-width: 1024px) 100vw, 66vw" />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <span className="text-6xl">🏠</span>
              </div>
            )}
            <div className="absolute top-3 left-3 flex gap-1.5">
              <Badge variant={property.listingType === "FOR_SALE" ? "info" : "success"}>
                {property.listingType === "FOR_SALE" ? "For Sale" : "To Let"}
              </Badge>
            </div>
          </div>

          {/* Thumbnail strip */}
          {property.media.length > 1 && (
            <div className="flex gap-2 overflow-x-auto pb-1">
              {property.media.slice(0, 6).map((m) => (
                <div key={m.id} className="relative w-20 h-16 flex-shrink-0 rounded-lg overflow-hidden bg-gray-100">
                  <Image src={m.url} alt="" fill className="object-cover" sizes="80px" />
                </div>
              ))}
            </div>
          )}

          {/* Description */}
          <div>
            <h2 className="text-base font-semibold text-gray-900 mb-2">About this property</h2>
            <p className="text-sm text-gray-600 leading-relaxed whitespace-pre-line">
              {property.description}
            </p>
          </div>

          {/* Features */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {property.bedrooms !== null && (
              <div className="bg-gray-50 rounded-xl p-3 text-center">
                <Bed size={18} className="mx-auto mb-1 text-gray-400" strokeWidth={1.5} />
                <p className="text-lg font-semibold text-gray-900">{property.bedrooms}</p>
                <p className="text-xs text-gray-400">Bedrooms</p>
              </div>
            )}
            {property.bathrooms !== null && (
              <div className="bg-gray-50 rounded-xl p-3 text-center">
                <Bath size={18} className="mx-auto mb-1 text-gray-400" strokeWidth={1.5} />
                <p className="text-lg font-semibold text-gray-900">{property.bathrooms}</p>
                <p className="text-xs text-gray-400">Bathrooms</p>
              </div>
            )}
            {property.parkingSpots !== null && (
              <div className="bg-gray-50 rounded-xl p-3 text-center">
                <Car size={18} className="mx-auto mb-1 text-gray-400" strokeWidth={1.5} />
                <p className="text-lg font-semibold text-gray-900">{property.parkingSpots}</p>
                <p className="text-xs text-gray-400">Parking</p>
              </div>
            )}
            {property.floorSize !== null && (
              <div className="bg-gray-50 rounded-xl p-3 text-center">
                <Maximize2 size={18} className="mx-auto mb-1 text-gray-400" strokeWidth={1.5} />
                <p className="text-lg font-semibold text-gray-900">{property.floorSize}</p>
                <p className="text-xs text-gray-400">Floor m²</p>
              </div>
            )}
          </div>
        </div>

        {/* Right — price + contact */}
        <div className="flex flex-col gap-4">
          <div className="bg-white border border-gray-200 rounded-xl shadow-sm p-5 sticky top-20">
            <p className="text-2xl font-bold text-gray-900 mb-1">
              {formatPrice(property.price, property.listingType)}
            </p>
            <h1 className="text-base font-medium text-gray-700 mb-2">{property.title}</h1>
            <div className="flex items-start gap-1.5 text-sm text-gray-400 mb-5">
              <MapPin size={13} strokeWidth={1.75} className="flex-shrink-0 mt-0.5" />
              <span>
                {property.location.address}, {property.location.suburb},{" "}
                {property.location.city}, {property.location.province}
              </span>
            </div>

            <div className="flex flex-col gap-2">
              <Button fullWidth size="lg" leftIcon={<Phone size={14} />}>
                Call agent
              </Button>
              <Button fullWidth size="lg" variant="secondary" leftIcon={<Mail size={14} />}>
                Email agent
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}