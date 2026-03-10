import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import * as authService from "../services/auth.service";
import { useAuthStore } from "@/shared/store/auth.store";
import { useUiStore }   from "@/shared/store/ui.store";
import type { RegisterRequest, LoginRequest } from "../types/auth.types";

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

  const register = useCallback(async (body: RegisterRequest, redirectTo = "/") => {
    setLoading(true);
    setError(null);
    try {
      const { data } = await authService.register(body);

      if (data.success) {
        setAuth(
          {
            id:      data.data.user.id,
            email:   data.data.user.email,
            role:    data.data.user.role,
            agentId: data.data.user.agentId,
          },
          data.data.accessToken,
          data.data.refreshToken
        );
        addToast("Account created! Welcome to HomeMapr.", "success");
        router.push(redirectTo);
      } else {
        const msg =
          "errors" in data && Array.isArray(data.errors) && data.errors.length
            ? data.errors.map((e: { message: string }) => e.message).join(". ")
            : "message" in data && typeof data.message === "string"
            ? data.message
            : "Registration failed. Please try a different email.";
        setError(msg);
      }
    } catch {
      setError("Something went wrong. Please check your connection and try again.");
    } finally {
      setLoading(false);
    }
  }, [setAuth, addToast, router]);

  const login = useCallback(async (body: LoginRequest, redirectTo = "/") => {
    setLoading(true);
    setError(null);
    try {
      const { data } = await authService.login(body);

      if (data.success) {
        setAuth(
          {
            id:      data.data.user.id,
            email:   data.data.user.email,
            role:    data.data.user.role,
            agentId: data.data.user.agentId,
          },
          data.data.accessToken,
          data.data.refreshToken
        );
        addToast("Welcome back!", "success");
        router.push(redirectTo);
      } else {
        const msg =
          "message" in data && typeof data.message === "string"
            ? data.message
            : "Invalid email or password.";
        setError(msg);
      }
    } catch {
      setError("Something went wrong. Please check your connection and try again.");
    } finally {
      setLoading(false);
    }
  }, [setAuth, addToast, router]);

  const logout = useCallback(async () => {
    setLoading(true);
    try {
      await authService.logout();
    } catch {
      // Always clear local state even if the backend call fails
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
      if (data.success) {
        setAuth(
          {
            id:      data.data.id,
            email:   data.data.email,
            role:    data.data.role,
            agentId: data.data.agent?.id,
          },
          accessToken,
          refreshToken ?? ""
        );
      } else {
        clearAuth();
      }
    } catch {
      clearAuth();
    }
  }, [isLoggedIn, accessToken, refreshToken, setAuth, clearAuth]);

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