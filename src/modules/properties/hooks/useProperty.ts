import { useState, useEffect } from "react";
import { getPropertyById }     from "../services/property.service";
import { normalizeProperty }   from "../utils/normalizePropertyMedia";
import type { PropertySummary, SingleProperty, ApiError } from "../types/property.types";

export function useProperty(id: string) {
  const [property, setProperty] = useState<PropertySummary | null>(null);
  const [loading,  setLoading]  = useState(true);
  const [error,    setError]    = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    let cancelled = false;

    async function load() {
      setLoading(true);
      setError(null);
      try {
        const { data } = await getPropertyById(id);
        if (cancelled) return;
        const d = data as SingleProperty | ApiError;
        if (d.success === true) {
          setProperty(normalizeProperty((d as SingleProperty).data));
        } else {
          setError((d as ApiError).message ?? "Property not found.");
        }
      } catch {
        if (!cancelled) setError("Could not load property.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    return () => { cancelled = true; };
  }, [id]);

  return { property, loading, error };
}