"use client";

import { useEffect, useRef } from "react";
import type { RefObject } from "react";
import { loadGoogleMapsPlaces } from "@/modules/properties/utils/googlePlacesLoader";

type GooglePlace = {
  formatted_address?: string;
  name?: string;
  geometry?: {
    location?: {
      lat?: () => number;
      lng?: () => number;
    };
  };
};

type AutocompleteCtor = new (
  el: HTMLInputElement,
  opts: unknown
) => {
  getPlace?: () => GooglePlace | undefined;
  addListener: (event: string, cb: () => void) => void;
};

export function useGooglePlacesAddressAutocomplete({
  inputRef,
  enabled = true,
  onSelect,
}: {
  inputRef: RefObject<HTMLInputElement | null>;
  enabled?: boolean;
  onSelect: (args: {
    place: GooglePlace;
    formattedAddress: string;
    lat: number | null;
    lng: number | null;
  }) => void;
}) {
  const autocompleteRef = useRef<unknown>(null);

  useEffect(() => {
    if (!enabled) return;
    if (typeof window === "undefined") return;

    let cancelled = false;

    async function init() {
      try {
        await loadGoogleMapsPlaces();
        if (cancelled) return;

        const AutocompleteCtor = (
          (window.google as unknown as { maps?: { places?: { Autocomplete?: AutocompleteCtor } } })
            ?.maps?.places?.Autocomplete
        );
        if (!AutocompleteCtor) return;

        const el = inputRef.current;
        if (!el) return;

        if (autocompleteRef.current) return; // already wired

        const autocomplete = new AutocompleteCtor(el, {
          fields: [
            "place_id",
            "formatted_address",
            "geometry",
            "address_components",
          ],
          types: ["geocode"],
          componentRestrictions: { country: "za" },
        });

        autocomplete.addListener("place_changed", () => {
          const place = autocomplete.getPlace?.();
          if (!place) return;

          const formattedAddress =
            place.formatted_address || place.name || "";

          const lat = place.geometry?.location?.lat?.() ?? null;
          const lng = place.geometry?.location?.lng?.() ?? null;

          if (!formattedAddress.trim()) return;

          onSelect({
            place,
            formattedAddress: formattedAddress.trim(),
            lat: typeof lat === "number" ? lat : null,
            lng: typeof lng === "number" ? lng : null,
          });
        });

        autocompleteRef.current = autocomplete;
      } catch {
        // Fail silently; manual address entry still works.
      }
    }

    void init();

    return () => {
      cancelled = true;
      autocompleteRef.current = null;
    };
  }, [enabled, inputRef, onSelect]);
}

