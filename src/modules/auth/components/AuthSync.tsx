"use client";

import { useEffect, useRef } from "react";
import { useAuthStore } from "@/shared/store/auth.store";
import { useAuth } from "@/modules/auth/hooks/useAuth";

/**
 * Ensures the stored `user.role` / `agentId` stays in sync with the backend
 * after an admin changes verification/roles.
 *
 * This specifically helps cases like:
 * - admin verifies an agent
 * - agent refreshes the browser
 * - navbar + role guards should immediately reflect the new role
 */
export default function AuthSync() {
  const hydrated = useAuthStore((s) => s._hydrated);
  const isLoggedIn = useAuthStore((s) => s.isLoggedIn);
  const accessToken = useAuthStore((s) => s.accessToken);

  const { restoreSession } = useAuth();

  // Run at most once per mount to avoid duplicate `/users/me` calls.
  const ranRef = useRef(false);

  useEffect(() => {
    if (ranRef.current) return;
    if (!hydrated) return;
    if (!isLoggedIn) return;
    if (!accessToken) return;

    ranRef.current = true;
    void restoreSession().catch(() => {
      // Keep existing local session if the refresh fails.
    });
  }, [hydrated, isLoggedIn, accessToken, restoreSession]);

  return null;
}

