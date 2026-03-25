"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/shared/store/auth.store";
import * as leadService from "@/modules/leads/services/lead.service";

export interface MyEnquiry {
  id: string;
  name: string;
  email: string;
  message: string;
  status: "NEW" | "CONTACTED" | "QUALIFIED" | "CLOSED";
  createdAt: string;
  property?: { id: string; title: string; address?: string };
}

export function useMyEnquiries() {
  const router = useRouter();
  const isLoggedIn = useAuthStore((s) => s.isLoggedIn);
  const role = useAuthStore((s) => s.user?.role);

  const [enquiries, setEnquiries] = useState<MyEnquiry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchEnquiries = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const { data } = await leadService.getMyEnquiries(1, 50);
      if (data?.success === true) {
        setEnquiries(Array.isArray(data.data) ? (data.data as MyEnquiry[]) : []);
      } else {
        setError("Could not load your enquiries.");
      }
    } catch {
      setError("Could not load your enquiries.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // Only end users (buyers) should access "My enquiries".
    // Agents/admin manage enquiries from their dashboards.
    if (!isLoggedIn) {
      setLoading(false);
      return;
    }

    if (role !== "USER") {
      router.replace(role === "ADMIN" ? "/admin" : "/dashboard");
      return;
    }

    void fetchEnquiries();
  }, [isLoggedIn, role, fetchEnquiries, router]);

  return {
    enquiries,
    loading,
    error,
  };
}

