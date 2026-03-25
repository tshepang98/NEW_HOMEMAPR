// src/shared/store/auth.store.ts

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

export type UserRole = "USER" | "AGENT" | "AGENCY" | "OWNER" | "ADVERTISER" | "ADMIN";

export interface AuthUser {
  id:         string;
  email:      string;
  firstName?: string;
  lastName?:  string;
  role:       UserRole;
  agentId?:   string;
}

interface AuthState {
  user:         AuthUser | null;
  accessToken:  string | null;
  refreshToken: string | null;
  isLoggedIn:   boolean;
  _hydrated:    boolean;

  setAuth:     (user: AuthUser, accessToken: string, refreshToken: string) => void;
  setTokens:   (accessToken: string, refreshToken: string) => void;
  setAgentId:  (agentId: string) => void;
  clearAuth:   () => void;
  setHydrated: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user:         null,
      accessToken:  null,
      refreshToken: null,
      isLoggedIn:   false,
      _hydrated:    false,

      setHydrated: () => set({ _hydrated: true }),

      setAuth: (user, accessToken, refreshToken) => {
        if (typeof document !== "undefined") {
          document.cookie = `hm-access-token=${accessToken}; path=/; max-age=${60 * 60 * 24 * 7}; SameSite=Lax`;
        }
        set({ user, accessToken, refreshToken, isLoggedIn: true });
      },

      setTokens: (accessToken, refreshToken) => {
        if (typeof document !== "undefined") {
          document.cookie = `hm-access-token=${accessToken}; path=/; max-age=${60 * 60 * 24 * 7}; SameSite=Lax`;
        }
        set((s) => ({ ...s, accessToken, refreshToken }));
      },

      // Patches agentId onto the stored user after fetching GET /agents/me
      setAgentId: (agentId: string) =>
        set((s) => ({
          user: s.user ? { ...s.user, agentId } : s.user,
        })),

      clearAuth: () => {
        if (typeof document !== "undefined") {
          document.cookie = "hm-access-token=; path=/; max-age=0";
        }
        set({ user: null, accessToken: null, refreshToken: null, isLoggedIn: false });
      },
    }),
    {
      name:    "hm-auth",
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({
        user:         s.user,
        accessToken:  s.accessToken,
        refreshToken: s.refreshToken,
        isLoggedIn:   s.isLoggedIn,
      }),
      onRehydrateStorage: () => (state) => {
        state?.setHydrated();
      },
    }
  )
);
// ─── Role helpers ─────────────────────────────────────────────────────────
export function isAdmin(role?: string | null): boolean {
  return role === "ADMIN";
}
export function isAgent(role?: string | null): boolean {
  return role === "AGENT" || role === "ADMIN";
}
export function isOwner(role?: string | null): boolean {
  return role === "OWNER";
}
export function canList(role?: string | null): boolean {
  return role === "AGENT" || role === "OWNER" || role === "ADMIN";
}
