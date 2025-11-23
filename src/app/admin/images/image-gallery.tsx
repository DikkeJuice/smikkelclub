"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { Upload, Copy, Check, Loader2, X } from "lucide-react";
import Image from "next/image";

import { createSupabaseBrowserClient } from "@/utils/supabase/client";

type ImageFile = {
  name: string;
  id: string;
  url: string;
  created_at: string;
};

export function ImageGallery() {
  const [images, setImages] = useState<ImageFile[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const supabase = createSupabaseBrowserClient();

  const fetchImages = useCallback(async () => {
    try {
      setIsLoading(true);
      const { data, error } = await supabase.storage
        .from("smikkel-media")
        .list("", {
          sortBy: { column: "created_at", order: "desc" },
        });

      if (error) {
        console.error("Error fetching images:", error);
        return;
      }

      const imageFiles: ImageFile[] =
        data
          ?.filter((file) => {
            const ext = file.name.split(".").pop()?.toLowerCase();
            return ["jpg", "jpeg", "png", "webp", "gif"].includes(ext || "");
          })
          .map((file) => {
            const {
              data: { publicUrl },
            } = supabase.storage.from("smikkel-media").getPublicUrl(file.name);

            return {
              name: file.name,
              id: file.id || file.name,
              url: publicUrl,
              created_at: file.created_at || new Date().toISOString(),
            };
          }) || [];

      setImages(imageFiles);
    } catch (error) {
      console.error("Error fetching images:", error);
    } finally {
      setIsLoading(false);
    }
  }, [supabase]);

  useEffect(() => {
    fetchImages();
  }, [fetchImages]);

  const handleUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;

    setIsUploading(true);
    setUploadProgress(null);

    try {
      const uploadPromises = Array.from(files).map(async (file) => {
        // Generate unique filename
        const timestamp = Date.now();
        const sanitizedName = file.name.replace(/[^a-zA-Z0-9.-]/g, "_");
        const fileName = `${timestamp}-${sanitizedName}`;

        setUploadProgress(`Uploading ${file.name}...`);

        const { error } = await supabase.storage
          .from("smikkel-media")
          .upload(fileName, file, {
            cacheControl: "3600",
            upsert: false,
          });

        if (error) {
          throw error;
        }

        return fileName;
      });

      await Promise.all(uploadPromises);
      setUploadProgress("Upload complete!");
      await fetchImages();

      // Reset file input
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    } catch (error) {
      console.error("Error uploading images:", error);
      setUploadProgress(
        error instanceof Error ? error.message : "Upload failed",
      );
    } finally {
      setIsUploading(false);
      setTimeout(() => setUploadProgress(null), 3000);
    }
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    handleUpload(e.target.files);
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleUpload(e.dataTransfer.files);
    }
  };

  const copyToClipboard = async (url: string, id: string) => {
    try {
      await navigator.clipboard.writeText(url);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch (error) {
      console.error("Failed to copy:", error);
    }
  };

  const deleteImage = async (fileName: string) => {
    if (!confirm("Weet je zeker dat je deze afbeelding wilt verwijderen?")) {
      return;
    }

    try {
      const { error } = await supabase.storage
        .from("smikkel-media")
        .remove([fileName]);

      if (error) {
        throw error;
      }

      await fetchImages();
    } catch (error) {
      console.error("Error deleting image:", error);
      alert("Kon afbeelding niet verwijderen.");
    }
  };

  return (
    <div className="space-y-8">
      {/* Upload Zone */}
      <div
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        className={`relative rounded-3xl border-2 border-dashed p-12 text-center transition ${
          dragActive
            ? "border-stone-900 bg-stone-50"
            : "border-stone-300 bg-white"
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept="image/*"
          onChange={handleFileInput}
          className="hidden"
          disabled={isUploading}
        />

        <Upload className="mx-auto mb-4 h-12 w-12 text-stone-400" />
        <p className="mb-2 font-medium text-stone-900">
          Sleep afbeeldingen hierheen of{" "}
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={isUploading}
            className="text-rose-900 underline hover:text-rose-800 disabled:opacity-50"
          >
            klik om te selecteren
          </button>
        </p>
        <p className="text-sm text-stone-500">
          PNG, JPG, WEBP tot 10MB per bestand
        </p>

        {isUploading && (
          <div className="mt-4 flex items-center justify-center gap-2 text-sm text-stone-600">
            <Loader2 className="h-4 w-4 animate-spin" />
            <span>{uploadProgress || "Uploading..."}</span>
          </div>
        )}
      </div>

      {/* Image Grid */}
      {isLoading ? (
        <div className="flex items-center justify-center py-24">
          <Loader2 className="h-8 w-8 animate-spin text-stone-400" />
        </div>
      ) : images.length === 0 ? (
        <div className="rounded-2xl border border-stone-200 bg-white p-12 text-center">
          <p className="text-stone-600">Nog geen afbeeldingen geüpload.</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
          {images.map((image) => (
            <div
              key={image.id}
              className="group relative aspect-square overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm transition hover:shadow-lg"
            >
              <Image
                src={image.url}
                alt={image.name}
                fill
                className="object-cover"
                sizes="(max-width: 768px) 50vw, (max-width: 1024px) 33vw, 25vw"
                unoptimized
              />

              {/* Overlay on hover */}
              <div className="absolute inset-0 bg-black/60 opacity-0 transition-opacity group-hover:opacity-100">
                <div className="flex h-full items-center justify-center gap-3">
                  <button
                    onClick={() => copyToClipboard(image.url, image.id)}
                    className="flex items-center gap-2 rounded-xl bg-white px-4 py-2 text-sm font-medium text-stone-900 transition hover:bg-stone-100"
                    title="Kopieer URL"
                  >
                    {copiedId === image.id ? (
                      <>
                        <Check className="h-4 w-4" />
                        Gekopieerd!
                      </>
                    ) : (
                      <>
                        <Copy className="h-4 w-4" />
                        Kopieer URL
                      </>
                    )}
                  </button>
                  <button
                    onClick={() => deleteImage(image.name)}
                    className="flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-red-700"
                    title="Verwijder"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Image name badge */}
              <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/60 to-transparent p-2">
                <p className="truncate text-xs text-white">{image.name}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

