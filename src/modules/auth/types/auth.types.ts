export interface RegisterRequest {
  email:           string;
  password:        string;
  confirmPassword: string;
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
  role:    "USER" | "AGENT" | "ADMIN";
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
    id:    string;
    email: string;
    role:  "USER" | "AGENT" | "ADMIN";
    agent?: { id: string };
  };
}

export interface RefreshResponse {
  success: true;
  data: {
    accessToken:  string;
    refreshToken: string;
  };
}

export interface ApiErrorResponse {
  success: false;
  message: string;
  errors?: Array<{ field: string; message: string }>;
}