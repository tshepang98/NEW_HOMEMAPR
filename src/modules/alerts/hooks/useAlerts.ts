// src/modules/alerts/hooks/useAlerts.ts
// Rule: data fetching + business logic only. No JSX.

import { useState, useEffect, useCallback } from "react";
import { apiClient } from "@/shared/services/api.client";
import { API }       from "@/config/api.config";

export interface PropertyAlert {
  id:           string;
  name:         string;
  listingType?: string;
  type?:        string;
  minPrice?:    number;
  maxPrice?:    number;
  minBedrooms?: number;
  suburbId?:    string;
  isActive:     boolean;
  createdAt:    string;
}

export interface CreateAlertInput {
  name:          string;
  listingType?:  string;
  type?:         string;
  minPrice?:     number;
  maxPrice?:     number;
  minBedrooms?:  number;
  suburbId?:     string;
}

export function useAlerts() {
  const [alerts,     setAlerts]     = useState<PropertyAlert[]>([]);
  const [loading,    setLoading]    = useState(true);
  const [creating,   setCreating]   = useState(false);
  const [error,      setError]      = useState<string | null>(null);
  const [createError, setCreateError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const { data } = await apiClient<unknown>(
        API.alerts.list(), { method: "GET", auth: true }
      );
      const d = data as Record<string, unknown>;
      if (d?.success === true) {
        setAlerts((d.data as PropertyAlert[]) ?? []);
      } else {
        setError((d?.message as string) ?? "Could not load alerts.");
      }
    } catch {
      setError("Could not load alerts.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const create = useCallback(async (input: CreateAlertInput): Promise<boolean> => {
    setCreating(true);
    setCreateError(null);
    try {
      const { data } = await apiClient<unknown>(
        API.alerts.create(),
        { method: "POST", body: JSON.stringify(input), auth: true }
      );
      const d = data as Record<string, unknown>;
      if (d?.success === true) {
        setAlerts((prev) => [d.data as PropertyAlert, ...prev]);
        return true;
      }
      setCreateError((d?.message as string) ?? "Failed to create alert.");
      return false;
    } catch {
      setCreateError("Something went wrong.");
      return false;
    } finally {
      setCreating(false);
    }
  }, []);

  const remove = useCallback(async (id: string) => {
    setAlerts((prev) => prev.filter((a) => a.id !== id));
    await apiClient(
      API.alerts.delete(id),
      { method: "DELETE", auth: true }
    ).catch(() => load());
  }, [load]);

  const toggle = useCallback(async (id: string) => {
    setAlerts((prev) =>
      prev.map((a) => a.id === id ? { ...a, isActive: !a.isActive } : a)
    );
    await apiClient(
      API.alerts.toggle(id),
      { method: "PATCH", auth: true }
    ).catch(() => load());
  }, [load]);

  return { alerts, loading, error, create, creating, createError, remove, toggle };
}