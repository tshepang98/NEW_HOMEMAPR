// src/modules/locations/services/location.service.ts
// Rule: ONLY API calls. No state, no business logic.
// Location cascade: countries → provinces → cities → suburbs

import { apiClient } from "@/shared/services/api.client";
import { API }       from "@/config/api.config";

export interface LocationItem {
  id:        string;
  name:      string;
  latitude?: number;
  longitude?: number;
}

export interface LocationsResponse {
  success: true;
  data:    LocationItem[];
}

export interface ApiError {
  success: false;
  message: string;
}

export async function getCountries() {
  return apiClient<LocationsResponse | ApiError>(
    API.locations.countries(), { method: "GET", auth: false }
  );
}

// Provinces — defaults to South Africa (ZA) if no countryId provided
export async function getProvinces(countryId?: string) {
  if (countryId) {
    return apiClient<LocationsResponse | ApiError>(
      `${API.locations.provinces()}?countryId=${countryId}`,
      { method: "GET", auth: false }
    );
  }
  // Auto-detect South Africa
  const { data } = await getCountries();
  const countries = Array.isArray((data as unknown as Record<string, unknown>)?.data)
    ? ((data as unknown as Record<string, unknown>).data as LocationItem[])
    : [];
  const za = countries.find((c: LocationItem & { code?: string }) => (c as LocationItem & { code?: string }).code === "ZA")
          ?? countries.find((c) => c.name?.toLowerCase() === "south africa")
          ?? countries[0];

  if (!za?.id) {
    return { data: { success: false, message: "No country found" } as ApiError };
  }
  return apiClient<LocationsResponse | ApiError>(
    `${API.locations.provinces()}?countryId=${za.id}`,
    { method: "GET", auth: false }
  );
}

export async function getCities(provinceId?: string) {
  if (!provinceId) return { data: { success: false, message: "provinceId is required" } as ApiError };
  return apiClient<LocationsResponse | ApiError>(
    `${API.locations.cities()}?provinceId=${provinceId}&page=1&limit=100`,
    { method: "GET", auth: false }
  );
}

export async function getSuburbs(cityId?: string, limit = 200) {
  if (!cityId) return { data: { success: false, message: "cityId is required" } as ApiError };
  return apiClient<LocationsResponse | ApiError>(
    `${API.locations.suburbs()}?cityId=${cityId}&page=1&limit=${limit}`,
    { method: "GET", auth: false }
  );
}

export async function searchSuburbs(q: string) {
  if (q.length < 2) return { data: { success: true as const, data: [] } };
  return apiClient<LocationsResponse | ApiError>(
    `${API.locations.search()}?q=${encodeURIComponent(q)}&type=suburb&page=1&limit=20`,
    { method: "GET", auth: false }
  );
}

export async function searchCities(q: string) {
  if (q.length < 2) return { data: { success: true as const, data: [] } };
  return apiClient<LocationsResponse | ApiError>(
    `${API.locations.search()}?q=${encodeURIComponent(q)}&type=city&page=1&limit=20`,
    { method: "GET", auth: false }
  );
}