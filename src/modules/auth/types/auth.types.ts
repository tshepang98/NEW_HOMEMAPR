// src/modules/auth/types/auth.types.ts

export type UserRole = "USER" | "AGENT" | "AGENCY" | "OWNER" | "ADVERTISER" | "ADMIN";

export interface RegisterRequest {
  email:            string;
  password:         string;
  confirmPassword?: string;
  firstName?:       string;
  lastName?:        string;
  phone?:           string;
}

export interface LoginRequest {
  email:    string;
  password: string;
}

export interface AuthTokens {
  accessToken:  string;
  refreshToken: string;
}

export interface AuthUser {
  id:      string;
  email:   string;
  role:    UserRole;
  agentId: string | undefined;
}

export interface RegisterResponse {
  success: true;
  data: {
    user:         AuthUser;
    accessToken:  string;
    refreshToken: string;
  };
}

export interface LoginResponse {
  success: true;
  data: {
    user:         AuthUser;
    accessToken:  string;
    refreshToken: string;
  };
}

export interface MeResponse {
  success: true;
  data: {
    id:         string;
    email:      string;
    firstName:  string;
    lastName:   string;
    phone:      string;
    role:       UserRole;
    isVerified: boolean;
    createdAt:  string;
  };
}

export interface RefreshResponse {
  success: true;
  data: {
    accessToken: string;
  };
}

export interface ApiErrorResponse {
  success: false;
  message: string;
  errors?: Array<{ field: string; message: string }>;
}