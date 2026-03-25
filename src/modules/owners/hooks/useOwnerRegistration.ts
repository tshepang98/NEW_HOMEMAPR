"use client";

import { useState } from "react";
import * as ownerService from "@/modules/owners/services/owner.service";

export function useOwnerRegistration() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  async function registerOwner() {
    setLoading(true);
    setError(null);
    setSuccess(null);
    try {
      const { data } = await ownerService.registerOwner();
      if (data?.success === true) {
        setSuccess(data?.message ?? "Owner profile created successfully.");
        return true;
      }
      setError(data?.message ?? "Could not register owner profile.");
      return false;
    } catch {
      setError("Could not register owner profile.");
      return false;
    } finally {
      setLoading(false);
    }
  }

  return { loading, error, success, registerOwner };
}

