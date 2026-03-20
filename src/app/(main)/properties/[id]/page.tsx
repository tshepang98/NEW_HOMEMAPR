"use client";
import { useParams } from "next/navigation";
import { useState, useMemo, useEffect, useRef } from "react";
import Image from "next/image";
import { Loader2, Bed, Bath, Maximize2, MapPin, Phone, User, ChevronRight, Eye } from "lucide-react";
import { useProperty } from "@/modules/properties/hooks/useProperty";
import { useLeadEnquiry } from "@/modules/leads/hooks/useLeadEnquiry";
import { useRecordPropertyView } from "@/modules/properties/hooks/useRecordPropertyView";
import Badge from "@/shared/components/ui/Badge";
import Button from "@/shared/components/ui/Button";
import { useAuthStore } from "@/shared/store/auth.store";
import { cn } from "@/shared/utils/cn";
import { propertyImageUrls } from "@/modules/properties/utils/normalizePropertyMedia";
import type { PropertySummary } from "@/modules/properties/types/property.types";

function formatPrice(price: number | string, listingType?: string): string {
  const formatted = new Intl.NumberFormat("en-ZA", {
    style: "currency", currency: "ZAR", maximumFractionDigits: 0,
  }).format(Number(price));
  return listingType === "TO_LET" ? `${formatted}/mo` : formatted;
}

function getAddress(property: PropertySummary): string {
  if (property.suburb) {
    return [
      property.suburb.name,
      property.suburb.city?.name,
      property.suburb.city?.province?.name,
    ].filter(Boolean).join(", ");
  }
  return [
    property.location?.address,
    property.location?.suburb,
    property.location?.city,
    property.location?.province,
  ].filter(Boolean).join(", ") || "Location not specified";
}

function formatType(type: string | undefined): string {
  if (!type) return "";
  return type.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

const ENQUIRY_FIELDS = [
  { key: "name",    label: "Name",         type: "text",  required: true  },
  { key: "email",   label: "Email",        type: "email", required: true  },
  { key: "phone",   label: "Phone",        type: "text",  required: false },
] as const;

export default function PropertyDetailPage() {
  const { id }                       = useParams<{ id: string }>();
  const { property, loading, error } = useProperty(id);
  useRecordPropertyView(id);
  const [form, setForm]              = useState({ name: "", email: "", phone: "", message: "" });
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [showThumbScrollHint, setShowThumbScrollHint] = useState(true);
  const thumbsRef = useRef<HTMLDivElement | null>(null);

  const role = useAuthStore((s) => s.user?.role);
  const canSendEnquiry = role !== "AGENT" && role !== "ADMIN";

  const {
    loading: enquiring,
    submitted,
    error: enquiryError,
    submit,
  } = useLeadEnquiry(id);

  const imageUrls = useMemo(
    () => (property ? propertyImageUrls(property) : []),
    [property]
  );

  useEffect(() => {
    setActiveImageIndex(0);
  }, [id, imageUrls.join("|")]);

  useEffect(() => {
    if (activeImageIndex >= imageUrls.length) setActiveImageIndex(0);
  }, [activeImageIndex, imageUrls.length]);

  // Only show horizontal-scroll hint when thumbnails actually overflow.
  // It remains visible until the user scrolls the strip.
  useEffect(() => {
    const el = thumbsRef.current;
    if (!el || imageUrls.length <= 1) {
      setShowThumbScrollHint(false);
      return;
    }
    const hasOverflow = el.scrollWidth > el.clientWidth + 8;
    setShowThumbScrollHint(hasOverflow);
  }, [imageUrls.length]);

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

  const address = getAddress(property);
  const size    = property.size ?? property.floorSize ?? null;

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

        {/* Left — Main content */}
        <div className="lg:col-span-2 space-y-6">

          {/* Image gallery — hero + thumbnails */}
          <div className="space-y-3">
            <div className="relative rounded-xl overflow-hidden bg-gray-100 aspect-[16/9]">
              {imageUrls.length > 0 ? (
                <Image
                  src={imageUrls[activeImageIndex] ?? imageUrls[0]}
                  alt={property.title}
                  fill
                  className="object-cover"
                  sizes="(max-width: 1024px) 100vw, 66vw"
                  priority
                />
              ) : (
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-gray-300 text-6xl">🏠</span>
                </div>
              )}
            </div>

            {imageUrls.length > 1 && (
              <div
                ref={thumbsRef}
                className="relative flex gap-2 overflow-x-auto pb-1 -mx-1 px-1"
                onScroll={() => {
                  if (!thumbsRef.current) return;
                  const el = thumbsRef.current;
                  const atEnd = el.scrollLeft + el.clientWidth >= el.scrollWidth - 16;
                  if (!atEnd) {
                    setShowThumbScrollHint(false);
                  }
                }}
              >
                {imageUrls.map((url, i) => (
                  <button
                    key={`${url}-${i}`}
                    type="button"
                    onClick={() => setActiveImageIndex(i)}
                    className={cn(
                      "relative shrink-0 w-28 h-20 sm:w-32 sm:h-[5.25rem] rounded-lg overflow-hidden border-2 transition focus:outline-none focus-visible:ring-2 focus-visible:ring-gray-900 focus-visible:ring-offset-2",
                      i === activeImageIndex
                        ? "border-gray-900 ring-1 ring-gray-900/10"
                        : "border-transparent opacity-80 hover:opacity-100"
                    )}
                    aria-label={`Show image ${i + 1} of ${imageUrls.length}`}
                    aria-current={i === activeImageIndex ? "true" : undefined}
                  >
                    <Image
                      src={url}
                      alt=""
                      fill
                      className="object-cover"
                      sizes="128px"
                    />
                  </button>
                ))}

                {showThumbScrollHint && (
                  <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3">
                    <div className="flex items-center gap-1.5 rounded-full bg-gray-900/90 text-[11px] font-medium text-white px-2.5 py-1 shadow-md">
                      <span>Scroll for more photos</span>
                      <ChevronRight size={12} className="flex-shrink-0" />
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Header */}
          <div>
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-2xl font-bold text-gray-900">
                  {formatPrice(property.price, property.listingType)}
                </p>
                <h1 className="text-lg font-semibold text-gray-800 mt-1">{property.title}</h1>
              </div>
              <Badge variant={property.status === "ACTIVE" ? "success" : "default"}>
                {property.status.charAt(0) + property.status.slice(1).toLowerCase()}
              </Badge>
            </div>
            <div className="flex items-center gap-1.5 text-sm text-gray-400 mt-2">
              <MapPin size={13} strokeWidth={1.75} />
              <span>{address}</span>
              <span className="mx-2 text-gray-300">•</span>
              <span className="inline-flex items-center gap-1">
                <Eye size={13} strokeWidth={1.75} />
                {property.viewCount ?? 0} views
              </span>
            </div>
          </div>

          {/* Specs */}
          <div className="flex items-center gap-6 text-sm text-gray-600 border-y border-gray-100 py-4">
            <span className="text-gray-400">{formatType(property.type ?? property.propertyType)}</span>
            {property.bedrooms  != null && <span className="flex items-center gap-1.5"><Bed       size={14} /> {property.bedrooms} bed</span>}
            {property.bathrooms != null && <span className="flex items-center gap-1.5"><Bath      size={14} /> {property.bathrooms} bath</span>}
            {size               != null && <span className="flex items-center gap-1.5"><Maximize2 size={14} /> {size}m²</span>}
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
              {property.agent.bio && (
                <p className="text-sm text-gray-600 leading-relaxed mb-3 whitespace-pre-line">
                  {property.agent.bio}
                </p>
              )}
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

            {!canSendEnquiry ? (
              <p className="text-sm text-gray-600">
                Enquiries are managed from your dashboard.
              </p>
            ) : submitted ? (
              <p className="text-sm text-green-600 text-center py-4">
                ✓ Enquiry sent! The agent will be in touch.
              </p>
            ) : (
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  const ok = await submit({
                    name: form.name,
                    email: form.email,
                    phone: form.phone || undefined,
                    message: form.message,
                  });
                  if (ok) {
                    setForm({ name: "", email: "", phone: "", message: "" });
                  }
                }}
                className="space-y-3"
              >
                {ENQUIRY_FIELDS.map((field) => (
                  <div key={field.key} className="flex flex-col gap-1">
                    <label htmlFor={`enquiry-${field.key}`} className="sr-only">
                      {field.label}
                    </label>
                    <input
                      id={`enquiry-${field.key}`}
                      name={field.key}
                      type={field.type}
                      placeholder={field.label}
                      value={form[field.key]}
                      onChange={(e) => setForm((f) => ({ ...f, [field.key]: e.target.value }))}
                      required={field.required}
                      className="w-full px-3 py-2 text-sm text-gray-900 bg-white placeholder:text-gray-500 border border-gray-200 rounded-lg focus:outline-none focus:border-gray-400"
                    />
                  </div>
                ))}
                <div className="flex flex-col gap-1">
                  <label htmlFor="enquiry-message" className="sr-only">Message</label>
                  <textarea
                    id="enquiry-message"
                    name="message"
                    placeholder="Message"
                    value={form.message}
                    onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))}
                    rows={3}
                    required
                    className="w-full px-3 py-2 text-sm text-gray-900 bg-white placeholder:text-gray-500 border border-gray-200 rounded-lg focus:outline-none focus:border-gray-400 resize-none"
                  />
                </div>

                {enquiryError && (
                  <p className="text-xs text-red-500 text-center -mt-1">
                    {enquiryError}
                  </p>
                )}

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