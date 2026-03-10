// src/shared/services/api.client.ts

type Method = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

interface RequestConfig {
  method?:  Method;
  body?:    string;
  auth?:    boolean;
}

function getAccessToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("accessToken");
}

function getRefreshToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("refreshToken");
}

let isRefreshing  = false;
let refreshQueue: Array<(token: string | null) => void> = [];

async function refreshAccessToken(): Promise<string | null> {
  const refreshToken = getRefreshToken();
  if (!refreshToken) return null;

  try {
    const apiBase = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";
    const res = await fetch(`${apiBase}/api/v1/auth/refresh`, {
      method:  "POST",
      headers: { "Content-Type": "application/json" },
      body:    JSON.stringify({ refreshToken }),
    });
    if (!res.ok) {
      localStorage.removeItem("accessToken");
      localStorage.removeItem("refreshToken");
      return null;
    }
    const json = await res.json();
    const newAccess:  string = json?.data?.accessToken;
    const newRefresh: string = json?.data?.refreshToken ?? refreshToken;
    if (newAccess) {
      localStorage.setItem("accessToken",  newAccess);
      localStorage.setItem("refreshToken", newRefresh);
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

    // Transparent token refresh on 401
    if (res.status === 401 && !retry && config.auth !== false) {
      if (!isRefreshing) {
        isRefreshing = true;
        const newToken = await refreshAccessToken();
        isRefreshing  = false;
        refreshQueue.forEach((cb) => cb(newToken));
        refreshQueue = [];

        if (newToken) return makeRequest(true);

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