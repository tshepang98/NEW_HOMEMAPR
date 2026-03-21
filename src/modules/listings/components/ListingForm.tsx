"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  MapPin, DollarSign, Home, Image as ImageIcon,
  ChevronRight, ChevronLeft,
} from "lucide-react";
import { useListingForm }  from "../hooks/useListingForm";
import { useGooglePlacesAddressAutocomplete } from "../hooks/useGooglePlacesAddressAutocomplete";
import PhotoUploader       from "./PhotoUploader";
import LocationCascade     from "@/modules/locations/components/LocationCascade";
import Input               from "@/shared/components/ui/Input";
import Select              from "@/shared/components/ui/Select";
import Button              from "@/shared/components/ui/Button";
import type { DraftPhoto } from "../types/listing.types";
import {
  PROPERTY_TYPE_OPTIONS,
  LISTING_TYPE_OPTIONS,
} from "../types/listing.types";

const STEPS = [
  { id: 1, label: "Details",  icon: Home        },
  { id: 2, label: "Location", icon: MapPin      },
  { id: 3, label: "Pricing",  icon: DollarSign  },
  { id: 4, label: "Photos",   icon: ImageIcon   },
];

interface ListingFormProps {
  editId?: string;
}

export default function ListingForm({ editId }: ListingFormProps) {
  const router = useRouter();
  const [step,   setStep]   = useState(1);
  const [photos, setPhotos] = useState<DraftPhoto[]>([]);
  const [propertyIdForPhotos, setPropertyIdForPhotos] = useState<string | null>(() => editId ?? null);
  const placeInputRef = useRef<HTMLInputElement | null>(null);

  const {
    values, errors, loading, submitError,
    createdId, setField, submit,
  } = useListingForm(editId);

  // Ensure Google Places suggestions sit above the wizard UI.
  useEffect(() => {
    const id = "hm-pac-style-listing";
    if (typeof document === "undefined") return;
    if (document.getElementById(id)) return;

    const style = document.createElement("style");
    style.id = id;
    style.textContent = `
      .pac-container {
        z-index: 99999 !important;
        background: rgba(255, 255, 255, 0.98) !important;
        border: 1px solid rgba(209, 213, 219, 0.95) !important;
        border-radius: 12px !important;
        overflow: hidden !important;
        box-shadow: 0 20px 60px rgba(0,0,0,0.18) !important;
        font-family: ui-sans-serif, system-ui, -apple-system, sans-serif !important;
      }
      .pac-item-query,
      .pac-item,
      .pac-item span {
        color: #111827 !important;
      }
      .pac-item:hover {
        background: rgba(17,24,39,0.06) !important;
      }
      .pac-item-selected {
        background: rgba(17,24,39,0.10) !important;
      }
    `;
    document.head.appendChild(style);
  }, []);

  useGooglePlacesAddressAutocomplete({
    inputRef: placeInputRef,
    enabled: step === 2,
    onSelect: ({ formattedAddress, lat, lng }) => {
      setField("address", formattedAddress as any);
      setField("latitude", (lat ?? null) as any);
      setField("longitude", (lng ?? null) as any);
    },
  });

  // The property ID to use for photo uploads
  const propertyId = editId ?? propertyIdForPhotos ?? createdId;

  async function handleSubmit() {
    const id = await submit();
    if (id) {
      // After a successful create/update, always move the user to the Photos step.
      // They can still skip from Step 4 (e.g. "Skip photos for now").
      if (!editId) setPropertyIdForPhotos(id);
      setStep(4);
    }
  }

  function handleFinish() {
    router.push("/my-listings");
  }

  const canGoNext = () => {
    if (step === 1) return values.title && values.description && values.listingType && values.propertyType;
    if (step === 2) return values.address && values.provinceId && values.cityId && values.suburbId && values.postalCode;
    if (step === 3) return values.price;
    return true;
  };

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-8">
      <div className="mb-8">
        <h1 className="text-xl font-semibold text-gray-900 mb-1">
          {editId ? "Edit listing" : "New listing"}
        </h1>
        <p className="text-sm text-gray-500">Fill in the details about your property.</p>
      </div>

      {/* Step indicators */}
      <div className="flex items-center gap-0 mb-8">
        {STEPS.map((s, idx) => {
          const Icon   = s.icon;
          const active = step === s.id;
          const done   = step > s.id;
          return (
            <div key={s.id} className="flex items-center flex-1">
              <div className="flex flex-col items-center gap-1 flex-shrink-0">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-semibold transition-colors ${
                  done   ? "bg-green-500 text-white" :
                  active ? "bg-gray-900 text-white"  :
                           "bg-gray-100 text-gray-400"
                }`}>
                  {done ? "✓" : <Icon size={14} strokeWidth={1.75} />}
                </div>
                <span className={`text-[11px] font-medium ${active ? "text-gray-900" : "text-gray-400"}`}>
                  {s.label}
                </span>
              </div>
              {idx < STEPS.length - 1 && (
                <div className={`flex-1 h-px mx-2 mb-4 ${done ? "bg-green-400" : "bg-gray-200"}`} />
              )}
            </div>
          );
        })}
      </div>

      {/* Step content */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 mb-6">

        {/* Step 1 — Property details */}
        {step === 1 && (
          <div className="flex flex-col gap-4">
            <Input
              label="Listing title"
              name="title"
              placeholder="e.g. Spacious 3-bedroom house in Sandton"
              value={values.title}
              onChange={(e) => setField("title", e.target.value)}
              error={errors.title}
              required
            />
            <div className="flex flex-col gap-1.5">
              <label htmlFor="description" className="text-sm font-medium text-gray-700">
                Description <span className="text-red-500">*</span>
              </label>
              <textarea
                id="description"
                name="description"
                placeholder="Describe the property — features, condition, nearby amenities..."
                value={values.description}
                onChange={(e) => setField("description", e.target.value)}
                rows={5}
                className="w-full rounded-[10px] border border-gray-200 bg-white px-3.5 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 shadow-sm focus:outline-none focus:border-gray-900 focus:ring-2 focus:ring-gray-900/10 resize-none"
              />
              {errors.description && <p className="text-xs text-red-500">{errors.description}</p>}
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Select
                label="Listing type"
                name="listingType"
                placeholder="Select..."
                value={values.listingType}
                onChange={(e) => setField("listingType", e.target.value)}
                options={[...LISTING_TYPE_OPTIONS]}
                error={errors.listingType}
                required
              />
              <Select
                label="Property type"
                name="propertyType"
                placeholder="Select..."
                value={values.propertyType}
                onChange={(e) => setField("propertyType", e.target.value)}
                options={[...PROPERTY_TYPE_OPTIONS]}
                error={errors.propertyType}
                required
              />
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <Input label="Bedrooms"  name="bedrooms"     type="number" min="0" placeholder="0" value={values.bedrooms}    onChange={(e) => setField("bedrooms",    e.target.value)} />
              <Input label="Bathrooms" name="bathrooms"    type="number" min="0" placeholder="0" value={values.bathrooms}   onChange={(e) => setField("bathrooms",   e.target.value)} />
              <Input label="Parking"   name="parkingSpots" type="number" min="0" placeholder="0" value={values.parkingSpots} onChange={(e) => setField("parkingSpots", e.target.value)} />
              <Input label="Floor m²"  name="floorSize"    type="number" min="0" placeholder="0" value={values.floorSize}   onChange={(e) => setField("floorSize",   e.target.value)} />
            </div>
          </div>
        )}

        {/* Step 2 — Location */}
        {step === 2 && (
          <div className="flex flex-col gap-4">
            <Input
              label="Street address"
              name="address"
              placeholder="e.g. 12 Main Street"
              value={values.address}
              ref={placeInputRef}
              onChange={(e) => {
                setField("address", e.target.value);
                // If the user edits manually, clear stale coords.
                setField("latitude", null);
                setField("longitude", null);
              }}
              error={errors.address}
              required
            />
            <p className="text-xs text-gray-500">
              Tip: select an autocomplete suggestion to store exact map coordinates.
            </p>
            <LocationCascade
              provinceId={values.provinceId}
              cityId={values.cityId}
              suburbId={values.suburbId}
              onProvince={(id, name) => {
                setField("provinceId",   id);
                setField("provinceName", name);
                setField("cityId",   "");
                setField("cityName", "");
                setField("suburbId",   "");
                setField("suburbName", "");
              }}
              onCity={(id, name) => {
                setField("cityId",   id);
                setField("cityName", name);
                setField("suburbId",   "");
                setField("suburbName", "");
              }}
              onSuburb={(id, name) => {
                setField("suburbId",   id);
                setField("suburbName", name);
              }}
              errors={{
                province: errors.provinceId,
                city:     errors.cityId,
                suburb:   errors.suburbId,
              }}
            />
            <Input
              label="Postal code"
              name="postalCode"
              placeholder="e.g. 2196"
              value={values.postalCode}
              onChange={(e) => setField("postalCode", e.target.value)}
              error={errors.postalCode}
              required
            />
            <div className="flex items-start gap-2 bg-blue-50 border border-blue-100 rounded-xl px-3 py-2.5">
              <MapPin size={14} className="text-blue-400 flex-shrink-0 mt-0.5" />
              <p className="text-xs text-blue-600">
                Your property will be automatically placed on the map based on the address and suburb you enter.
              </p>
            </div>
          </div>
        )}

        {/* Step 3 — Pricing */}
        {step === 3 && (
          <div className="flex flex-col gap-4">
            <Input
              label="Price (ZAR)"
              name="price"
              type="number"
              min="0"
              placeholder="e.g. 1500000"
              value={values.price}
              onChange={(e) => setField("price", e.target.value)}
              error={errors.price}
              hint={values.listingType === "TO_LET" ? "Monthly rental amount" : "Asking price"}
              required
            />
            <Input
              label="Erf size m² (optional)"
              name="erfSize"
              type="number"
              min="0"
              placeholder="e.g. 500"
              value={values.erfSize}
              onChange={(e) => setField("erfSize", e.target.value)}
            />
            {values.price && (
              <div className="bg-gray-50 rounded-xl p-4 border border-gray-100">
                <p className="text-xs text-gray-400 mb-1">Price preview</p>
                <p className="text-xl font-bold text-gray-900">
                  {new Intl.NumberFormat("en-ZA", {
                    style: "currency", currency: "ZAR", maximumFractionDigits: 0,
                  }).format(Number(values.price))}
                  {values.listingType === "TO_LET" && (
                    <span className="text-sm font-normal text-gray-400">/month</span>
                  )}
                </p>
              </div>
            )}

            {/* Photos are handled after creation from My Listings (edit listing). */}
          </div>
        )}

        {/* Step 4 — Photos */}
        {step === 4 && (
          <div className="flex flex-col gap-4">
            {propertyId ? (
              <>
                <PhotoUploader
                  propertyId={propertyId}
                  photos={photos}
                  onChange={setPhotos}
                  maxPhotos={10}
                />
                <p className="text-xs text-gray-400 text-center">
                  Photos are saved automatically. You can add more later from My Listings.
                </p>
              </>
            ) : (
              <div className="text-center py-8">
                <p className="text-sm text-gray-400">
                  Create your listing first, then you can upload photos.
                </p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Error */}
      {submitError && (
        <div className="mb-4 flex items-center gap-2.5 px-4 py-3 bg-red-50 border border-red-200 rounded-xl text-sm text-red-700">
          <span className="w-1.5 h-1.5 rounded-full bg-red-500 flex-shrink-0" />
          {submitError}
        </div>
      )}

      {/* Navigation */}
      <div className="flex items-center justify-between">
        <Button
          variant="secondary"
          onClick={() => setStep((s) => s - 1)}
          disabled={step === 1}
          leftIcon={<ChevronLeft size={15} strokeWidth={2} />}
        >
          Back
        </Button>

        {step < 3 && (
          <Button
            onClick={() => setStep((s) => s + 1)}
            disabled={!canGoNext()}
            rightIcon={<ChevronRight size={15} strokeWidth={2} />}
          >
            Next
          </Button>
        )}

        {step === 3 && (
          <Button onClick={handleSubmit} loading={loading}>
            {editId ? "Save changes" : "Create listing"}
          </Button>
        )}

        {step === 4 && (
          <Button onClick={handleFinish}>
            Finish & view listings
          </Button>
        )}
      </div>
    </div>
  );
}