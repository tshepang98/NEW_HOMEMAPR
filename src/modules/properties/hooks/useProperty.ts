import { useState, useEffect } from "react";
import * as propertyService from "../services/property.service";
import type { Property } from "../types/property.types";

export function useProperty(id: string) {
  const [property, setProperty] = useState<Property | null>(null);
  const [loading,  setLoading]  = useState(true);
  const [error,    setError]    = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    let cancelled = false;

    async function fetch() {
      setLoading(true);
      setError(null);
      try {
        const { data } = await propertyService.getPropertyById(id);
        if (cancelled) return;
        if (data.success) {
          setProperty(data.data);
        } else {
          setError("message" in data ? data.message : "Property not found.");
        }
      } catch {
        if (!cancelled) setError("Could not load property.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    fetch();
    return () => { cancelled = true; };
  }, [id]);

  return { property, loading, error };
}