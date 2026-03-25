"use client";

import { useCallback, useEffect, useState } from "react";
import * as ownerService from "@/modules/owners/services/owner.service";

export function useOwnerDashboard() {
  const [profile, setProfile] = useState<ownerService.OwnerProfile | null>(null);
  const [properties, setProperties] = useState<ownerService.OwnerProperty[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [profileRes, propsRes] = await Promise.all([
        ownerService.getMyOwnerProfile(),
        ownerService.getMyOwnerProperties(1, 20),
      ]);

      if (profileRes.data?.success === true) {
        setProfile(profileRes.data.data);
      }
      if (propsRes.data?.success === true && Array.isArray(propsRes.data.data)) {
        setProperties(propsRes.data.data as ownerService.OwnerProperty[]);
      }
    } catch {
      setError("Could not load owner dashboard.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  return { profile, properties, loading, error, refetch: load };
}

