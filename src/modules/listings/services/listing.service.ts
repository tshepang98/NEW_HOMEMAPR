// src/modules/listings/services/listing.service.ts

import { apiClient } from "@/shared/services/api.client";
import { API }       from "@/config/api.config";
import type { ListingFormValues } from "../types/listing.types";

function toRequestBody(values: ListingFormValues) {
  return {
    title:        values.title.trim(),
    description:  values.description.trim(),
    price:        Number(values.price),
    type:         values.propertyType,   // backend uses "type" not "propertyType"
    listingType:  values.listingType,
    bedrooms:     values.bedrooms     ? Number(values.bedrooms)     : undefined,
    bathrooms:    values.bathrooms    ? Number(values.bathrooms)    : undefined,
    parkingSpaces: values.parkingSpots ? Number(values.parkingSpots) : undefined,
    size:         values.floorSize    ? Number(values.floorSize)    : undefined,
    erfSize:      values.erfSize      ? Number(values.erfSize)      : undefined,
    address:      values.address.trim(),
    postalCode:   values.postalCode.trim(),
    latitude:     values.latitude ?? undefined,
    longitude:    values.longitude ?? undefined,
    // Send suburbId — backend resolves city/province from it
    // Also send names as fallback
    suburbId:     values.suburbId,
    suburb:       values.suburbName,
    city:         values.cityName,
    province:     values.provinceName,
  };
}

export async function createListing(values: ListingFormValues) {
  return apiClient<Record<string, unknown>>(
    API.properties.create(),
    { method: "POST", body: JSON.stringify(toRequestBody(values)), auth: true }
  );
}

export async function updateListing(id: string, values: ListingFormValues) {
  return apiClient<Record<string, unknown>>(
    API.properties.update(id),
    { method: "PATCH", body: JSON.stringify(toRequestBody(values)), auth: true }
  );
}

export async function deleteListing(id: string) {
  return apiClient<Record<string, unknown>>(
    API.properties.delete(id),
    { method: "DELETE", auth: true }
  );
}

// Draft persistence
const DRAFT_KEY = "hm-listing-draft";

export function saveDraft(values: ListingFormValues) {
  try { localStorage.setItem(DRAFT_KEY, JSON.stringify(values)); } catch {}
}

export function loadDraft(): ListingFormValues | null {
  try {
    const raw = localStorage.getItem(DRAFT_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch { return null; }
}

export function clearDraft() {
  try { localStorage.removeItem(DRAFT_KEY); } catch {}
}