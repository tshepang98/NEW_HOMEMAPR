"use client";

// src/shared/components/form/LocationCascade.tsx
// Rule: Component only — renders cascade dropdowns.
// Data fetching inline — this is a form sub-component, not a page.

import { useState, useEffect } from "react";
import { Loader2, ChevronDown } from "lucide-react";
import { apiClient } from "@/shared/services/api.client";
import { API }       from "@/config/api.config";
import { cn }        from "@/shared/utils/cn";

export interface LocationValue {
  countryId:   string;
  provinceId:  string;
  cityId:      string;
  suburbId:    string;
  suburbName?: string;
  cityName?:   string;
  latitude?:   number;
  longitude?:  number;
}

interface Item {
  id:         string;
  name:       string;
  latitude?:  number;
  longitude?: number;
}

interface Props {
  value:    LocationValue;
  onChange: (v: LocationValue) => void;
  error?:   string;
}

function Select({ label, value, options, onChange, loading, disabled, placeholder }: {
  label:        string;
  value:        string;
  options:      Item[];
  onChange:     (id: string, item: Item) => void;
  loading?:     boolean;
  disabled?:    boolean;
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
          {options.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}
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
  const [loadingP,  setLoadingP]  = useState(false);
  const [loadingC,  setLoadingC]  = useState(false);
  const [loadingS,  setLoadingS]  = useState(false);

  // Load provinces on mount — auto-selects South Africa
  useEffect(() => {
    // Avoid setState synchronously inside the effect callback
    Promise.resolve().then(() => setLoadingP(true));
    // Get countries first, find ZA, then load provinces
    apiClient<unknown>(API.locations.countries(), { method: "GET", auth: false })
      .then(({ data }) => {
        const d = data as Record<string, unknown>;
        if (d?.success !== true) return;
        const countries = d.data as { id: string; name: string; code?: string }[];
        const za = countries.find((c) => c.code === "ZA")
          ?? countries.find((c) => c.name?.toLowerCase() === "south africa")
          ?? countries[0];
        if (!za?.id) return;
        return apiClient<unknown>(
          `${API.locations.provinces(za.id)}`,
          { method: "GET", auth: false }
        );
      })
      .then((res) => {
        if (!res) return;
        const d = res.data as Record<string, unknown>;
        if (d?.success === true) setProvinces((d.data as Item[]) ?? []);
      })
      .catch(() => {})
      .finally(() => setLoadingP(false));
  }, []);

  function onProvinceChange(provinceId: string) {
    onChange({ ...value, provinceId, cityId: "", suburbId: "", suburbName: "", cityName: "" });
    setCities([]);
    setSuburbs([]);
    if (!provinceId) return;
    setLoadingC(true);
    apiClient<unknown>(
      `${API.locations.cities(provinceId)}?page=1&limit=100`,
      { method: "GET", auth: false }
    )
      .then(({ data }) => {
        const d = data as Record<string, unknown>;
        if (d?.success === true) setCities((d.data as Item[]) ?? []);
      })
      .catch(() => {})
      .finally(() => setLoadingC(false));
  }

  function onCityChange(cityId: string, city: Item) {
    onChange({ ...value, cityId, cityName: city.name, suburbId: "", suburbName: "" });
    setSuburbs([]);
    if (!cityId) return;
    setLoadingS(true);
    apiClient<unknown>(
      `${API.locations.suburbs(cityId)}?page=1&limit=200`,
      { method: "GET", auth: false }
    )
      .then(({ data }) => {
        const d = data as Record<string, unknown>;
        if (d?.success === true) setSuburbs((d.data as Item[]) ?? []);
      })
      .catch(() => {})
      .finally(() => setLoadingS(false));
  }

  function onSuburbChange(suburbId: string, suburb: Item) {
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
        loading={loadingP}
        placeholder="Select province"
      />
      <Select
        label="City"
        value={value.cityId}
        options={cities}
        onChange={onCityChange}
        loading={loadingC}
        disabled={!value.provinceId}
        placeholder={value.provinceId ? "Select city" : "Select province first"}
      />
      <Select
        label="Suburb"
        value={value.suburbId}
        options={suburbs}
        onChange={onSuburbChange}
        loading={loadingS}
        disabled={!value.cityId}
        placeholder={value.cityId ? "Select suburb" : "Select city first"}
      />
      {error && <p className="text-[12px] text-red-500">{error}</p>}
    </div>
  );
}