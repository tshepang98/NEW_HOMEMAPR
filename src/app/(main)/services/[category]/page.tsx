"use client";

// src/app/(main)/services/[category]/page.tsx
// Displays service providers for a given category.
// Categories: BOND_ORIGINATOR | ATTORNEY | MOVER | HOME_INSPECTOR | PHOTOGRAPHER | OTHER

import { useParams } from "next/navigation";
import { useState, useEffect } from "react";
import Link from "next/link";
import {
  Phone, Mail, Globe, Star, ArrowLeft, Loader2, AlertCircle,
} from "lucide-react";
import { apiClient } from "@/shared/services/api.client";
import { API }       from "@/config/api.config";

interface ServiceProvider {
  id:          string;
  name:        string;
  category:    string;
  description: string;
  phone:       string;
  email:       string;
  website?:    string;
  logoUrl?:    string;
  isFeatured:  boolean;
}

const CATEGORY_META: Record<string, { label: string; description: string; emoji: string }> = {
  BOND_ORIGINATOR: {
    label:       "Bond Originators",
    description: "Get the best home loan rate. Bond originators apply to multiple banks on your behalf at no cost.",
    emoji:       "🏦",
  },
  ATTORNEY: {
    label:       "Transfer Attorneys",
    description: "Conveyancing attorneys handle the legal transfer of property ownership.",
    emoji:       "⚖️",
  },
  MOVER: {
    label:       "Removal Companies",
    description: "Professional movers to help you relocate safely and efficiently.",
    emoji:       "🚚",
  },
  PHOTOGRAPHER: {
    label:       "Property Photographers",
    description: "Professional real estate photographers to showcase your property at its best.",
    emoji:       "📸",
  },
  HOME_INSPECTOR: {
    label:       "Home Inspectors",
    description: "Independent inspectors who assess the condition of a property before purchase.",
    emoji:       "🔍",
  },
  INTERIOR_DESIGNER: {
    label:       "Interior Designers",
    description: "Transform your new home with professional interior design.",
    emoji:       "🎨",
  },
  OTHER: {
    label:       "Other Services",
    description: "Additional property-related service providers.",
    emoji:       "🛠️",
  },
};

function ServiceCard({ provider }: { provider: ServiceProvider }) {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 p-5 hover:shadow-[0_4px_20px_rgba(0,0,0,0.07)] transition-all">
      <div className="flex items-start gap-4">
        <div className="w-12 h-12 rounded-xl bg-gray-100 flex items-center justify-center flex-shrink-0 overflow-hidden">
          {provider.logoUrl ? (
            <img src={provider.logoUrl} alt={provider.name} className="w-full h-full object-contain p-1" />
          ) : (
            <span className="text-[20px]">{CATEGORY_META[provider.category]?.emoji ?? "🏢"}</span>
          )}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-0.5">
            <p className="text-[15px] font-bold text-gray-900">{provider.name}</p>
            {provider.isFeatured && (
              <span className="inline-flex items-center gap-1 text-[10.5px] font-bold px-2 py-0.5 bg-[#C9A96E] text-white rounded-lg">
                <Star size={9} strokeWidth={2.5} /> Featured
              </span>
            )}
          </div>
          <p className="text-[13px] text-gray-500 leading-relaxed mt-1 mb-3">{provider.description}</p>
          <div className="flex flex-wrap gap-2">
            {provider.phone && (
              <a href={`tel:${provider.phone}`}
                className="flex items-center gap-1.5 px-3 py-1.5 border border-gray-200 rounded-lg text-[12.5px] text-gray-700 hover:border-[#1B4332] hover:text-[#1B4332] transition-all">
                <Phone size={12} strokeWidth={2} /> {provider.phone}
              </a>
            )}
            {provider.email && (
              <a href={`mailto:${provider.email}`}
                className="flex items-center gap-1.5 px-3 py-1.5 border border-gray-200 rounded-lg text-[12.5px] text-gray-700 hover:border-[#1B4332] hover:text-[#1B4332] transition-all">
                <Mail size={12} strokeWidth={2} /> Email
              </a>
            )}
            {provider.website && (
              <a href={provider.website} target="_blank" rel="noopener noreferrer"
                className="flex items-center gap-1.5 px-3 py-1.5 border border-gray-200 rounded-lg text-[12.5px] text-gray-700 hover:border-[#1B4332] hover:text-[#1B4332] transition-all">
                <Globe size={12} strokeWidth={2} /> Website
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ServicesPage() {
  const params   = useParams();
  const category = (params.category as string)?.toUpperCase();
  const meta     = CATEGORY_META[category] ?? CATEGORY_META.OTHER;

  const [providers, setProviders] = useState<ServiceProvider[]>([]);
  const [loading,   setLoading]   = useState(true);
  const [error,     setError]     = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    apiClient<unknown>(
      `${API.services.list()}?category=${category}&limit=50`,
      { method: "GET", auth: false }
    ).then(({ data }) => {
      const d = data as Record<string, unknown>;
      if (d?.success === true) setProviders((d.data as ServiceProvider[]) ?? []);
      else setError((d?.message as string) ?? "Could not load providers.");
    }).catch(() => setError("Could not load providers."))
      .finally(() => setLoading(false));
  }, [category]);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10" style={{ fontFamily: "'DM Sans', system-ui, sans-serif" }}>
      {/* Back */}
      <Link href="/properties"
        className="inline-flex items-center gap-1.5 text-[13px] text-gray-500 hover:text-[#1B4332] transition-colors mb-6">
        <ArrowLeft size={13} strokeWidth={2} /> Back
      </Link>

      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <span className="text-3xl">{meta.emoji}</span>
          <h1 className="text-[28px] font-bold text-gray-900" style={{ fontFamily: "'Fraunces', Georgia, serif" }}>
            {meta.label}
          </h1>
        </div>
        <p className="text-[15px] text-gray-500 max-w-xl">{meta.description}</p>
      </div>

      {/* Category links */}
      <div className="flex flex-wrap gap-2 mb-8">
        {Object.entries(CATEGORY_META).filter(([k]) => k !== "OTHER").map(([key, m]) => (
          <Link key={key} href={`/services/${key}`}
            className={`px-3.5 py-1.5 rounded-xl text-[12.5px] font-medium border transition-all ${
              key === category
                ? "bg-[#1B4332] text-white border-[#1B4332]"
                : "bg-white text-gray-600 border-gray-200 hover:border-gray-300"
            }`}>
            {m.label}
          </Link>
        ))}
      </div>

      {/* Providers */}
      {loading && (
        <div className="flex justify-center py-16">
          <Loader2 size={22} className="animate-spin text-[#1B4332]" />
        </div>
      )}

      {error && (
        <div className="flex items-center gap-2.5 bg-red-50 border border-red-200 text-red-700 text-[13px] px-4 py-3 rounded-xl">
          <AlertCircle size={14} strokeWidth={1.75} /> {error}
        </div>
      )}

      {!loading && !error && providers.length === 0 && (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <span className="text-4xl mb-4">{meta.emoji}</span>
          <p className="text-[15px] font-semibold text-gray-700 mb-1">No providers listed yet</p>
          <p className="text-[13px] text-gray-400">Check back soon — we're growing our network.</p>
        </div>
      )}

      {!loading && providers.length > 0 && (
        <div className="space-y-4">
          {/* Featured first */}
          {providers.filter((p) => p.isFeatured).map((p) => <ServiceCard key={p.id} provider={p} />)}
          {providers.filter((p) => !p.isFeatured).map((p) => <ServiceCard key={p.id} provider={p} />)}
        </div>
      )}
    </div>
  );
}