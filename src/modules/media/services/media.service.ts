// src/modules/media/services/media.service.ts
// 3-step flow: presign → upload to S3 → confirm

import { apiClient } from "@/shared/services/api.client";
import { API } from "@/config/api.config";

export interface PresignRequest {
  propertyId: string;
  fileName:   string;
  fileType:   string;
}

export interface PresignResponse {
  uploadUrl: string;
  key:       string;
}

export interface ConfirmMediaRequest {
  propertyId: string;
  key:        string;
  type:       "IMAGE" | "VIDEO";
  order?:     number;
}

export interface MediaRecord {
  id:        string;
  url:       string;
  type:      string;
  order:     number;
  isPrimary: boolean;
  createdAt: string;
}

export function presignUpload(body: PresignRequest) {
  return apiClient(API.media.presign(), {
    method: "POST",
    body:   JSON.stringify(body),
    auth:   true,
  });
}

export async function uploadToS3(uploadUrl: string, file: File): Promise<void> {
  const res = await fetch(uploadUrl, {
    method:  "PUT",
    headers: { "Content-Type": file.type },
    body:    file,
  });
  if (!res.ok) throw new Error(`S3 upload failed: ${res.status}`);
}

export function confirmMedia(body: ConfirmMediaRequest) {
  return apiClient(API.media.save(), {
    method: "POST",
    body:   JSON.stringify(body),
    auth:   true,
  });
}

export function deleteMedia(id: string) {
  return apiClient(API.media.delete(id), {
    method: "DELETE",
    auth:   true,
  });
}

export async function uploadPropertyPhoto(
  file:       File,
  propertyId: string,
  order:      number = 0
): Promise<MediaRecord> {
  // Step 1 — get presigned URL
  const { data: d1 } = await presignUpload({ propertyId, fileName: file.name, fileType: file.type });
  const r1 = d1 as Record<string, unknown>;
  if (r1?.success !== true) {
    const err = r1?.error as Record<string, unknown> | undefined;
    throw new Error((err?.message as string | undefined) ?? "Failed to get upload URL");
  }
  const presign = r1.data as Record<string, unknown>;

  // Step 2 — upload directly to S3
  await uploadToS3(presign.uploadUrl as string, file);

  // Step 3 — confirm with backend
  const { data: d3 } = await confirmMedia({
    propertyId,
    key:   presign.key as string,
    type:  "IMAGE",
    order,
  });
  const r3 = d3 as Record<string, unknown>;
  if (r3?.success !== true) {
    const err = r3?.error as Record<string, unknown> | undefined;
    throw new Error((err?.message as string | undefined) ?? "Failed to confirm media");
  }

  return r3.data as MediaRecord;
}