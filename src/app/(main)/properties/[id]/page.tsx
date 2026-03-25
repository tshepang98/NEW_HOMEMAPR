"use client";

// src/app/(main)/properties/[id]/page.tsx

import { useState }              from "react";
import { useParams }             from "next/navigation";
import Image                     from "next/image";
import Link                      from "next/link";
import {
  Bed, Bath, Car, Maximize2, MapPin, Phone, Mail,
  CheckCircle, ChevronLeft, ChevronRight, Heart,
  Calculator, Loader2, CheckCircle2, AlertCircle,
  Share2, ArrowLeft,
} from "lucide-react";
import { usePropertyDetail, useEnquiry } from "@/modules/properties/hooks/usePropertyDetail";
import { useBondCalculator }      from "@/modules/tools/hooks/useBondCalculator";
import { useFavourites }          from "@/modules/favourites/hooks/useFavourites";
import { useAuthStore }           from "@/shared/store/auth.store";
import {
  formatPrice, formatPropertyType, formatListingType, formatSize, formatDate,
} from "@/shared/utils/format";
import { cn }                     from "@/shared/utils/cn";

// ─── Image gallery ────────────────────────────────────────────────────────

function Gallery({ media }: { media: { url: string; type: string }[] }) {
  const [active, setActive] = useState(0);
  const images = media.filter((m) => m.type === "IMAGE");
  if (images.length === 0) {
    return (
      <div className="aspect-[16/9] bg-gray-200 rounded-2xl flex items-center justify-center">
        <p className="text-gray-400 text-[14px]">No photos available</p>
      </div>
    );
  }
  return (
    <div className="space-y-2">
      {/* Main image */}
      <div className="relative aspect-[16/9] rounded-2xl overflow-hidden bg-gray-200">
        <Image
          src={images[active].url}
          alt="Property photo"
          fill
          sizes="(max-width: 768px) 100vw, 60vw"
          className="object-cover"
          priority={active === 0}
        />
        {images.length > 1 && (
          <>
            <button
              onClick={() => setActive((v) => Math.max(v - 1, 0))}
              disabled={active === 0}
              className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-black/40 hover:bg-black/60 flex items-center justify-center text-white transition-all disabled:opacity-30"
            >
              <ChevronLeft size={18} strokeWidth={2} />
            </button>
            <button
              onClick={() => setActive((v) => Math.min(v + 1, images.length - 1))}
              disabled={active === images.length - 1}
              className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-black/40 hover:bg-black/60 flex items-center justify-center text-white transition-all disabled:opacity-30"
            >
              <ChevronRight size={18} strokeWidth={2} />
            </button>
            <div className="absolute bottom-3 right-3 bg-black/50 text-white text-[12px] font-medium px-2.5 py-1 rounded-lg">
              {active + 1} / {images.length}
            </div>
          </>
        )}
      </div>
      {/* Thumbnails */}
      {images.length > 1 && (
        <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
          {images.map((img, i) => (
            <button
              key={i}
              onClick={() => setActive(i)}
              className={cn(
                "relative w-16 h-12 rounded-lg overflow-hidden flex-shrink-0 border-2 transition-all",
                i === active ? "border-[#1B4332]" : "border-transparent opacity-70 hover:opacity-100",
              )}
            >
              <Image src={img.url} alt="" fill className="object-cover" sizes="64px" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Enquiry form ─────────────────────────────────────────────────────────

function EnquiryForm({ propertyId }: { propertyId: string }) {
  const user                              = useAuthStore((s) => s.user);
  const { submit, submitting, submitted, error } = useEnquiry(propertyId);
  const [form, setForm] = useState({
    name:    user ? `${user.firstName ?? ""} ${user.lastName ?? ""}`.trim() : "",
    email:   user?.email ?? "",
    phone:   (user as unknown as {phone?: string})?.phone ?? "",
    message: "I am interested in this property. Please contact me.",
  });

  if (submitted) {
    return (
      <div className="flex flex-col items-center gap-3 py-8 text-center">
        <div className="w-12 h-12 rounded-full bg-green-100 flex items-center justify-center">
          <CheckCircle2 size={24} className="text-green-600" strokeWidth={2} />
        </div>
        <p className="font-semibold text-gray-900">Enquiry sent!</p>
        <p className="text-[13px] text-gray-500">The agent will contact you shortly.</p>
      </div>
    );
  }

  return (
    <form
      onSubmit={(e) => { e.preventDefault(); submit(form); }}
      className="space-y-3"
    >
      {error && (
        <div className="flex items-center gap-2 text-red-600 text-[13px] bg-red-50 px-3 py-2.5 rounded-xl">
          <AlertCircle size={14} strokeWidth={1.75} />
          {error}
        </div>
      )}
      {[
        { key: "name",    label: "Full name",    type: "text"  },
        { key: "email",   label: "Email",        type: "email" },
        { key: "phone",   label: "Phone number", type: "tel"   },
      ].map(({ key, label, type }) => (
        <input
          key={key}
          type={type}
          required
          placeholder={label}
          value={form[key as keyof typeof form]}
          onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))}
          className="w-full h-10 px-3.5 text-[13px] border border-gray-200 rounded-xl focus:outline-none focus:border-[#1B4332] focus:ring-2 focus:ring-[#1B4332]/10 transition-all"
        />
      ))}
      <textarea
        rows={3}
        placeholder="Your message"
        value={form.message}
        onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))}
        className="w-full px-3.5 py-2.5 text-[13px] border border-gray-200 rounded-xl focus:outline-none focus:border-[#1B4332] focus:ring-2 focus:ring-[#1B4332]/10 transition-all resize-none"
      />
      <button
        type="submit"
        disabled={submitting}
        className="w-full h-11 bg-[#1B4332] text-white text-[14px] font-semibold rounded-xl hover:bg-[#1B4332]/90 disabled:opacity-60 transition-all flex items-center justify-center gap-2"
      >
        {submitting && <Loader2 size={14} className="animate-spin" />}
        {submitting ? "Sending..." : "Send Enquiry"}
      </button>
      <p className="text-[11px] text-gray-400 text-center">
        No login required. Agent is notified instantly.
      </p>
    </form>
  );
}

// ─── Bond calculator widget ───────────────────────────────────────────────

function BondWidget({ propertyPrice, propertyId }: { propertyPrice: number; propertyId: string }) {
  const { calculate, result, loading } = useBondCalculator();
  const [deposit,  setDeposit]  = useState(Math.round(propertyPrice * 0.1));
  const [rate,     setRate]     = useState(11.75);
  const [term,     setTerm]     = useState(20);
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="border border-gray-200 rounded-2xl overflow-hidden">
      <button
        onClick={() => setExpanded((v) => !v)}
        className="w-full flex items-center justify-between px-4 py-3.5 bg-gray-50 hover:bg-gray-100 transition-colors"
      >
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-[#1B4332]/10 flex items-center justify-center">
            <Calculator size={15} className="text-[#1B4332]" strokeWidth={1.75} />
          </div>
          <span className="text-[14px] font-semibold text-gray-900">Bond Calculator</span>
        </div>
        <ChevronRight size={16} className={cn("text-gray-400 transition-transform", expanded && "rotate-90")} strokeWidth={2} />
      </button>

      {expanded && (
        <div className="px-4 pb-4 pt-3 space-y-4">
          {/* Inputs */}
          <div className="space-y-3">
            <div>
              <label className="block text-[12px] font-medium text-gray-500 mb-1">
                Deposit (R {deposit.toLocaleString("en-ZA")})
              </label>
              <input
                type="range"
                min={0}
                max={propertyPrice * 0.4}
                step={10000}
                value={deposit}
                onChange={(e) => setDeposit(Number(e.target.value))}
                className="w-full accent-[#1B4332]"
              />
              <div className="flex justify-between text-[11px] text-gray-400 mt-0.5">
                <span>R0</span>
                <span>R {(propertyPrice * 0.4).toLocaleString("en-ZA")}</span>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[12px] font-medium text-gray-500 mb-1">
                  Interest rate (%)
                </label>
                <input
                  type="number"
                  min={5} max={25} step={0.25}
                  value={rate}
                  onChange={(e) => setRate(Number(e.target.value))}
                  className="w-full h-9 px-3 text-[13px] border border-gray-200 rounded-lg focus:outline-none focus:border-[#1B4332]"
                />
              </div>
              <div>
                <label className="block text-[12px] font-medium text-gray-500 mb-1">
                  Term (years)
                </label>
                <select
                  value={term}
                  onChange={(e) => setTerm(Number(e.target.value))}
                  className="w-full h-9 px-3 text-[13px] border border-gray-200 rounded-lg focus:outline-none focus:border-[#1B4332]"
                >
                  {[10, 15, 20, 25, 30].map((y) => <option key={y} value={y}>{y} yrs</option>)}
                </select>
              </div>
            </div>
          </div>

          <button
            onClick={() => calculate({ propertyPrice, deposit, interestRate: rate, termYears: term, propertyId })}
            disabled={loading}
            className="w-full h-9 bg-[#1B4332] text-white text-[13px] font-semibold rounded-xl hover:bg-[#1B4332]/90 disabled:opacity-60 transition-all flex items-center justify-center gap-2"
          >
            {loading && <Loader2 size={12} className="animate-spin" />}
            {loading ? "Calculating..." : "Calculate"}
          </button>

          {result && (
            <div className="space-y-2 pt-1">
              <div className="bg-[#1B4332] text-white rounded-xl p-4 text-center">
                <p className="text-[11px] text-white/70 mb-1">Monthly repayment</p>
                <p className="text-[24px] font-bold">{formatPrice(result.monthlyPayment)}</p>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { label: "Loan amount",      value: formatPrice(result.loanAmount) },
                  { label: "Total cost",        value: formatPrice(result.totalCost) },
                  { label: "Transfer duty",     value: formatPrice(result.transferDuty) },
                  { label: "Total upfront",     value: formatPrice(result.totalUpfrontCosts) },
                ].map(({ label, value }) => (
                  <div key={label} className="bg-gray-50 rounded-xl p-3">
                    <p className="text-[10.5px] text-gray-400 mb-0.5">{label}</p>
                    <p className="text-[13px] font-semibold text-gray-900">{value}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ─── Main page ────────────────────────────────────────────────────────────

export default function PropertyDetailPage() {
  const params              = useParams();
  const id                  = params.id as string;
  const { property, loading, error } = usePropertyDetail(id);
  const { isFavourited, toggle }     = useFavourites();

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 grid grid-cols-1 lg:grid-cols-3 gap-8 animate-pulse">
        <div className="lg:col-span-2 space-y-4">
          <div className="aspect-[16/9] bg-gray-200 rounded-2xl" />
          <div className="h-8 bg-gray-200 rounded-xl w-3/4" />
          <div className="h-5 bg-gray-200 rounded-xl w-1/2" />
          <div className="grid grid-cols-4 gap-3">
            {[1,2,3,4].map(i => <div key={i} className="h-20 bg-gray-200 rounded-xl" />)}
          </div>
          <div className="space-y-2">
            {[1,2,3,4,5].map(i => <div key={i} className="h-4 bg-gray-200 rounded w-full" />)}
          </div>
        </div>
        <div className="space-y-4">
          <div className="h-64 bg-gray-200 rounded-2xl" />
          <div className="h-48 bg-gray-200 rounded-2xl" />
        </div>
      </div>
    );
  }

  if (error || !property) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4">
        <p className="text-[16px] font-semibold text-gray-700 mb-2">Property not found</p>
        <p className="text-[14px] text-gray-400 mb-6">{error}</p>
        <Link href="/properties" className="text-[14px] font-medium text-[#1B4332] hover:underline flex items-center gap-1">
          <ArrowLeft size={14} /> Back to properties
        </Link>
      </div>
    );
  }

  const location = [
    property.suburb?.name,
    property.suburb?.city?.name,
    property.suburb?.city?.province?.name,
  ].filter(Boolean).join(", ");

  const priceNum = Number(property.price);

  return (
    <div className="min-h-screen bg-white" style={{ fontFamily: "'DM Sans', system-ui, sans-serif" }}>
      {/* Breadcrumb */}
      <div className="border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex items-center gap-2 text-[12.5px] text-gray-500">
          <Link href="/" className="hover:text-[#1B4332]">Home</Link>
          <span>/</span>
          <Link href="/properties" className="hover:text-[#1B4332]">Properties</Link>
          <span>/</span>
          <span className="text-gray-900 truncate max-w-[200px]">{property.title}</span>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 grid grid-cols-1 lg:grid-cols-3 gap-10">

        {/* Left — gallery + details */}
        <div className="lg:col-span-2 space-y-8">

          {/* Gallery */}
          <Gallery media={property.media} />

          {/* Title + actions */}
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                <span className={cn(
                  "text-[11px] font-semibold px-2.5 py-1 rounded-lg",
                  property.listingType === "TO_LET" ? "bg-blue-600 text-white" : "bg-[#1B4332] text-white"
                )}>
                  {formatListingType(property.listingType) || "For Sale"}
                </span>
                <span className="text-[11px] font-medium text-gray-500 bg-gray-100 px-2.5 py-1 rounded-lg">
                  {formatPropertyType(property.type)}
                </span>
                {property.tier === "FEATURED" && (
                  <span className="text-[11px] font-semibold bg-[#C9A96E] text-white px-2.5 py-1 rounded-lg">
                    Featured
                  </span>
                )}
              </div>
              <h1 className="text-[22px] sm:text-[26px] font-bold text-gray-900 leading-tight mb-1.5" style={{ fontFamily: "'Fraunces', Georgia, serif" }}>
                {property.title}
              </h1>
              {location && (
                <div className="flex items-center gap-1.5 text-gray-500">
                  <MapPin size={14} strokeWidth={1.75} />
                  <p className="text-[14px]">{location}</p>
                </div>
              )}
            </div>
            {/* Action buttons */}
            <div className="flex items-center gap-2 flex-shrink-0">
              <button
                onClick={() => toggle(property.id)}
                className={cn(
                  "w-10 h-10 rounded-xl border flex items-center justify-center transition-all",
                  isFavourited(property.id)
                    ? "bg-red-50 border-red-200 text-red-500"
                    : "border-gray-200 text-gray-500 hover:border-red-200 hover:text-red-500"
                )}
                aria-label="Save property"
              >
                <Heart size={17} strokeWidth={2} className={cn(isFavourited(property.id) && "fill-current")} />
              </button>
              <button
                onClick={() => navigator.share?.({ title: property.title, url: window.location.href })}
                className="w-10 h-10 rounded-xl border border-gray-200 flex items-center justify-center text-gray-500 hover:border-gray-300 transition-all"
                aria-label="Share"
              >
                <Share2 size={16} strokeWidth={1.75} />
              </button>
            </div>
          </div>

          {/* Price */}
          <div>
            <p className="text-[30px] font-bold text-gray-900">{formatPrice(property.price)}</p>
            <p className="text-[13px] text-gray-400 mt-0.5">{formatDate(property.createdAt)}</p>
          </div>

          {/* Key specs */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { icon: Bed,      label: "Bedrooms",     value: property.bedrooms },
              { icon: Bath,     label: "Bathrooms",    value: property.bathrooms },
              { icon: Car,      label: "Parking",      value: property.parkingSpaces },
              { icon: Maximize2, label: "Floor size",  value: property.size ? formatSize(property.size) : null },
            ].filter(s => s.value != null && s.value !== 0).map(({ icon: Icon, label, value }) => (
              <div key={label} className="bg-gray-50 rounded-2xl p-4 flex flex-col items-center gap-1.5">
                <Icon size={18} className="text-[#1B4332]" strokeWidth={1.75} />
                <p className="text-[18px] font-bold text-gray-900">{value}</p>
                <p className="text-[11px] text-gray-400">{label}</p>
              </div>
            ))}
          </div>

          {/* Address */}
          {property.address && (
            <div className="flex items-start gap-2.5 p-4 bg-gray-50 rounded-2xl">
              <MapPin size={16} className="text-[#1B4332] flex-shrink-0 mt-0.5" strokeWidth={1.75} />
              <p className="text-[14px] text-gray-700">{property.address}</p>
            </div>
          )}

          {/* Description */}
          {property.description && (
            <div>
              <h2 className="text-[18px] font-bold text-gray-900 mb-3" style={{ fontFamily: "'Fraunces', Georgia, serif" }}>
                About this property
              </h2>
              <p className="text-[14px] text-gray-600 leading-relaxed whitespace-pre-line">
                {property.description}
              </p>
            </div>
          )}

          {/* Amenities */}
          {property.amenities && property.amenities.length > 0 && (
            <div>
              <h2 className="text-[18px] font-bold text-gray-900 mb-3" style={{ fontFamily: "'Fraunces', Georgia, serif" }}>
                Features & Amenities
              </h2>
              <div className="flex flex-wrap gap-2">
                {property.amenities.map((a: string) => (
                  <span key={a} className="flex items-center gap-1.5 px-3 py-1.5 bg-gray-100 rounded-xl text-[13px] text-gray-700">
                    <CheckCircle size={12} className="text-[#1B4332]" strokeWidth={2} />
                    {a}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right — sticky sidebar */}
        <div className="space-y-5 lg:sticky lg:top-[80px] lg:self-start">

          {/* Agent card */}
          {property.agent && (
            <div className="border border-gray-200 rounded-2xl p-5">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 rounded-full bg-[#1B4332]/10 flex items-center justify-center flex-shrink-0 overflow-hidden">
                  {property.agent.avatarUrl ? (
                    <img src={property.agent.avatarUrl} alt="" className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-[16px] font-bold text-[#1B4332]">
                      {property.agent.firstName[0]}
                    </span>
                  )}
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <p className="text-[14px] font-semibold text-gray-900 truncate">
                      {property.agent.firstName} {property.agent.lastName}
                    </p>
                    {property.agent.verified && (
                      <CheckCircle size={14} className="text-[#1B4332] flex-shrink-0" strokeWidth={2} />
                    )}
                  </div>
                  <p className="text-[12px] text-gray-400">Estate Agent</p>
                </div>
              </div>
              {property.agent.phone && (
                <a
                  href={`tel:${property.agent.phone}`}
                  className="flex items-center justify-center gap-2 w-full h-10 border border-[#1B4332] text-[#1B4332] text-[13.5px] font-semibold rounded-xl hover:bg-[#1B4332] hover:text-white transition-all mb-2"
                >
                  <Phone size={14} strokeWidth={2} />
                  {property.agent.phone}
                </a>
              )}
              {/* WhatsApp */}
              {property.agent.phone && (
                <a
                  href={`https://wa.me/${property.agent.phone.replace(/\D/g, "")}?text=${encodeURIComponent(`Hi, I'm enquiring about: ${property.title}`)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 w-full h-10 bg-[#25D366] text-white text-[13.5px] font-semibold rounded-xl hover:bg-[#25D366]/90 transition-all"
                >
                  <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor">
                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                  </svg>
                  WhatsApp
                </a>
              )}
            </div>
          )}

          {/* Enquiry form */}
          <div className="border border-gray-200 rounded-2xl p-5">
            <h3 className="text-[15px] font-bold text-gray-900 mb-4">Send an Enquiry</h3>
            <EnquiryForm propertyId={property.id} />
          </div>

          {/* Bond calculator */}
          {property.listingType !== "TO_LET" && priceNum > 0 && (
            <BondWidget propertyPrice={priceNum} propertyId={property.id} />
          )}
        </div>
      </div>
    </div>
  );
}