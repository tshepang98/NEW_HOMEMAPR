"use client";

import { useState, useRef, useCallback } from "react";
import Image from "next/image";
import { Upload, X, Loader2, ImagePlus } from "lucide-react";
import { useUiStore } from "@/shared/store/ui.store";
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
  const [uploading, setUploading] = useState<string | null>(null);
  const inputRef   = useRef<HTMLInputElement>(null);
  const addToast   = useUiStore((s) => s.addToast);

  const addFiles = useCallback(
    async (files: FileList) => {
      const remaining = maxPhotos - photos.length;
      if (remaining <= 0) {
        addToast(`Maximum ${maxPhotos} photos allowed.`, "warning");
        return;
      }

      const toAdd = Array.from(files).slice(0, remaining);

      const drafts: DraftPhoto[] = toAdd.map((file) => ({
        id:       `draft-${Date.now()}-${Math.random().toString(36).slice(2)}`,
        file,
        preview:  URL.createObjectURL(file),
        uploaded: false,
      }));

      onChange([...photos, ...drafts]);

      // Upload each photo
      for (const draft of drafts) {
        setUploading(draft.id);
        try {
          const apiBase = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3000";

          // Step 1 — get presigned URL
          const presignRes = await fetch(`${apiBase}/api/v1/media/presign`, {
            method:  "POST",
            headers: {
              "Content-Type":  "application/json",
              "Authorization": `Bearer ${
                // eslint-disable-next-line @typescript-eslint/no-require-imports
                require("@/shared/store/auth.store").useAuthStore.getState().accessToken
              }`,
            },
            body: JSON.stringify({
              fileName:    draft.file.name,
              contentType: draft.file.type,
              propertyId,
            }),
          });

          const presignData = await presignRes.json();
          if (!presignData.success) throw new Error(presignData.message);

          const { uploadUrl, fileKey } = presignData.data;

          // Step 2 — PUT directly to S3 (no auth header)
          await fetch(uploadUrl, {
            method:  "PUT",
            headers: { "Content-Type": draft.file.type },
            body:    draft.file,
          });

          // Step 3 — save media record
          const saveRes = await fetch(`${apiBase}/api/v1/media/save`, {
            method:  "POST",
            headers: {
              "Content-Type":  "application/json",
              "Authorization": `Bearer ${
                // eslint-disable-next-line @typescript-eslint/no-require-imports
                require("@/shared/store/auth.store").useAuthStore.getState().accessToken
              }`,
            },
            body: JSON.stringify({ fileKey, propertyId }),
          });

          const saveData = await saveRes.json();
          if (!saveData.success) throw new Error(saveData.message);

          // Mark as uploaded
          onChange(
            photos.concat(drafts).map((p) =>
              p.id === draft.id
                ? { ...p, uploaded: true, mediaId: saveData.data.id, url: saveData.data.url }
                : p
            )
          );
        } catch (err) {
          addToast(`Failed to upload ${draft.file.name}.`, "error");
          // Remove failed photo
          onChange(photos.concat(drafts).filter((p) => p.id !== draft.id));
        } finally {
          setUploading(null);
        }
      }
    },
    [photos, onChange, maxPhotos, addToast, propertyId]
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

  return (
    <div className="flex flex-col gap-3">
      <label className="text-sm font-medium text-gray-700">
        Photos <span className="text-gray-400 font-normal">({photos.length}/{maxPhotos})</span>
      </label>

      {/* Drop zone */}
      <div
        onDrop={handleDrop}
        onDragOver={(e) => e.preventDefault()}
        onClick={() => inputRef.current?.click()}
        className="border-2 border-dashed border-gray-200 rounded-xl p-8 flex flex-col items-center gap-2 cursor-pointer hover:border-gray-400 hover:bg-gray-50 transition-colors"
      >
        <ImagePlus size={24} className="text-gray-300" strokeWidth={1.5} />
        <p className="text-sm text-gray-500 text-center">
          Drag photos here or <span className="text-gray-900 font-medium underline underline-offset-2">browse</span>
        </p>
        <p className="text-xs text-gray-400">JPG, PNG, WEBP — max 10MB each</p>
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          multiple
          className="hidden"
          onChange={(e) => { if (e.target.files) addFiles(e.target.files); }}
        />
      </div>

      {/* Preview grid */}
      {photos.length > 0 && (
        <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
          {photos.map((photo, idx) => (
            <div key={photo.id} className="relative aspect-square rounded-lg overflow-hidden bg-gray-100 group">
              <Image
                src={photo.preview}
                alt={`Photo ${idx + 1}`}
                fill
                className="object-cover"
                sizes="120px"
              />

              {/* Uploading overlay */}
              {uploading === photo.id && (
                <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                  <Loader2 size={20} className="text-white animate-spin" />
                </div>
              )}

              {/* Primary badge */}
              {idx === 0 && (
                <div className="absolute bottom-1 left-1 bg-black/60 text-white text-[10px] px-1.5 py-0.5 rounded">
                  Cover
                </div>
              )}

              {/* Remove button */}
              <button
                type="button"
                onClick={(e) => { e.stopPropagation(); removePhoto(photo.id); }}
                className="absolute top-1 right-1 w-5 h-5 bg-black/60 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <X size={10} strokeWidth={2.5} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}