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

export async function getProvinces() {
  return apiClient<LocationsResponse | ApiError>(
    API.locations.provinces,
    { method: "GET", auth: false }
  );
}

export async function getCities(provinceId?: string) {
  const url = provinceId
    ? `${API.locations.cities}?provinceId=${encodeURIComponent(provinceId)}`
    : API.locations.cities;
  return apiClient<LocationsResponse | ApiError>(url, { method: "GET", auth: false });
}

export async function getSuburbs(cityId?: string) {
  const url = cityId
    ? `${API.locations.suburbs}?cityId=${encodeURIComponent(cityId)}`
    : API.locations.suburbs;
  return apiClient<LocationsResponse | ApiError>(url, { method: "GET", auth: false });
}

export async function searchSuburbs(q: string) {
  if (q.length < 2) return { data: { success: true as const, data: [] } };
  return apiClient<LocationsResponse | ApiError>(
    `${API.locations.search}?q=${encodeURIComponent(q)}&type=suburb`,
    { method: "GET", auth: false }
  );
}

export async function searchCities(q: string) {
  if (q.length < 2) return { data: { success: true as const, data: [] } };
  return apiClient<LocationsResponse | ApiError>(
    `${API.locations.search}?q=${encodeURIComponent(q)}&type=city`,
    { method: "GET", auth: false }
  );
}