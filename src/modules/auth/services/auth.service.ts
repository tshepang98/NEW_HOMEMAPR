import { apiClient } from "@/shared/services/api.client";
import { API } from "@/config/api.config";
import type { RegisterRequest, LoginRequest } from "../types/auth.types";

export async function register(body: RegisterRequest) {
  return apiClient(API.auth.register(), {
    method: "POST",
    body:   JSON.stringify(body),
    auth:   false,
  });
}

export async function login(body: LoginRequest) {
  return apiClient(API.auth.login(), {
    method: "POST",
    body:   JSON.stringify(body),
    auth:   false,
  });
}

export async function logout() {
  return apiClient(API.auth.logout(), {
    method: "POST",
    auth:   true,
  });
}

export async function getMe() {
  return apiClient(API.users.me(), {
    method: "GET",
    auth:   true,
  });
}

export async function refresh(refreshToken: string) {
  return apiClient(API.auth.refresh(), {
    method: "POST",
    body:   JSON.stringify({ refreshToken }),
    auth:   false,
  });
}