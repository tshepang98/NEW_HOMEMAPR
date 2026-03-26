// src/modules/favourites/hooks/useSavedProperties.ts
import { useState, useEffect, useCallback } from "react";
import { apiClient }    from "@/shared/services/api.client";
import { API }          from "@/config/api.config";
import { useAuthStore } from "@/shared/store/auth.store";

export interface SavedProperty {
  id:         string;
  propertyId: string;
  createdAt:  string;
  property: {
    id:           string;
    title:        string;
    price:        string;
    type:         string;
    listingType?: string;
    status:       string;
    bedrooms?:    number | null;
    bathrooms?:   number | null;
    size?:        number | null;
    suburb:       { name: string; city: { name: string } } | null;
    media:        { url: string; type: string; order: number }[];
    agent?:       { firstName: string; lastName: string; verified: boolean } | null;
  };
}

export function useSavedProperties() {
  const isLoggedIn = useAuthStore((s) => s.isLoggedIn);
  const [saved,   setSaved]   = useState<SavedProperty[]>([]);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!isLoggedIn) { setLoading(false); return; }
    setLoading(true);
    setError(null);
    try {
      const { data } = await apiClient<unknown>(
        API.favourites.list(), { method: "GET", auth: true }
      );
      const d = data as Record<string, unknown>;
      if (d?.success === true) {
        setSaved((d.data as SavedProperty[]) ?? []);
      } else {
        setError((d?.message as string) ?? "Could not load saved properties.");
      }
    } catch {
      setError("Could not load saved properties.");
    } finally {
      setLoading(false);
    }
  }, [isLoggedIn]);

  useEffect(() => { load(); }, [load]);

  const remove = useCallback(async (propertyId: string) => {
    // Optimistically remove from the UI immediately.
    // Backend uses DELETE to remove a favourite; POST is for adding.
    setSaved((prev) =>
      prev.filter((s) => (s.propertyId ?? s.property.id) !== propertyId)
    );

    await apiClient(API.favourites.toggle(propertyId), {
      method: "DELETE",
      auth: true,
    }).catch(() => load());
  }, [load]);

  return { saved, loading, error, remove, refetch: load };
}
