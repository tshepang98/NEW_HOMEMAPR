"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Heart, Loader2, MapPin, Bed, Bath } from "lucide-react";
import { useFavouritesStore } from "@/shared/store/favourites.store";
import { getPropertyById }    from "@/modules/properties/services/property.service";
import type { PropertySummary } from "@/modules/properties/types/property.types";
import { normalizeProperty } from "@/modules/properties/utils/normalizePropertyMedia";

function formatPrice(price: string | number): string {
  return new Intl.NumberFormat("en-ZA", {
    style: "currency", currency: "ZAR", maximumFractionDigits: 0,
  }).format(Number(price));
}

export default function SavedPage() {
  const { ids, toggle } = useFavouritesStore();
  const [properties, setProperties] = useState<PropertySummary[]>([]);
  const [loading,    setLoading]    = useState(true);

  useEffect(() => {
    if (ids.length === 0) { setLoading(false); return; }
    Promise.all(ids.map((id) => getPropertyById(id)))
      .then((results) => {
        const items = results
          .map((r) => {
            const d = r.data as unknown as Record<string, unknown>;
            return d?.success === true
              ? normalizeProperty(d.data as PropertySummary)
              : null;
          })
          .filter(Boolean) as PropertySummary[];
        setProperties(items);
      })
      .finally(() => setLoading(false));
  }, [ids]);

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="flex items-center gap-3 mb-6">
        <Heart size={20} className="text-red-500" fill="currentColor" />
        <h1 className="text-xl font-semibold text-gray-900">Saved properties</h1>
        <span className="text-sm text-gray-400">({ids.length})</span>
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <Loader2 size={22} className="animate-spin text-gray-300" />
        </div>
      ) : ids.length === 0 ? (
        <div className="text-center py-20">
          <Heart size={40} className="text-gray-200 mx-auto mb-4" strokeWidth={1.5} />
          <p className="text-gray-400 text-sm mb-2">No saved properties yet.</p>
          <Link href="/properties" className="text-sm text-gray-900 font-medium underline underline-offset-2">
            Browse properties
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {properties.map((p) => (
            <div key={p.id} className="bg-white rounded-xl border border-gray-200 overflow-hidden hover:border-gray-300 transition-colors group">
              {/* Image */}
              <div className="relative aspect-[4/3] bg-gray-100">
                {p.media?.[0]?.url ? (
                  <img src={p.media[0].url} alt={p.title} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-4xl">🏠</div>
                )}
                {/* Remove from saved */}
                <button
                  onClick={() => toggle(p.id)}
                  className="absolute top-2 right-2 w-8 h-8 rounded-full bg-white shadow flex items-center justify-center hover:scale-110 transition-transform"
                  aria-label="Remove from saved"
                >
                  <Heart size={15} className="text-red-500" fill="currentColor" />
                </button>
              </div>
              {/* Info */}
              <Link href={`/properties/${p.id}`} className="block p-4">
                <p className="font-semibold text-gray-900 text-sm truncate">{p.title}</p>
                <p className="text-lg font-bold text-gray-900 mt-1">{formatPrice(p.price)}</p>
                {p.suburb && (
                  <p className="flex items-center gap-1 text-xs text-gray-400 mt-1">
                    <MapPin size={11} />
                    {p.suburb.name}{p.suburb.city?.name ? `, ${p.suburb.city.name}` : ""}
                  </p>
                )}
                <div className="flex items-center gap-3 mt-2 text-xs text-gray-500">
                  {p.bedrooms  != null && <span className="flex items-center gap-1"><Bed  size={11} />{p.bedrooms} bed</span>}
                  {p.bathrooms != null && <span className="flex items-center gap-1"><Bath size={11} />{p.bathrooms} bath</span>}
                </div>
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}