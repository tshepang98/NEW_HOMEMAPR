"use client";

// src/shared/components/form/LocationCascade.tsx
// Rule: Component only — renders cascade dropdowns.
//       Data fetching in useLocationCascade hook.

import { useState, useEffect } from "react";
import { Loader2, ChevronDown } from "lucide-react";
import * as locationService from "@/modules/locations/services/location.service";
import { cn } from "@/shared/utils/cn";

interface LocationValue {
  countryId:  string;
  provinceId: string;
  cityId:     string;
  suburbId:   string;
  suburbName?: string;
  cityName?:  string;
  latitude?:  number;
  longitude?: number;
}

interface Props {
  value:    LocationValue;
  onChange: (v: LocationValue) => void;
  error?:   string;
}

interface Item { id: string; name: string; latitude?: number; longitude?: number }

function Select({
  label, value, options, onChange, loading, disabled, placeholder,
}: {
  label:       string;
  value:       string;
  options:     Item[];
  onChange:    (v: string, item: Item) => void;
  loading?:    boolean;
  disabled?:   boolean;
  placeholder?: string;
}) {
  return (
    <div>
      <label className="block text-[12px] font-medium text-gray-600 mb-1.5">{label}</label>
      <div className="relative">
        <select
          value={value}
          disabled={disabled || loading}
          onChange={(e) => {
            const found = options.find((o) => o.id === e.target.value);
            if (found) onChange(found.id, found);
          }}
          className={cn(
            "w-full h-10 pl-3 pr-8 text-[13.5px] border rounded-xl appearance-none transition-all focus:outline-none focus:ring-2 focus:ring-[#1B4332]/10 focus:border-[#1B4332]",
            disabled || loading
              ? "bg-gray-50 text-gray-400 border-gray-200 cursor-not-allowed"
              : "bg-white text-gray-900 border-gray-200 hover:border-gray-300",
          )}
        >
          <option value="">{placeholder ?? `Select ${label.toLowerCase()}`}</option>
          {options.map((o) => (
            <option key={o.id} value={o.id}>{o.name}</option>
          ))}
        </select>
        <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none">
          {loading
            ? <Loader2 size={13} className="animate-spin text-gray-400" />
            : <ChevronDown size={13} className="text-gray-400" strokeWidth={2} />
          }
        </div>
      </div>
    </div>
  );
}

export default function LocationCascade({ value, onChange, error }: Props) {
  const [provinces, setProvinces] = useState<Item[]>([]);
  const [cities,    setCities]    = useState<Item[]>([]);
  const [suburbs,   setSuburbs]   = useState<Item[]>([]);
  const [loading,   setLoading]   = useState({ provinces: false, cities: false, suburbs: false });

  // Load provinces on mount (auto-selects South Africa)
  useEffect(() => {
    setLoading((l) => ({ ...l, provinces: true }));
    locationService.getProvinces()
      .then(({ data }) => {
        const d = data as unknown as Record<string, unknown>;
        if (d?.success === true) setProvinces((d.data as Item[]) ?? []);
      })
      .catch(() => {})
      .finally(() => setLoading((l) => ({ ...l, provinces: false })));
  }, []);

  // Load cities when province changes
  function onProvinceChange(provinceId: string) {
    onChange({ ...value, provinceId, cityId: "", suburbId: "", suburbName: "", cityName: "" });
    setCities([]);
    setSuburbs([]);
    if (!provinceId) return;
    setLoading((l) => ({ ...l, cities: true }));
    locationService.getCities(provinceId)
      .then(({ data }) => {
        const d = data as unknown as Record<string, unknown>;
        if (d?.success === true) setCities((d.data as Item[]) ?? []);
      })
      .catch(() => {})
      .finally(() => setLoading((l) => ({ ...l, cities: false })));
  }

  // Load suburbs when city changes
  function onCityChange(cityId: string, city: Item) {
    onChange({ ...value, cityId, cityName: city.name, suburbId: "", suburbName: "" });
    setSuburbs([]);
    if (!cityId) return;
    setLoading((l) => ({ ...l, suburbs: true }));
    locationService.getSuburbs(cityId)
      .then(({ data }) => {
        const d = data as unknown as Record<string, unknown>;
        if (d?.success === true) setSuburbs((d.data as Item[]) ?? []);
      })
      .catch(() => {})
      .finally(() => setLoading((l) => ({ ...l, suburbs: false })));
  }

  function onSuburbChange(suburbId: string, suburb: Item & { latitude?: number; longitude?: number }) {
    onChange({
      ...value,
      suburbId,
      suburbName: suburb.name,
      latitude:   suburb.latitude,
      longitude:  suburb.longitude,
    });
  }

  return (
    <div className="space-y-4">
      <Select
        label="Province"
        value={value.provinceId}
        options={provinces}
        onChange={(id) => onProvinceChange(id)}
        loading={loading.provinces}
        placeholder="Select province"
      />
      <Select
        label="City"
        value={value.cityId}
        options={cities}
        onChange={onCityChange}
        loading={loading.cities}
        disabled={!value.provinceId}
        placeholder={value.provinceId ? "Select city" : "Select province first"}
      />
      <Select
        label="Suburb"
        value={value.suburbId}
        options={suburbs}
        onChange={onSuburbChange}
        loading={loading.suburbs}
        disabled={!value.cityId}
        placeholder={value.cityId ? "Select suburb" : "Select city first"}
      />
      {error && <p className="text-[12px] text-red-500">{error}</p>}
    </div>
  );
}