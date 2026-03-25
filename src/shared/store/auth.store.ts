// src/shared/store/auth.store.ts
import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

export type UserRole = "ADMIN" | "AGENT" | "AGENCY" | "OWNER" | "ADVERTISER" | "USER";

export interface AuthUser {
  id:          string;
  email:       string;
  role:        UserRole;
  firstName?:  string;
  lastName?:   string;
  phone?:      string;
  isVerified?: boolean;
  createdAt?:  string;
}

export interface AuthState {
  user:         AuthUser | null;
  agentId:      string | null;
  isLoggedIn:   boolean;
  accessToken:  string | null;
  refreshToken: string | null;
  _hydrated:    boolean;
  setAuth:     (tokens: { accessToken: string; refreshToken: string }, user: AuthUser) => void;
  setAgentId:  (id: string) => void;
  setUser:     (user: AuthUser) => void;
  logout:      () => void;
  clearAuth:   () => void;   // alias for logout — keeps old components working
  setHydrated: (v: boolean) => void;
}

function syncCookie(accessToken: string | null, user: AuthUser | null) {
  if (typeof document === "undefined") return;
  if (!accessToken) {
    document.cookie = "hm-auth=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT";
    return;
  }
  const val = JSON.stringify({ state: { accessToken, user, isLoggedIn: true } });
  document.cookie = `hm-auth=${encodeURIComponent(val)}; path=/; SameSite=Lax`;
}

const RESET = {
  user: null, agentId: null, isLoggedIn: false,
  accessToken: null, refreshToken: null,
};

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      ...RESET,
      _hydrated: false,

      setAuth: (tokens, user) => {
        set({ user, isLoggedIn: true, ...tokens });
        syncCookie(tokens.accessToken, user);
      },

      setAgentId: (id) => set({ agentId: id }),
      setUser:    (user) => set({ user }),

      logout: () => {
        set(RESET);
        syncCookie(null, null);
      },

      clearAuth: () => {
        set(RESET);
        syncCookie(null, null);
      },

      setHydrated: (v) => set({ _hydrated: v }),
    }),
    {
      name:    "hm-auth",
      storage: createJSONStorage(() => localStorage),
      onRehydrateStorage: () => (state) => {
        state?.setHydrated(true);
        if (state?.isLoggedIn && state.accessToken) {
          syncCookie(state.accessToken, state.user ?? null);
        }
      },
    }
  )
);

// ─── Pure role helpers ────────────────────────────────────────────────────
export function isAdmin(role?: string | null)       { return role === "ADMIN"; }
export function isAgent(role?: string | null)       { return role === "AGENT" || role === "AGENCY" || role === "ADMIN"; }
export function isOwner(role?: string | null)       { return role === "OWNER"; }
export function isAdvertiser(role?: string | null)  { return role === "ADVERTISER"; }
export function isUser(role?: string | null)        { return role === "USER"; }
export function canList(role?: string | null)       { return isAgent(role) || isOwner(role); }
export function canAccessDashboard(role?: string | null) { return isAgent(role) || isAdmin(role); }