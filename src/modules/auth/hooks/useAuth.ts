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
    const { data } = await agentService.getMyAgentProfile();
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
      const role    = (userObj?.role ?? payload.role) as "USER" | "AGENT" | "ADMIN";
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
      const role    = (userObj?.role ?? payload.role) as "USER" | "AGENT" | "ADMIN";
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

      // Route based on role
      const destination =
        role === "ADMIN" ? "/admin" :
        role === "AGENT" ? (redirectTo === "/" ? "/dashboard" : redirectTo) :
        redirectTo === "/dashboard" ? "/" : redirectTo;

      router.push(destination);
    } catch {
      setError("Could not reach the server. Please check your connection.");
    } finally {
      setLoading(false);
    }
  }, [setAuth, addToast, router]);

  const logout = useCallback(async () => {
    setLoading(true);
    try {
      await authService.logout();
    } catch {
      // Always clear local state even if backend call fails
    } finally {
      clearAuth();
      addToast("Signed out successfully.", "info");
      router.push("/login");
      setLoading(false);
    }
  }, [clearAuth, addToast, router]);

  const restoreSession = useCallback(async () => {
    if (!isLoggedIn || !accessToken) return;
    try {
      const { data } = await authService.getMe();
      const d = data as Record<string, unknown>;

      if (d?.success === true) {
        const userObj = d.data as Record<string, unknown>;
        const role    = userObj.role as "USER" | "AGENT" | "ADMIN";
        const agentId = role === "AGENT"
          ? await resolveAgentId(userObj.agentId as string | undefined)
          : userObj.agentId as string | undefined;
        setAuth(
          {
            id:    userObj.id    as string,
            email: userObj.email as string,
            role,
            agentId,
          },
          accessToken,
          refreshToken ?? ""
        );
      }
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