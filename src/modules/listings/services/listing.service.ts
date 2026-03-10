import { apiClient } from "@/shared/services/api.client";
import { API } from "@/config/api.config";
import type { ListingFormValues } from "../types/listing.types";
import type {
  SingleProperty,
  ApiError,
} from "@/modules/properties/types/property.types";

function toRequestBody(values: ListingFormValues) {
  return {
    title:        values.title,
    description:  values.description,
    price:        Number(values.price),
    listingType:  values.listingType,
    propertyType: values.propertyType,
    bedrooms:     values.bedrooms     ? Number(values.bedrooms)     : undefined,
    bathrooms:    values.bathrooms    ? Number(values.bathrooms)    : undefined,
    parkingSpots: values.parkingSpots ? Number(values.parkingSpots) : undefined,
    floorSize:    values.floorSize    ? Number(values.floorSize)    : undefined,
    erfSize:      values.erfSize      ? Number(values.erfSize)      : undefined,
    address:      values.address,
    suburb:       values.suburb,
    city:         values.city,
    province:     values.province,
    postalCode:   values.postalCode,
    latitude:     Number(values.latitude),
    longitude:    Number(values.longitude),
  };
}

export async function createListing(values: ListingFormValues) {
  return apiClient<SingleProperty | ApiError>(
    API.properties.create,
    { method: "POST", body: JSON.stringify(toRequestBody(values)), auth: true }
  );
}

export async function updateListing(id: string, values: ListingFormValues) {
  return apiClient<SingleProperty | ApiError>(
    API.properties.update(id),
    { method: "PUT", body: JSON.stringify(toRequestBody(values)), auth: true }
  );
}

export async function deleteListing(id: string) {
  return apiClient<{ success: boolean } | ApiError>(
    API.properties.delete(id),
    { method: "DELETE", auth: true }
  );
}

// Draft persistence in localStorage
const DRAFT_KEY = "hm-listing-draft";

export function saveDraft(values: ListingFormValues) {
  try {
    localStorage.setItem(DRAFT_KEY, JSON.stringify(values));
  } catch { /* ignore */ }
}

export function loadDraft(): ListingFormValues | null {
  try {
    const raw = localStorage.getItem(DRAFT_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function clearDraft() {
  try { localStorage.removeItem(DRAFT_KEY); } catch { /* ignore */ }
}