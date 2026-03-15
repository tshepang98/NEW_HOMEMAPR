// src/shared/types/api.types.ts

export interface ApiResult<T> {
  success: boolean;
  data:    T;
  message?: string;
}

export interface PaginatedMeta {
  total:      number;
  page:       number;
  limit:      number;
  totalPages: number;
  hasNext?:   boolean;
  hasPrev?:   boolean;
}

export interface PaginatedResult<T> {
  success: boolean;
  data:    T[];
  meta:    PaginatedMeta;
}

export interface PaginatedResponse<T> {
  success: boolean;
  data:    T[];
  meta:    PaginatedMeta;
}