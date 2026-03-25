// src/modules/auth/hooks/useAuth.ts

import { useState, useCallback }  from "react";
import { useRouter }              from "next/navigation";
import * as authService           from "../services/auth.service";
import * as agentService          from "@/modules/agents/services/agent.service";
import { useAuthStore }           from "@/shared/store/auth.store";
import { useUiStore }             from "@/shared/store/ui.store";
import type { RegisterRequest, LoginRequest } from "../types/auth.types";

function decodeJwt(token: string): Record<string, unknown> {
  try {
    const base64 = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    const json   = decodeURIComponent(
      atob(base64).split("").map((c) => "%" + c.charCodeAt(0).toString(16).padStart(2, "0")).join("")
    );
    return JSON.parse(json);
  } catch {
    return {};
  }
}

async function resolveAgentId(jwtAgentId: string | undefined): Promise<string | undefined> {
  if (jwtAgentId) return jwtAgentId;
  try {
    const { data } = await agentService.getAgentMe();
    const d = data as Record<string, unknown>;
    if (d?.success === true) {
      const agent = d.data as Record<string, unknown>;
      return agent.id as string | undefined;
    }
  } catch {
    // No agent profile — fine
  }
  return undefined;
}

export function useAuth() {
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState<string | null>(null);

  const setAuth      = useAuthStore((s) => s.setAuth);
  const clearAuth    = useAuthStore((s) => s.clearAuth);
  const user         = useAuthStore((s) => s.user);
  const isLoggedIn   = useAuthStore((s) => s.isLoggedIn);
  const accessToken  = useAuthStore((s) => s.accessToken);
  const refreshToken = useAuthStore((s) => s.refreshToken);
  const addToast     = useUiStore((s) => s.addToast);
  const router       = useRouter();

  const register = useCallback(async (body: RegisterRequest, redirectTo = "/dashboard") => {
    setLoading(true);
    setError(null);
    try {
      const { data } = await authService.register(body);
      const d = data as Record<string, unknown>;

      if (d?.success !== true) {
        const err = d?.error as Record<string, unknown> | undefined;
        setError(
          (err?.message as string | undefined)
          ?? (d?.message as string | undefined)
          ?? "Registration failed."
        );
        return;
      }

      const inner      = d.data as Record<string, unknown>;
      const accessTok  = inner.accessToken  as string | undefined;
      const refreshTok = inner.refreshToken as string | undefined;

      if (!accessTok || !refreshTok) {
        addToast("Account created! Please sign in.", "success");
        router.push(`/login?email=${encodeURIComponent(body.email)}`);
        return;
      }

      const payload = decodeJwt(accessTok);
      const userObj = inner.user as Record<string, unknown> | undefined;
      const role    = (userObj?.role ?? payload.role) as "USER" | "AGENT" | "AGENCY" | "OWNER" | "ADVERTISER" | "ADMIN";
      const agentId = role === "AGENT"
        ? await resolveAgentId((userObj?.agentId ?? payload.agentId) as string | undefined)
        : (userObj?.agentId ?? payload.agentId) as string | undefined;

      setAuth(
        {
          id:      (userObj?.id    ?? payload.sub)   as string,
          email:   (userObj?.email ?? payload.email) as string,
          role,
          agentId,
        },
        accessTok,
        refreshTok
      );

      addToast("Account created! Welcome to HomeMapr.", "success");

      const destination =
        role === "ADMIN" ? "/admin" :
        role === "ADVERTISER" ? "/advertise" :
        role === "AGENCY" ? "/dashboard" :
        role === "OWNER" ? "/sell/dashboard" :
        role === "AGENT" ? redirectTo :
        redirectTo === "/dashboard" ? "/" : redirectTo;

      router.push(destination);
    } catch {
      setError("Could not reach the server. Please check your connection.");
    } finally {
      setLoading(false);
    }
  }, [setAuth, addToast, router]);

  const login = useCallback(async (body: LoginRequest, redirectTo = "/dashboard") => {
    setLoading(true);
    setError(null);
    try {
      const { data } = await authService.login(body);
      const d = data as Record<string, unknown>;

      if (d?.success !== true) {
        const err = d?.error as Record<string, unknown> | undefined;
        setError(
          (err?.message as string | undefined)
          ?? (d?.message as string | undefined)
          ?? "Invalid email or password."
        );
        return;
      }

      const inner      = d.data as Record<string, unknown>;
      const accessTok  = inner.accessToken  as string | undefined;
      const refreshTok = inner.refreshToken as string | undefined;

      if (!accessTok || !refreshTok) {
        setError("Login failed — no tokens returned.");
        return;
      }

      const payload = decodeJwt(accessTok);
      const userObj = inner.user as Record<string, unknown> | undefined;
      const role    = (userObj?.role ?? payload.role) as "USER" | "AGENT" | "AGENCY" | "OWNER" | "ADVERTISER" | "ADMIN";
      const agentId = role === "AGENT"
        ? await resolveAgentId((userObj?.agentId ?? payload.agentId) as string | undefined)
        : (userObj?.agentId ?? payload.agentId) as string | undefined;

      setAuth(
        {
          id:      (userObj?.id    ?? payload.sub)   as string,
          email:   (userObj?.email ?? payload.email) as string,
          role,
          agentId,
        },
        accessTok,
        refreshTok
      );

      addToast("Welcome back!", "success");

      const destination =
        role === "ADMIN" ? "/admin" :
        role === "ADVERTISER" ? "/advertise" :
        role === "AGENCY" ? "/dashboard" :
        role === "OWNER" ? "/sell/dashboard" :
        // Agents should land on the public home page after login
        role === "AGENT" ? "/" :
        redirectTo === "/dashboard" ? "/" : redirectTo;

      router.push(destination);
    } catch {
      setError("Could not reach the server. Please check your connection.");
    } finally {
      setLoading(false);
    }
  }, [setAuth, addToast, router]);

  const logout = useCallback(async () => {
    // Never block the UI on the backend logout call.
    // If the API (or DB) is slow/down, awaiting here causes the "long sign out" experience.
    setLoading(true);

    // Start backend logout, but don't await it.
    const logoutPromise = authService.logout().catch(() => undefined);

    clearAuth();
    addToast("Signed out successfully.", "info");
    router.push("/login");
    setLoading(false);

    // Keep TypeScript happy; also ensures unhandled rejections don't happen.
    void logoutPromise;
  }, [clearAuth, addToast, router]);

  const restoreSession = useCallback(async () => {
    if (!isLoggedIn || !accessToken) return;
    try {
      // Important: refresh the access token so JWT `role` / `agentId`
      // reflect any admin changes without waiting for the old token to expire.
      let newAccessToken   = accessToken;
      let newRefreshToken  = refreshToken ?? "";

      if (refreshToken) {
        const { data } = await authService.refresh(refreshToken);
        // Backend refresh response shape:
        // { success: true, message: "...", data: { accessToken, refreshToken } }
        const d = data as unknown as {
          success?: boolean;
          data?: { accessToken?: string; refreshToken?: string };
        };

        const refreshedAccess  = d?.data?.accessToken;
        const refreshedRefresh = d?.data?.refreshToken;

        if (refreshedAccess) {
          newAccessToken  = refreshedAccess;
          newRefreshToken = refreshedRefresh ?? refreshToken;
        }
      }

      const payload = decodeJwt(newAccessToken);
      const role    = payload.role as "USER" | "AGENT" | "AGENCY" | "OWNER" | "ADVERTISER" | "ADMIN";

      // If the JWT can't be decoded (or is missing critical fields), keep the existing session.
      if (!payload?.sub || !payload?.email || !role) return;

      // If JWT doesn't contain agentId (or it's stale), resolve from backend.
      const agentId = role === "AGENT"
        ? await resolveAgentId(payload.agentId as string | undefined)
        : (payload.agentId as string | undefined);

      setAuth(
        {
          id:    payload.sub    as string,
          email: payload.email  as string,
          role,
          agentId: role === "AGENT" ? agentId : payload.agentId as string | undefined,
        },
        newAccessToken,
        newRefreshToken
      );
    } catch {
      console.warn("[restoreSession] failed — keeping existing session");
    }
  }, [isLoggedIn, accessToken, refreshToken, setAuth]);

  return {
    user,
    isLoggedIn,
    loading,
    error,
    register,
    login,
    logout,
    restoreSession,
    clearError: () => setError(null),
  };
}