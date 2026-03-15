"use client";

import { useParams }      from "next/navigation";
import { useState }       from "react";
import { Loader2, Bed, Bath, Maximize2, MapPin, Phone, Mail, User } from "lucide-react";
import { useProperty }    from "@/modules/properties/hooks/useProperty";
import Badge              from "@/shared/components/ui/Badge";
import Button             from "@/shared/components/ui/Button";
import type { PropertySummary } from "@/modules/properties/types/property.types";

// FIX: price is string | number → always coerce to Number()
function formatPrice(price: number | string, listingType?: string): string {
  const formatted = new Intl.NumberFormat("en-ZA", {
    style:                 "currency",
    currency:              "ZAR",
    maximumFractionDigits: 0,
  }).format(Number(price));
  return listingType === "TO_LET" ? `${formatted}/mo` : formatted;
}

// FIX: location is optional → always optional-chain
function getAddress(property: PropertySummary): string {
  // Prefer structured suburb
  if (property.suburb) {
    const parts = [
      property.suburb.name,
      property.suburb.city?.name,
      property.suburb.city?.province?.name,
    ].filter(Boolean);
    return parts.join(", ");
  }
  // Optional-chain legacy location
  const parts = [
    property.location?.address,
    property.location?.suburb,
    property.location?.city,
    property.location?.province,
  ].filter(Boolean);
  return parts.join(", ") || "Location not specified";
}

function formatType(type: string | undefined): string {
  if (!type) return "";
  return type.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

export default function PropertyDetailPage() {
  const { id }                    = useParams<{ id: string }>();
  const { property, loading, error } = useProperty(id);
  const [enquiring, setEnquiring] = useState(false);
  const [form, setForm]           = useState({ name: "", email: "", phone: "", message: "" });
  const [submitted, setSubmitted] = useState(false);

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <Loader2 size={24} className="animate-spin text-gray-300" />
      </div>
    );
  }

  if (error || !property) {
    return (
      <div className="text-center py-20">
        <p className="text-gray-400 text-sm">{error ?? "Property not found."}</p>
      </div>
    );
  }

  const images  = property.media?.length ? property.media : [];
  const address = getAddress(property);
  const size    = property.size ?? property.floorSize ?? null;

  async function handleEnquire(e: React.FormEvent) {
    e.preventDefault();
    setEnquiring(true);
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/leads`, {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify({ ...form, propertyId: property!.id }),
      });
      if (res.ok) setSubmitted(true);
    } finally {
      setEnquiring(false);
    }
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

        {/* Left — Main content */}
        <div className="lg:col-span-2 space-y-6">

          {/* Image gallery */}
          <div className="rounded-xl overflow-hidden bg-gray-100 aspect-[16/9]">
            {images.length > 0 ? (
              <img
                src={images.find((m) => m.isPrimary)?.url ?? images[0].url}
                alt={property.title}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <span className="text-gray-300 text-6xl">🏠</span>
              </div>
            )}
          </div>

          {/* Header */}
          <div>
            <div className="flex items-start justify-between gap-4">
              <div>
                {/* FIX: Number(price) resolves string | number → number */}
                <p className="text-2xl font-bold text-gray-900">
                  {formatPrice(property.price, property.listingType)}
                </p>
                <h1 className="text-lg font-semibold text-gray-800 mt-1">{property.title}</h1>
              </div>
              <Badge variant={property.status === "ACTIVE" ? "success" : "default"}>
                {property.status.charAt(0) + property.status.slice(1).toLowerCase()}
              </Badge>
            </div>

            {/* FIX: all location access via getAddress() which optional-chains */}
            <div className="flex items-center gap-1.5 text-sm text-gray-400 mt-2">
              <MapPin size={13} strokeWidth={1.75} />
              <span>{address}</span>
            </div>
          </div>

          {/* Specs */}
          <div className="flex items-center gap-6 text-sm text-gray-600 border-y border-gray-100 py-4">
            <span className="text-gray-400">{formatType(property.type ?? property.propertyType)}</span>
            {property.bedrooms   != null && <span className="flex items-center gap-1.5"><Bed      size={14} /> {property.bedrooms} bed</span>}
            {property.bathrooms  != null && <span className="flex items-center gap-1.5"><Bath     size={14} /> {property.bathrooms} bath</span>}
            {size                != null && <span className="flex items-center gap-1.5"><Maximize2 size={14} /> {size}m²</span>}
          </div>

          {/* Description */}
          {property.description && (
            <div>
              <h2 className="text-sm font-semibold text-gray-700 mb-2">About this property</h2>
              <p className="text-sm text-gray-600 leading-relaxed whitespace-pre-line">
                {property.description}
              </p>
            </div>
          )}
        </div>

        {/* Right — Agent + Enquiry */}
        <div className="space-y-4">

          {/* Agent card */}
          {property.agent && (
            <div className="bg-white border border-gray-200 rounded-xl p-5">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center flex-shrink-0">
                  {property.agent.avatarUrl
                    ? <img src={property.agent.avatarUrl} alt="" className="w-full h-full rounded-full object-cover" />
                    : <User size={16} className="text-gray-400" />
                  }
                </div>
                <div>
                  <p className="text-sm font-semibold text-gray-900">
                    {property.agent.firstName} {property.agent.lastName}
                  </p>
                  {property.agent.verified && (
                    <p className="text-xs text-green-600">Verified agent</p>
                  )}
                </div>
              </div>
              {property.agent.phone && (
                <a
                  href={`tel:${property.agent.phone}`}
                  className="flex items-center gap-2 text-sm text-gray-600 hover:text-gray-900 mb-2"
                >
                  <Phone size={13} /> {property.agent.phone}
                </a>
              )}
            </div>
          )}

          {/* Enquiry form */}
          <div className="bg-white border border-gray-200 rounded-xl p-5">
            <h3 className="text-sm font-semibold text-gray-900 mb-4">Send an enquiry</h3>

            {submitted ? (
              <p className="text-sm text-green-600 text-center py-4">
                ✓ Enquiry sent! The agent will be in touch.
              </p>
            ) : (
              <form onSubmit={handleEnquire} className="space-y-3">
                {(["name", "email", "phone"] as const).map((field) => (
                  <input
                    key={field}
                    type={field === "email" ? "email" : "text"}
                    placeholder={field.charAt(0).toUpperCase() + field.slice(1)}
                    value={form[field]}
                    onChange={(e) => setForm((f) => ({ ...f, [field]: e.target.value }))}
                    required={field !== "phone"}
                    className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:border-gray-400"
                  />
                ))}
                <textarea
                  placeholder="Message"
                  value={form.message}
                  onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))}
                  rows={3}
                  required
                  className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:border-gray-400 resize-none"
                />
                <Button type="submit" fullWidth loading={enquiring}>
                  Send enquiry
                </Button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}