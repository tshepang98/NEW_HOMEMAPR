import { apiClient } from "@/shared/services/api.client";
import { API } from "@/config/api.config";
import type {
  PaginatedProperties,
  SingleProperty,
  CreatePropertyRequest,
  PropertyQueryParams,
  ApiError,
} from "../types/property.types";

type PropertiesResult = { data: PaginatedProperties | ApiError };
type SinglePropResult = { data: SingleProperty | ApiError };
type DeleteResult     = { data: { success: boolean } | ApiError };

function buildQuery(params: Record<string, unknown>): string {
  const q = new URLSearchParams();
  Object.entries(params).forEach(([key, val]) => {
    if (val !== undefined && val !== "" && val !== null) {
      q.set(key, String(val));
    }
  });
  const str = q.toString();
  return str ? `?${str}` : "";
}

export async function getProperties(params: PropertyQueryParams = {}): Promise<PropertiesResult> {
  return apiClient<PaginatedProperties | ApiError>(
    `${API.properties.list()}${buildQuery(params as Record<string, unknown>)}`,
    { method: "GET", auth: false }
  );
}

export async function searchProperties(params: PropertyQueryParams = {}): Promise<PropertiesResult> {
  // Backend expects `q` for the search string (not `search`).
  const qParams: Record<string, unknown> = { ...(params as Record<string, unknown>) };
  if (typeof qParams.search === "string" && !("q" in qParams)) {
    qParams.q = qParams.search;
    delete qParams.search;
  }

  return apiClient<PaginatedProperties | ApiError>(
    `${API.properties.search()}${buildQuery(qParams)}`,
    { method: "GET", auth: false }
  );
}

export async function getPropertyById(id: string): Promise<SinglePropResult> {
  return apiClient<SingleProperty | ApiError>(
    API.properties.byId(id),
    { method: "GET", auth: false }
  );
}

export async function getMyListings(params: PropertyQueryParams = {}): Promise<PropertiesResult> {
  return apiClient<PaginatedProperties | ApiError>(
    `${API.properties.myListings()}${buildQuery(params as Record<string, unknown>)}`,
    { method: "GET", auth: true }
  );
}

export async function createProperty(body: CreatePropertyRequest): Promise<SinglePropResult> {
  return apiClient<SingleProperty | ApiError>(
    API.properties.create(),
    { method: "POST", body: JSON.stringify(body), auth: true }
  );
}

export async function updateProperty(
  id: string,
  body: Partial<CreatePropertyRequest>
): Promise<SinglePropResult> {
  return apiClient<SingleProperty | ApiError>(
    API.properties.update(id),
    { method: "PATCH", body: JSON.stringify(body), auth: true }
  );
}

export async function updatePropertyStatus(
  id: string,
  status: string
): Promise<SinglePropResult> {
  // API.properties.status is the correct key (not updateStatus)
  return apiClient<SingleProperty | ApiError>(
    API.properties.status(id),
    { method: "PATCH", body: JSON.stringify({ status }), auth: true }
  );
}

export async function deleteProperty(id: string): Promise<DeleteResult> {
  return apiClient<{ success: boolean } | ApiError>(
    API.properties.delete(id),
    { method: "DELETE", auth: true }
  );
}

export async function recordPropertyView(id: string) {
  return apiClient<{ success: boolean; message?: string } | ApiError>(
    API.properties.view(id),
    { method: "PATCH", auth: false }
  );
}