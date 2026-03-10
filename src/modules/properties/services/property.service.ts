import { apiClient } from "@/shared/services/api.client";
import { API } from "@/config/api.config";
import type {
  PaginatedProperties,
  SingleProperty,
  CreatePropertyRequest,
  PropertyQueryParams,
  ApiError,
} from "../types/property.types";

function buildQuery(params: PropertyQueryParams): string {
  const q = new URLSearchParams();
  Object.entries(params).forEach(([key, val]) => {
    if (val !== undefined && val !== "" && val !== null) {
      q.set(key, String(val));
    }
  });
  const str = q.toString();
  return str ? `?${str}` : "";
}

export async function getProperties(params: PropertyQueryParams = {}) {
  return apiClient<PaginatedProperties | ApiError>(
    `${API.properties.list}${buildQuery(params)}`,
    { method: "GET", auth: false }
  );
}

export async function searchProperties(params: PropertyQueryParams = {}) {
  return apiClient<PaginatedProperties | ApiError>(
    `${API.properties.search}${buildQuery(params)}`,
    { method: "GET", auth: false }
  );
}

export async function getPropertyById(id: string) {
  return apiClient<SingleProperty | ApiError>(
    API.properties.byId(id),
    { method: "GET", auth: false }
  );
}

export async function getMyListings(params: PropertyQueryParams = {}) {
  return apiClient<PaginatedProperties | ApiError>(
    `${API.properties.myListings}${buildQuery(params)}`,
    { method: "GET", auth: true }
  );
}

export async function createProperty(body: CreatePropertyRequest) {
  return apiClient<SingleProperty | ApiError>(
    API.properties.create,
    { method: "POST", body: JSON.stringify(body), auth: true }
  );
}

export async function updateProperty(id: string, body: Partial<CreatePropertyRequest>) {
  return apiClient<SingleProperty | ApiError>(
    API.properties.update(id),
    { method: "PUT", body: JSON.stringify(body), auth: true }
  );
}

export async function deleteProperty(id: string) {
  return apiClient<{ success: boolean } | ApiError>(
    API.properties.delete(id),
    { method: "DELETE", auth: true }
  );
}