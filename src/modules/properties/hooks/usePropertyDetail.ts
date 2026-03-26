// src/modules/properties/hooks/usePropertyDetail.ts
// Rule: data fetching + business logic. No JSX.

import { useState, useEffect, useCallback } from "react";
import { apiClient }  from "@/shared/services/api.client";
import { API }        from "@/config/api.config";
import { useAuthStore } from "@/shared/store/auth.store";

export interface PropertyDetail {
  id:              string;
  title:           string;
  description?:    string;
  price:           string;
  type:            string;
  listingType?:    string;
  status:          string;
  tier:            string;
  viewCount:       number;
  bedrooms?:       number | null;
  bathrooms?:      number | null;
  parkingSpaces?:  number | null;
  size?:           number | null;
  address?:        string;
  latitude?:       number | null;
  longitude?:      number | null;
  amenities?:      string[];
  virtualTourUrl?: string | null;
  suburb:          { id: string; name: string; city: { id: string; name: string; province?: { id: string; name: string } } } | null;
  agent?:          { id: string; firstName: string; lastName: string; phone?: string; avatarUrl: string | null; verified: boolean } | null;
  media:           { url: string; type: string; order: number }[];
  featured?:       { startDate: string; endDate: string } | null;
  createdAt:       string;
}

export function usePropertyDetail(id: string) {
  const [property, setProperty] = useState<PropertyDetail | null>(null);
  const [loading,  setLoading]  = useState(true);
  const [error,    setError]    = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    // Avoid setState synchronously inside the effect callback
    Promise.resolve().then(() => setLoading(true));
    Promise.resolve().then(() => setError(null));

    apiClient<unknown>(API.properties.byId(id), { method: "GET", auth: false })
      .then(({ data }) => {
        const d = data as Record<string, unknown>;
        if (d?.success === true) {
          setProperty(d.data as PropertyDetail);
          // Record view silently — fire and forget
          apiClient(API.properties.view(id), { method: "PATCH", auth: false }).catch(() => {});
        } else {
          setError((d?.message as string) ?? "Property not found.");
        }
      })
      .catch(() => setError("Could not load property. Please try again."))
      .finally(() => setLoading(false));
  }, [id]);

  return { property, loading, error };
}

export function useEnquiry(propertyId: string) {
  const user = useAuthStore((s) => s.user);
  const [submitting, setSubmitting] = useState(false);
  const [submitted,  setSubmitted]  = useState(false);
  const [error,      setError]      = useState<string | null>(null);

  const submit = useCallback(async (form: {
    name:    string;
    email:   string;
    phone:   string;
    message: string;
  }) => {
    setSubmitting(true);
    setError(null);
    try {
      const { data } = await apiClient<unknown>(
        API.leads.create(),
        {
          method: "POST",
          body:   JSON.stringify({ ...form, propertyId }),
          auth:   false,
        }
      );
      const d = data as Record<string, unknown>;
      if (d?.success === true) {
        setSubmitted(true);
      } else {
        setError((d?.message as string) ?? "Failed to send enquiry.");
      }
    } catch {
      setError("Could not send enquiry. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }, [propertyId]);

  return { submit, submitting, submitted, error, user };
}