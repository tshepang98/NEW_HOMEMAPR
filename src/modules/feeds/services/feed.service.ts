// src/modules/feeds/services/feed.service.ts
// Rule: ONLY API calls. No state, no business logic.

import { API }       from "@/config/api.config";
import { apiClient } from "@/shared/services/api.client";

export interface Feed {
  id:           string;
  type:         "CSV" | "XML" | "API";
  endpointUrl?: string;
  apiKey?:      string;
  isActive:     boolean;
  lastSynced?:  string | null;
}

export async function getMyFeeds() {
  return apiClient<{ success: boolean; data: Feed[] }>(
    API.feeds.list(), { method: "GET", auth: true }
  );
}

export async function createFeed(body: {
  type:          "CSV" | "XML" | "API";
  endpointUrl?:  string;
  apiKey?:       string;
}) {
  return apiClient<{ success: boolean; message?: string; data?: Feed }>(
    API.feeds.create(),
    { method: "POST", body: JSON.stringify(body), auth: true }
  );
}

export async function updateFeed(id: string, body: Partial<{
  endpointUrl: string;
  apiKey:      string;
  isActive:    boolean;
}>) {
  return apiClient<{ success: boolean; message?: string; data?: Feed }>(
    API.feeds.update(id),
    { method: "PATCH", body: JSON.stringify(body), auth: true }
  );
}

export async function deleteFeed(id: string) {
  return apiClient<{ success: boolean; message?: string }>(
    API.feeds.delete(id), { method: "DELETE", auth: true }
  );
}

export async function syncFeed(id: string) {
  return apiClient<{ success: boolean; message?: string; data?: unknown }>(
    API.feeds.sync(id), { method: "POST", auth: true }
  );
}

export async function uploadFeedCsv(file: File) {
  const form = new FormData();
  form.append("file", file);

  const token = (() => {
    try {
      const raw    = localStorage.getItem("hm-auth");
      const parsed = raw ? JSON.parse(raw) : null;
      return parsed?.state?.accessToken as string | undefined;
    } catch { return undefined; }
  })();

  const res = await fetch(API.feeds.csv(), {
    method:  "POST",
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    body:    form,
  });

  let data: unknown = {};
  try { data = await res.json(); } catch { data = {}; }
  return { data };
}