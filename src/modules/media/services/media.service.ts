// src/modules/media/services/media.service.ts
// Mirrors: backend modules/media/media.controller.ts (section 14)
// Three-step flow: presign → upload to S3 directly → save record to DB

import { apiPost, apiDelete } from "@/shared/services/api.client";
import { ENDPOINTS } from "@/config/api.config";
import type { ApiResult } from "@/shared/types/api.types";

export interface PresignRequest {
  propertyId: string;
  fileName:   string;
  fileType:   string;   // MIME type — e.g. "image/jpeg"
}

export interface PresignResponse {
  uploadUrl: string;  // S3 presigned PUT URL — upload directly to this
  fileUrl:   string;  // permanent public URL — save this in DB
  fileKey:   string;  // S3 key — used for deletion
}

export interface SaveMediaRequest {
  propertyId: string;
  fileUrl:    string;
  fileKey:    string;
  fileType:   string;
  isPrimary:  boolean;
}

export interface MediaRecord {
  id:        string;
  fileUrl:   string;
  fileKey:   string;
  fileType:  string;
  isPrimary: boolean;
  createdAt: string;
}

/**
 * Step 1 — POST /api/v1/media/presign
 * Gets a presigned S3 URL. The file never passes through the Express server.
 */
export async function presignUpload(
  body: PresignRequest
): Promise<{ status: number; data: ApiResult<PresignResponse> }> {
  return apiPost<PresignResponse>(ENDPOINTS.media.presign, body);
}

/**
 * Step 2 — PUT to S3 presigned URL directly.
 * No Authorization header — S3 uses the signed URL credentials.
 * Allowed types: image/jpeg, image/png, image/webp, video/mp4 (backend enforced)
 */
export async function uploadToS3(uploadUrl: string, file: File): Promise<void> {
  const res = await fetch(uploadUrl, {
    method:  "PUT",
    headers: { "Content-Type": file.type },
    body:    file,
  });
  if (!res.ok) {
    throw new Error(`S3 upload failed: ${res.status}`);
  }
}

/**
 * Step 3 — POST /api/v1/media/save
 * Saves the media record to the database after S3 upload succeeds.
 */
export async function saveMediaRecord(
  body: SaveMediaRequest
): Promise<{ status: number; data: ApiResult<MediaRecord> }> {
  return apiPost<MediaRecord>(ENDPOINTS.media.save, body);
}

/**
 * DELETE /api/v1/media/:id
 * Deletes both the database record and the S3 file.
 */
export async function deleteMedia(
  id: string
): Promise<{ status: number; data: ApiResult<{ message: string }> }> {
  return apiDelete<{ message: string }>(ENDPOINTS.media.delete(id));
}

/**
 * Full upload helper — runs all three steps in sequence.
 * Returns the saved MediaRecord on success.
 */
export async function uploadPropertyPhoto(
  file:       File,
  propertyId: string,
  isPrimary:  boolean
): Promise<MediaRecord> {
  // Step 1 — get presigned URL
  const { status: s1, data: d1 } = await presignUpload({
    propertyId,
    fileName: file.name,
    fileType: file.type,
  });
  if (!d1.success) throw new Error("message" in d1 ? d1.message : "Failed to get upload URL");

  // Step 2 — upload to S3
  await uploadToS3(d1.data.uploadUrl, file);

  // Step 3 — save record
  const { data: d3 } = await saveMediaRecord({
    propertyId,
    fileUrl:  d1.data.fileUrl,
    fileKey:  d1.data.fileKey,
    fileType: file.type,
    isPrimary,
  });
  if (!d3.success) throw new Error("message" in d3 ? d3.message : "Failed to save media record");

  return d3.data;
}