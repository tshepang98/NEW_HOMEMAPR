// src/shared/services/api.client.ts

type Method = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

interface RequestConfig {
  method?:  Method;
  body?:    string;
  auth?:    boolean;
}

function getStoredAuth(): { accessToken?: string; refreshToken?: string } {
  if (typeof window === "undefined") return {};
  try {
    const raw = localStorage.getItem("hm-auth");
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed?.state ?? {};
  } catch {
    return {};
  }
}

function getAccessToken(): string | null {
  return getStoredAuth().accessToken ?? null;
}

function getRefreshToken(): string | null {
  return getStoredAuth().refreshToken ?? null;
}

function saveNewTokens(accessToken: string, refreshToken: string) {
  if (typeof window === "undefined") return;
  try {
    const raw    = localStorage.getItem("hm-auth");
    const parsed = raw ? JSON.parse(raw) : { state: {}, version: 0 };
    parsed.state.accessToken  = accessToken;
    parsed.state.refreshToken = refreshToken;
    localStorage.setItem("hm-auth", JSON.stringify(parsed));
  } catch {
    // ignore
  }
}

let isRefreshing  = false;
let refreshQueue: Array<(token: string | null) => void> = [];

async function refreshAccessToken(): Promise<string | null> {
  const refreshToken = getRefreshToken();
  if (!refreshToken) return null;

  try {
    const apiBase = process.env.NEXT_PUBLIC_API_URL ?? "http://lns-alb-572722973.af-south-1.elb.amazonaws.com";
    const res = await fetch(`${apiBase}/api/v1/auth/refresh`, {
      method:  "POST",
      headers: { "Content-Type": "application/json" },
      body:    JSON.stringify({ refreshToken }),
    });
    if (!res.ok) return null;

    const json        = await res.json();
    const newAccess:  string = json?.data?.accessToken;
    const newRefresh: string = json?.data?.refreshToken ?? refreshToken;

    if (newAccess) {
      saveNewTokens(newAccess, newRefresh);
      return newAccess;
    }
    return null;
  } catch {
    return null;
  }
}

export async function apiClient<T = unknown>(
  url: string,
  config: RequestConfig = {}
): Promise<{ data: T }> {

  const makeRequest = async (retry = false): Promise<{ data: T }> => {
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
    };

    if (config.auth !== false) {
      const token = getAccessToken();
      if (token) headers["Authorization"] = `Bearer ${token}`;
    }

    if (retry) {
      const fresh = getAccessToken();
      if (fresh) headers["Authorization"] = `Bearer ${fresh}`;
    }

    const res = await fetch(url, {
      method:  config.method ?? "GET",
      headers,
      ...(config.body ? { body: config.body } : {}),
    });

    if (res.status === 401 && !retry && config.auth !== false) {
      if (!isRefreshing) {
        isRefreshing = true;
        const newToken = await refreshAccessToken();
        isRefreshing   = false;
        refreshQueue.forEach((cb) => cb(newToken));
        refreshQueue = [];

        if (newToken) return makeRequest(true);

        // Refresh failed — redirect to login
        if (typeof window !== "undefined") {
          window.location.href = `/login?next=${encodeURIComponent(window.location.pathname)}`;
        }
        return { data: {} as T };
      } else {
        return new Promise((resolve) => {
          refreshQueue.push(async (token) => {
            if (token) resolve(makeRequest(true));
            else       resolve({ data: {} as T });
          });
        });
      }
    }

    let data: T;
    try {
      data = await res.json() as T;
    } catch {
      data = {} as T;
    }

    return { data };
  };

  return makeRequest();
}

// ─── Convenience wrappers ───────────────────────────────────────────────────

const API_BASE = () =>
  `${process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000"}/api/v1`;

export async function apiGet<T>(
  path: string,
  params?: Record<string, unknown>,
  options?: { public?: boolean }
): Promise<{ status: number; data: T }> {
  const query = params
    ? "?" + new URLSearchParams(
        Object.entries(params)
          .filter(([, v]) => v !== undefined && v !== null && v !== "")
          .map(([k, v]) => [k, String(v)])
      ).toString()
    : "";
  const result = await apiClient<T>(`${API_BASE()}${path}${query}`, {
    method: "GET",
    auth:   options?.public === true ? false : undefined,
  });
  return { status: 200, data: result.data };
}

export async function apiPost<T>(
  path: string,
  body: unknown,
  options?: { public?: boolean }
): Promise<{ status: number; data: T }> {
  const result = await apiClient<T>(`${API_BASE()}${path}`, {
    method: "POST",
    body:   JSON.stringify(body),
    auth:   options?.public === true ? false : undefined,
  });
  return { status: 200, data: result.data };
}

export async function apiPut<T>(
  path: string,
  body: unknown
): Promise<{ status: number; data: T }> {
  const result = await apiClient<T>(`${API_BASE()}${path}`, {
    method: "PUT",
    body:   JSON.stringify(body),
  });
  return { status: 200, data: result.data };
}

export async function apiPatch<T>(
  path: string,
  body: unknown
): Promise<{ status: number; data: T }> {
  const result = await apiClient<T>(`${API_BASE()}${path}`, {
    method: "PATCH",
    body:   JSON.stringify(body),
  });
  return { status: 200, data: result.data };
}

export async function apiDelete<T>(
  path: string
): Promise<{ status: number; data: T }> {
  const result = await apiClient<T>(`${API_BASE()}${path}`, {
    method: "DELETE",
  });
  return { status: 200, data: result.data };
}

export async function apiGetPaginated<T>(
  path: string,
  params?: Record<string, unknown>,
  options?: { public?: boolean }
): Promise<{ status: number; data: T }> {
  return apiGet<T>(path, params, options);
}