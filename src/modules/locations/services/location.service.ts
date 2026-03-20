// src/modules/locations/services/location.service.ts

import { apiClient } from "@/shared/services/api.client";
import { API } from "@/config/api.config";

export interface LocationItem {
  id:   string;
  name: string;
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
  return apiClient<{ success: true; data: LocationItem[] } | ApiError>(
    API.locations.countries,
    { method: "GET", auth: false }
  );
}

export async function getProvinces() {
  // Backend requires `countryId`. Since the UI doesn't select a country, we default to:
  // - "South Africa" if present
  // - otherwise, the first available country.
  const { data } = await getCountries();
  const countries = Array.isArray((data as any)?.data)
    ? (data as any).data as Array<{ id: string; name: string; code?: string }>
    : [];
  const selected =
    countries.find((c) => c.code === "ZA") ??
    countries.find((c) => c.name?.toLowerCase() === "south africa") ??
    countries[0];

  if (!selected?.id) {
    return {
      data: {
        success: false,
        message: "No countries found. Cannot load provinces.",
      } as ApiError,
    };
  }

  return apiClient<LocationsResponse | ApiError>(
    API.locations.provincesByCountry(selected.id),
    { method: "GET", auth: false }
  );
}

export async function getCities(provinceId?: string) {
  if (!provinceId) return { data: { success: false, message: "provinceId is required" } as ApiError };
  return apiClient<LocationsResponse | ApiError>(
    `${API.locations.citiesByProvince(provinceId)}?page=1&limit=100`,
    { method: "GET", auth: false }
  );
}

export async function getSuburbs(cityId?: string) {
  if (!cityId) return { data: { success: false, message: "cityId is required" } as ApiError };
  return apiClient<LocationsResponse | ApiError>(
    `${API.locations.suburbsByCity(cityId)}?page=1&limit=100`,
    { method: "GET", auth: false }
  );
}

export async function searchSuburbs(q: string) {
  if (q.length < 2) return { data: { success: true as const, data: [] } };
  return apiClient<LocationsResponse | ApiError>(
    `${API.locations.suburbSearch}?q=${encodeURIComponent(q)}&page=1&limit=20`,
    { method: "GET", auth: false }
  );
}

export async function searchCities(q: string) {
  if (q.length < 2) return { data: { success: true as const, data: [] } };
  return apiClient<LocationsResponse | ApiError>(
    `${API.locations.citySearch}?q=${encodeURIComponent(q)}&page=1&limit=20`,
    { method: "GET", auth: false }
  );
}