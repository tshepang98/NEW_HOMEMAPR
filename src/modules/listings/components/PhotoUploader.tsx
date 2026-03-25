"use client";

import { useState, useRef, useCallback } from "react";
import Image from "next/image";
import { X, Loader2, ImagePlus, CheckCircle2 } from "lucide-react";
import { useUiStore }  from "@/shared/store/ui.store";
import { API }          from "@/config/api.config";
import { apiClient }    from "@/shared/services/api.client";
import type { DraftPhoto } from "../types/listing.types";

interface PhotoUploaderProps {
  propertyId: string;
  photos:     DraftPhoto[];
  onChange:   (photos: DraftPhoto[]) => void;
  maxPhotos?: number;
}

export default function PhotoUploader({
  propertyId,
  photos,
  onChange,
  maxPhotos = 10,
}: PhotoUploaderProps) {
  const [uploading, setUploading] = useState<Set<string>>(new Set());
  const inputRef   = useRef<HTMLInputElement>(null);
  const addToast   = useUiStore((s) => s.addToast);
  // Note: we intentionally do NOT manually attach this token to `fetch` requests.
  // We'll use `apiClient` for presign/save because it auto-refreshes on `401 Token expired`.

  const uploadPhoto = useCallback(
    async (draft: DraftPhoto, order: number, currentPhotos: DraftPhoto[]) => {
      // Step 1 — get presigned URL (auto-refreshes if token is expired)
      const { data: presignResponse } = await apiClient<{
        success: boolean;
        data: { uploadUrl: string; fileUrl: string; fileKey: string };
        message?: string;
      }>(API.media.presign(), {
        method: "POST",
        body: JSON.stringify({
          propertyId,
          fileName: draft.file.name,
          fileType: draft.file.type, // API expects `fileType`
          fileSize: draft.file.size, // backend validates size
        }),
        auth: true,
      });

      const presign = presignResponse as unknown as {
        success?: boolean;
        message?: string;
        data?: { uploadUrl?: string; fileUrl?: string };
      };

      if (presign?.success !== true || !presign.data?.uploadUrl || !presign.data?.fileUrl) {
        throw new Error(presign?.message ?? "Presign failed");
      }

      const uploadUrl = presign.data.uploadUrl;
      const fileUrl = presign.data.fileUrl;

      // Step 2 — PUT directly to S3 (NO Authorization header)
      const s3Res = await fetch(uploadUrl, {
        method:  "PUT",
        headers: { "Content-Type": draft.file.type },
        body:    draft.file,
      });
      if (!s3Res.ok) throw new Error(`S3 upload failed: ${s3Res.status}`);

      // Step 3 — save media record (auto-refreshes if token is expired)
      const { data: saveResponse } = await apiClient<{
        success: boolean;
        message?: string;
        data: { id: string; url: string };
      }>(API.media.save(), {
        method: "POST",
        body: JSON.stringify({
          propertyId,
          url: fileUrl, // use fileUrl from presign response
          type: "IMAGE",
          order, // 0 = cover, 1, 2, ...
        }),
        auth: true,
      });

      const save = saveResponse as unknown as {
        success?: boolean;
        message?: string;
        data?: { id?: string; url?: string };
      };

      if (save?.success !== true || !save.data?.id || !save.data?.url) {
        throw new Error(save?.message ?? "Save failed");
      }

      return save.data as { id: string; url: string };
    },
    [propertyId]
  );

  const addFiles = useCallback(
    async (files: FileList) => {
      const remaining = maxPhotos - photos.length;
      if (remaining <= 0) {
        addToast(`Maximum ${maxPhotos} photos allowed.`, "warning");
        return;
      }

      const toAdd = Array.from(files).slice(0, remaining);

      // Create draft previews immediately
      const drafts: DraftPhoto[] = toAdd.map((file) => ({
        id:       `draft-${Date.now()}-${Math.random().toString(36).slice(2)}`,
        file,
        preview:  URL.createObjectURL(file),
        uploaded: false,
      }));

      const allPhotos = [...photos, ...drafts];
      onChange(allPhotos);

      // Upload each photo sequentially
      for (const draft of drafts) {
        setUploading((prev) => new Set(prev).add(draft.id));
        try {
          const order   = allPhotos.findIndex((p) => p.id === draft.id);
          const saved   = await uploadPhoto(draft, order, allPhotos);

          // Mark as uploaded — use functional update to avoid stale closure
          onChange(
            allPhotos.map((p) =>
              p.id === draft.id
                ? { ...p, uploaded: true, mediaId: saved.id, url: saved.url }
                : p
            )
          );
        } catch (err) {
          const msg = err instanceof Error ? err.message : "Upload failed";
          addToast(`Failed to upload ${draft.file.name}: ${msg}`, "error");
          onChange(allPhotos.filter((p) => p.id !== draft.id));
        } finally {
          setUploading((prev) => {
            const next = new Set(prev);
            next.delete(draft.id);
            return next;
          });
        }
      }
    },
    [photos, onChange, maxPhotos, addToast, uploadPhoto]
  );

  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    if (e.dataTransfer.files.length > 0) addFiles(e.dataTransfer.files);
  }

  function removePhoto(id: string) {
    const photo = photos.find((p) => p.id === id);
    if (photo?.preview) URL.revokeObjectURL(photo.preview);
    onChange(photos.filter((p) => p.id !== id));
  }

  const isUploading = uploading.size > 0;

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <label className="text-sm font-medium text-gray-700">
          Photos{" "}
          <span className="text-gray-400 font-normal">
            ({photos.length}/{maxPhotos})
          </span>
        </label>
        {isUploading && (
          <span className="flex items-center gap-1.5 text-xs text-gray-400">
            <Loader2 size={12} className="animate-spin" />
            Uploading...
          </span>
        )}
      </div>

      {/* Drop zone */}
      {photos.length < maxPhotos && (
        <div
          onDrop={handleDrop}
          onDragOver={(e) => e.preventDefault()}
          onClick={() => inputRef.current?.click()}
          className="border-2 border-dashed border-gray-200 rounded-xl p-8 flex flex-col items-center gap-2 cursor-pointer hover:border-gray-400 hover:bg-gray-50 transition-colors"
        >
          <ImagePlus size={24} className="text-gray-300" strokeWidth={1.5} />
          <p className="text-sm text-gray-500 text-center">
            Drag photos here or{" "}
            <span className="text-gray-900 font-medium underline underline-offset-2">
              browse
            </span>
          </p>
          <p className="text-xs text-gray-400">JPG, PNG, WEBP — max 10MB each</p>
          <input
            ref={inputRef}
            id="photo-upload"
            name="photos"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            multiple
            className="hidden"
            onChange={(e) => { if (e.target.files) addFiles(e.target.files); }}
          />
        </div>
      )}

      {/* Preview grid */}
      {photos.length > 0 && (
        <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
          {photos.map((photo, idx) => (
            <div
              key={photo.id}
              className="relative aspect-square rounded-lg overflow-hidden bg-gray-100 group"
            >
              <Image
                src={photo.preview ?? photo.url ?? ""}
                alt={`Photo ${idx + 1}`}
                fill
                className="object-cover"
                sizes="120px"
              />

              {/* Uploading overlay */}
              {uploading.has(photo.id) && (
                <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                  <Loader2 size={20} className="text-white animate-spin" />
                </div>
              )}

              {/* Uploaded check */}
              {photo.uploaded && !uploading.has(photo.id) && (
                <div className="absolute top-1 left-1">
                  <CheckCircle2 size={14} className="text-green-400 drop-shadow" fill="white" />
                </div>
              )}

              {/* Cover badge */}
              {idx === 0 && (
                <div className="absolute bottom-1 left-1 bg-black/60 text-white text-[10px] px-1.5 py-0.5 rounded">
                  Cover
                </div>
              )}

              {/* Remove button */}
              {!uploading.has(photo.id) && (
                <button
                  type="button"
                  onClick={(e) => { e.stopPropagation(); removePhoto(photo.id); }}
                  className="absolute top-1 right-1 w-5 h-5 bg-black/60 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                  aria-label="Remove photo"
                >
                  <X size={10} strokeWidth={2.5} />
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}