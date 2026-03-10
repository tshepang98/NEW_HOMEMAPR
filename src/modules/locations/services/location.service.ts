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

export async function getProvinces() {
  return apiClient<LocationsResponse | ApiError>(
    API.locations.provinces,
    { method: "GET", auth: false }
  );
}

export async function getCities(province?: string) {
  const url = province
    ? `${API.locations.cities}?province=${encodeURIComponent(province)}`
    : API.locations.cities;
  return apiClient<LocationsResponse | ApiError>(url, { method: "GET", auth: false });
}

export async function getSuburbs(city?: string) {
  const url = city
    ? `${API.locations.suburbs}?city=${encodeURIComponent(city)}`
    : API.locations.suburbs;
  return apiClient<LocationsResponse | ApiError>(url, { method: "GET", auth: false });
}

export async function searchSuburbs(q: string) {
  // Backend enforces min 2 chars
  if (q.length < 2) return { data: { success: true as const, data: [] } };
  return apiClient<LocationsResponse | ApiError>(
    API.locations.searchSuburbs(q),
    { method: "GET", auth: false }
  );
}

export async function searchCities(q: string) {
  if (q.length < 2) return { data: { success: true as const, data: [] } };
  return apiClient<LocationsResponse | ApiError>(
    API.locations.searchCities(q),
    { method: "GET", auth: false }
  );
}