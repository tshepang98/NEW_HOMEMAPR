import { useEffect, useState } from "react";
import { getAdminStats } from "../services/admin.service";
import type { AdminDashboardStats } from "../types/admin.types";

export function useAdminDashboard() {
  const [stats,   setStats]   = useState<AdminDashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const { data } = await getAdminStats();
        const d = data as unknown as Record<string, unknown>;
        if (!cancelled && d?.success === true) setStats(d.data as AdminDashboardStats);
      } catch {
        if (!cancelled) setError("Failed to load dashboard stats");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, []);

  return { stats, loading, error };
}