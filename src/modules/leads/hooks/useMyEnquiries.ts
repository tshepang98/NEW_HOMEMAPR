// src/modules/leads/hooks/useMyEnquiries.ts
// Rule: data fetching + business logic only. No JSX.
// Endpoint: GET /leads/my — works for ANY logged-in user (USER, AGENT, OWNER)

import { useState, useEffect, useCallback } from "react";
import { apiClient } from "@/shared/services/api.client";
import { API }       from "@/config/api.config";

export type LeadStatus = "NEW" | "CONTACTED" | "QUALIFIED" | "CLOSED";

export interface MyEnquiry {
  id:         string;
  propertyId: string;
  name:       string;
  email:      string;
  phone?:     string;
  message:    string;
  status:     LeadStatus;
  source?:    string;
  createdAt:  string;
  property?: {
    id:       string;
    title:    string;
    address?: string | null;
    price?:   string;
    type?:    string;
    suburb?:  { name: string; city: { name: string } } | null;
    media?:   { url: string }[];
    agent?:   { firstName: string; lastName: string; phone?: string } | null;
  };
}

interface Meta {
  total: number; page: number; limit: number;
  totalPages: number; hasNext: boolean; hasPrev: boolean;
}

export function useMyEnquiries(opts: { page?: number; limit?: number; status?: LeadStatus | "" } = {}) {
  const { page = 1, limit = 20, status = "" } = opts;

  const [enquiries, setEnquiries] = useState<MyEnquiry[]>([]);
  const [meta,      setMeta]      = useState<Meta | null>(null);
  const [loading,   setLoading]   = useState(true);
  const [error,     setError]     = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({ page: String(page), limit: String(limit) });
      if (status) params.set("status", status);

      const { data } = await apiClient<unknown>(
        `${API.leads.my()}?${params.toString()}`,
        { method: "GET", auth: true }
      );
      const d = data as Record<string, unknown>;
      if (d?.success === true) {
        setEnquiries((d.data as MyEnquiry[]) ?? []);
        setMeta((d.meta as Meta) ?? null);
      } else {
        setError((d?.message as string) ?? "Could not load enquiries.");
      }
    } catch {
      setError("Could not load enquiries.");
    } finally {
      setLoading(false);
    }
  }, [page, limit, status]);

  useEffect(() => { load(); }, [load]);

  return {
    enquiries,
    meta,
    loading,
    error,
    total:      meta?.total      ?? 0,
    totalPages: meta?.totalPages ?? 1,
    refetch:    load,
  };
}