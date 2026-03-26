// src/modules/favourites/hooks/useFavourites.ts
// Rule: data fetching + business logic only. No JSX.

import { useState, useEffect, useCallback } from "react";
import { useAuthStore } from "@/shared/store/auth.store";
import { apiClient }    from "@/shared/services/api.client";
import { API }          from "@/config/api.config";

export function useFavourites() {
  const isLoggedIn   = useAuthStore((s) => s.isLoggedIn);
  const [favourited, setFavourited] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (!isLoggedIn) return;
    apiClient<unknown>(API.favourites.list(), { method: "GET", auth: true })
      .then(({ data }) => {
        const d = data as Record<string, unknown>;
        if (d?.success === true && Array.isArray(d.data)) {
          const ids = (d.data as { propertyId: string }[]).map((f) => f.propertyId);
          setFavourited(new Set(ids));
        }
      })
      .catch(() => {});
  }, [isLoggedIn]);

  const toggle = useCallback(async (propertyId: string) => {
    if (!isLoggedIn) return;

    const currentlyFav = favourited.has(propertyId);

    // Optimistic update
    setFavourited((prev) => {
      const next = new Set(prev);
      if (next.has(propertyId)) next.delete(propertyId);
      else next.add(propertyId);
      return next;
    });

    // Persist: backend uses POST to add, DELETE to remove
    await apiClient(API.favourites.toggle(propertyId), {
      method: currentlyFav ? "DELETE" : "POST",
      auth: true,
    }).catch(() => {
      // Revert on failure
      setFavourited((prev) => {
        const next = new Set(prev);
        if (next.has(propertyId)) next.delete(propertyId);
        else next.add(propertyId);
        return next;
      });
    });
  }, [isLoggedIn, favourited]);

  return {
    favourited,
    isFavourited: (id: string) => favourited.has(id),
    toggle,
  };
}