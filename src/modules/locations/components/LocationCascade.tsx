"use client";

import { useState, useEffect } from "react";
import Select from "@/shared/components/ui/Select";
import * as locationService from "../services/location.service";

interface Option { value: string; label: string; }

interface LocationCascadeProps {
  // These are IDs not names
  provinceId:   string;
  cityId:       string;
  suburbId:     string;
  onProvince:   (id: string, name: string) => void;
  onCity:       (id: string, name: string) => void;
  onSuburb:     (id: string, name: string) => void;
  errors?: {
    province?: string;
    city?:     string;
    suburb?:   string;
  };
}

export default function LocationCascade({
  provinceId, cityId, suburbId,
  onProvince, onCity, onSuburb,
  errors = {},
}: LocationCascadeProps) {
  const [provinces, setProvinces] = useState<Option[]>([]);
  const [cities,    setCities]    = useState<Option[]>([]);
  const [suburbs,   setSuburbs]   = useState<Option[]>([]);
  const [loadingP,  setLoadingP]  = useState(false);
  const [loadingC,  setLoadingC]  = useState(false);
  const [loadingS,  setLoadingS]  = useState(false);

  // Load provinces once
  useEffect(() => {
    Promise.resolve().then(() => setLoadingP(true));
    locationService.getProvinces().then(({ data }) => {
      const d = data as unknown as Record<string, unknown>;
      if (d?.success === true) {
        const items = d.data as { id: string; name: string }[];
        setProvinces(items.map((p) => ({ value: p.id, label: p.name })));
      }
    }).finally(() => setLoadingP(false));
  }, []);

  // Load cities when province changes
  useEffect(() => {
    if (!provinceId) {
      Promise.resolve().then(() => setCities([]));
      return;
    }
    Promise.resolve().then(() => setLoadingC(true));
    locationService.getCities(provinceId).then(({ data }) => {
      const d = data as unknown as Record<string, unknown>;
      if (d?.success === true) {
        const items = d.data as { id: string; name: string }[];
        setCities(items.map((c) => ({ value: c.id, label: c.name })));
      }
    }).finally(() => setLoadingC(false));
  }, [provinceId]);

  // Load suburbs when city changes
  useEffect(() => {
    if (!cityId) {
      Promise.resolve().then(() => setSuburbs([]));
      return;
    }
    Promise.resolve().then(() => setLoadingS(true));
    locationService.getSuburbs(cityId).then(({ data }) => {
      const d = data as unknown as Record<string, unknown>;
      if (d?.success === true) {
        const items = d.data as { id: string; name: string }[];
        setSuburbs(items.map((s) => ({ value: s.id, label: s.name })));
      }
    }).finally(() => setLoadingS(false));
  }, [cityId]);

  function handleProvince(id: string) {
    const name = provinces.find((p) => p.value === id)?.label ?? "";
    onProvince(id, name);
    onCity("", "");
    onSuburb("", "");
    setCities([]);
    setSuburbs([]);
  }

  function handleCity(id: string) {
    const name = cities.find((c) => c.value === id)?.label ?? "";
    onCity(id, name);
    onSuburb("", "");
    setSuburbs([]);
  }

  function handleSuburb(id: string) {
    const name = suburbs.find((s) => s.value === id)?.label ?? "";
    onSuburb(id, name);
  }

  return (
    <div className="flex flex-col gap-3">
      <Select
        label="Province"
        name="province"
        placeholder={loadingP ? "Loading..." : "Select province"}
        value={provinceId}
        onChange={(e) => handleProvince(e.target.value)}
        options={provinces}
        error={errors.province}
        disabled={loadingP}
        required
      />
      <Select
        label="City"
        name="city"
        placeholder={
          !provinceId ? "Select province first" :
          loadingC    ? "Loading cities..."     :
                        "Select city"
        }
        value={cityId}
        onChange={(e) => handleCity(e.target.value)}
        options={cities}
        disabled={!provinceId || loadingC}
        error={errors.city}
        required
      />
      <Select
        label="Suburb"
        name="suburb"
        placeholder={
          !cityId    ? "Select city first"   :
          loadingS   ? "Loading suburbs..."  :
                       "Select suburb"
        }
        value={suburbId}
        onChange={(e) => handleSuburb(e.target.value)}
        options={suburbs}
        disabled={!cityId || loadingS}
        error={errors.suburb}
        required
      />
    </div>
  );
}