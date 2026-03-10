"use client";

import { useState, useEffect } from "react";
import Select from "@/shared/components/ui/Select";
import * as locationService from "../services/location.service";

interface LocationCascadeProps {
  province:    string;
  city:        string;
  suburb:      string;
  onProvince:  (v: string) => void;
  onCity:      (v: string) => void;
  onSuburb:    (v: string) => void;
  errors?: {
    province?: string;
    city?:     string;
    suburb?:   string;
  };
}

export default function LocationCascade({
  province, city, suburb,
  onProvince, onCity, onSuburb,
  errors = {},
}: LocationCascadeProps) {
  const [provinces, setProvinces] = useState<{ value: string; label: string }[]>([]);
  const [cities,    setCities]    = useState<{ value: string; label: string }[]>([]);
  const [suburbs,   setSuburbs]   = useState<{ value: string; label: string }[]>([]);

  // Load provinces once
  useEffect(() => {
    locationService.getProvinces().then(({ data }) => {
      if (data.success) {
        setProvinces(data.data.map((p) => ({ value: p.name, label: p.name })));
      }
    });
  }, []);

  // Load cities when province changes
  useEffect(() => {
    if (!province) { setCities([]); return; }
    locationService.getCities(province).then(({ data }) => {
      if (data.success) {
        setCities(data.data.map((c) => ({ value: c.name, label: c.name })));
      }
    });
  }, [province]);

  // Load suburbs when city changes
  useEffect(() => {
    if (!city) { setSuburbs([]); return; }
    locationService.getSuburbs(city).then(({ data }) => {
      if (data.success) {
        setSuburbs(data.data.map((s) => ({ value: s.name, label: s.name })));
      }
    });
  }, [city]);

  return (
    <div className="flex flex-col gap-3">
      <Select
        label="Province"
        placeholder="Select province"
        value={province}
        onChange={(e) => { onProvince(e.target.value); onCity(""); onSuburb(""); }}
        options={provinces}
        error={errors.province}
        required
      />
      <Select
        label="City"
        placeholder={province ? "Select city" : "Select province first"}
        value={city}
        onChange={(e) => { onCity(e.target.value); onSuburb(""); }}
        options={cities}
        disabled={!province}
        error={errors.city}
        required
      />
      <Select
        label="Suburb"
        placeholder={city ? "Select suburb" : "Select city first"}
        value={suburb}
        onChange={(e) => onSuburb(e.target.value)}
        options={suburbs}
        disabled={!city}
        error={errors.suburb}
        required
      />
    </div>
  );
}