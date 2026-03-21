"use client";

import { useEffect, useRef } from "react";
import type { RefObject } from "react";
import { loadGoogleMapsPlaces } from "../utils/googlePlacesLoader";

function stripDigitsKeepPunctuation(v: string) {
  return (v ?? "")
    .replace(/[0-9]/g, "")
    .replace(/[^\p{L}\s,'-]/gu, "")
    .replace(/\s+/g, " ")
    .trimStart();
}

function buildRegionQueryFromPlace(place: any): string {
  const comps: any[] = Array.isArray(place?.address_components)
    ? place.address_components
    : [];

  const byType = (t: string) =>
    comps.find((c) => Array.isArray(c.types) && c.types.includes(t));

  const suburb =
    byType("sublocality_level_1")?.long_name ??
    byType("sublocality")?.long_name ??
    byType("neighborhood")?.long_name ??
    "";
  const city =
    byType("locality")?.long_name ??
    byType("administrative_area_level_2")?.long_name ??
    "";
  const province = byType("administrative_area_level_1")?.long_name ?? "";

  const parts = [suburb, city, province].filter(Boolean);
  if (parts.length === 0) {
    const fallback = String(place?.name ?? place?.formatted_address ?? "");
    return stripDigitsKeepPunctuation(fallback);
  }

  return parts.join(", ");
}

export function useGooglePlacesAutocomplete({
  inputRef,
  onSelectLabel,
  onSelectPlace,
  enabled = true,
}: {
  inputRef: RefObject<HTMLInputElement | null>;
  onSelectLabel: (label: string) => void;
  onSelectPlace?: (place: any, label: string) => void;
  enabled?: boolean;
}) {
  const autocompleteRef = useRef<any>(null);

  useEffect(() => {
    if (!enabled) return;
    if (typeof window === "undefined") return;

    let cancelled = false;

    async function init() {
      await loadGoogleMapsPlaces();
      if (cancelled) return;

      const AutocompleteCtor = window.google?.maps?.places?.Autocomplete;
      if (!AutocompleteCtor) return;

      const el = inputRef.current;
      if (!el) return;

      // Avoid re-instantiating autocomplete on every render.
      if (autocompleteRef.current) return;

      const autocomplete = new AutocompleteCtor(el, {
        fields: [
          "address_components",
          "formatted_address",
          "name",
          "place_id",
          "geometry",
        ],
        types: ["(regions)"],
        componentRestrictions: { country: "za" },
      });

      autocomplete.addListener("place_changed", () => {
        const place = autocomplete.getPlace?.();
        if (!place) return;

        const label = stripDigitsKeepPunctuation(
          buildRegionQueryFromPlace(place)
        ).trim();
        if (!label) return;

        onSelectLabel(label);
        if (onSelectPlace) onSelectPlace(place, label);
      });

      autocompleteRef.current = autocomplete;
    }

    void init();

    return () => {
      cancelled = true;
      autocompleteRef.current = null;
    };
  }, [enabled, inputRef, onSelectLabel]);
}

