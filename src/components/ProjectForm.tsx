"use client";

import React, { useRef, useState } from "react";
import { Upload, Plus, Trash2, X, Loader2, Film } from "lucide-react";
import {
  PROJECT_CATEGORIES,
  Project,
  ProjectCategory,
  ProjectResult,
} from "@/types/project";

const MAX_IMAGE_UPLOAD_BYTES = 4 * 1024 * 1024;

async function prepareImageForUpload(file: File): Promise<File> {
  if (file.size <= MAX_IMAGE_UPLOAD_BYTES) return file;
  if (file.type === "image/gif") {
    throw new Error("Animated GIFs must be 4 MB or smaller to upload.");
  }

  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    throw new Error("This image is too large to upload. Please use JPG, PNG, or WebP under 4 MB.");
  }

  const maxDimension = 1920;
  const scale = Math.min(1, maxDimension / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const context = canvas.getContext("2d");
  if (!context) {
    bitmap.close();
    throw new Error("Could not prepare this image for upload.");
  }

  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();

  for (const quality of [0.82, 0.68, 0.55]) {
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, "image/webp", quality)
    );
    if (!blob) break;
    if (blob.size <= MAX_IMAGE_UPLOAD_BYTES) {
      const name = `${file.name.replace(/\.[^.]+$/, "")}.webp`;
      return new File([blob], name, { type: "image/webp", lastModified: file.lastModified });
    }
  }

  throw new Error("Could not reduce this image below 4 MB. Please choose a smaller image.");
}

interface ProjectFormProps {
  initial?: Project | null;
  onSave: (data: Partial<Project>) => Promise<void>;
  onCancel: () => void;
}

export function ProjectForm({ initial, onSave, onCancel }: ProjectFormProps) {
  const [title, setTitle] = useState(initial?.title ?? "");
  const [slug, setSlug] = useState(initial?.slug ?? "");
  const [category, setCategory] = useState<ProjectCategory>(
    initial?.category ?? "Ad Campaign"
  );
  const [client, setClient] = useState(initial?.client ?? "");
  const [shortDescription, setShortDescription] = useState(
    initial?.shortDescription ?? ""
  );
  const [fullDescription, setFullDescription] = useState(
    initial?.fullDescription ?? ""
  );
  const [coverImage, setCoverImage] = useState(initial?.coverImage ?? "");
  const [gallery, setGallery] = useState<string[]>(initial?.gallery ?? []);
  const [videoUrl, setVideoUrl] = useState(initial?.videoUrl ?? "");
  const [results, setResults] = useState<ProjectResult[]>(
    initial?.results?.length ? initial.results : [{ label: "", value: "" }]
  );
  const [tagsInput, setTagsInput] = useState((initial?.tags ?? []).join(", "));
  const [date, setDate] = useState(
    initial?.date ?? new Date().toISOString().slice(0, 10)
  );
  const [featured, setFeatured] = useState(initial?.featured ?? true);
  const [isSample, setIsSample] = useState(initial?.isSample ?? false);

  const [uploading, setUploading] = useState<null | "cover" | "gallery" | "video">(
    null
  );
  const [saving, setSaving] = useState(false);
  const [dragTarget, setDragTarget] = useState<string | null>(null);
  const [error, setError] = useState("");

  const coverInputRef = useRef<HTMLInputElement>(null);
  const galleryInputRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);

  const uploadFile = async (file: File): Promise<string | null> => {
    const upload = file.type.startsWith("image/")
      ? await prepareImageForUpload(file)
      : file;
    const fd = new FormData();
    fd.append("file", upload);
    const res = await fetch("/api/upload", { method: "POST", body: fd });
    const data = await res.json().catch(() => null);
    if (!res.ok) {
      throw new Error(
        data?.error ||
          (res.status === 413
            ? "Upload is too large for the server. Please choose a smaller image."
            : "Upload failed.")
      );
    }
    if (typeof data?.url !== "string") {
      throw new Error("Upload completed without returning an image URL.");
    }
    return data.url;
  };

  const handleCoverFiles = async (files: FileList | null) => {
    if (!files?.[0]) return;
    setError("");
    setUploading("cover");
    try {
      const url = await uploadFile(files[0]);
      if (url) setCoverImage(url);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Cover upload failed.");
    } finally {
      setUploading(null);
    }
  };

  const handleGalleryFiles = async (files: FileList | null) => {
    if (!files?.length) return;
    setError("");
    setUploading("gallery");
    try {
      const uploaded: string[] = [];
      for (const file of Array.from(files)) {
        const url = await uploadFile(file);
        if (url) uploaded.push(url);
      }
      setGallery((prev) => [...prev, ...uploaded]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gallery upload failed.");
    } finally {
      setUploading(null);
    }
  };

  const handleVideoFiles = async (files: FileList | null) => {
    if (!files?.[0]) return;
    setError("");
    setUploading("video");
    try {
      const url = await uploadFile(files[0]);
      if (url) setVideoUrl(url);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Video upload failed.");
    } finally {
      setUploading(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!title.trim() || !shortDescription.trim() || !coverImage.trim()) {
      setError("Title, short description, and cover image are required.");
      return;
    }

    setSaving(true);
    try {
      await onSave({
        title: title.trim(),
        slug: slug.trim(),
        category,
        client: client.trim(),
        shortDescription: shortDescription.trim(),
        fullDescription: fullDescription.trim(),
        coverImage: coverImage.trim(),
        gallery: gallery.filter(Boolean),
        videoUrl: videoUrl.trim(),
        results: results.filter((r) => r.label.trim() && r.value.trim()),
        tags: tagsInput
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean),
        date,
        featured,
        isSample,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save project.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="glass-panel-strong space-y-6 rounded-3xl p-6 sm:p-8"
    >
      <div className="flex items-center justify-between gap-4 border-b border-white/10 pb-4">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.26em] text-[#E8272A]">
            {initial ? "Edit Project" : "New Project"}
          </p>
          <h2 className="mt-1 font-display text-3xl text-white">
            {initial ? initial.title : "Add Portfolio Entry"}
          </h2>
        </div>
        <button
          type="button"
          onClick={onCancel}
          aria-label="Close form"
          className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 text-white hover:border-[#E8272A]"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.2em] text-[#929292]">
            Title *
          </label>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Festive Campaign Reels"
            className="w-full rounded-xl border border-white/15 bg-[#0F0E0F] px-4 py-3 text-sm text-white focus:border-[#E8272A] focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.2em] text-[#929292]">
            Slug (auto-generated if blank)
          </label>
          <input
            type="text"
            value={slug}
            onChange={(e) => setSlug(e.target.value)}
            placeholder="festive-campaign-reels"
            className="w-full rounded-xl border border-white/15 bg-[#0F0E0F] px-4 py-3 text-sm text-white focus:border-[#E8272A] focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.2em] text-[#929292]">
            Category *
          </label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as ProjectCategory)}
            className="w-full rounded-xl border border-white/15 bg-[#0F0E0F] px-4 py-3 text-sm text-white focus:border-[#E8272A] focus:outline-none"
          >
            {PROJECT_CATEGORIES.map((c) => (
              <option key={c} value={c} className="bg-[#0F0E0F]">
                {c}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.2em] text-[#929292]">
            Client Name (Optional)
          </label>
          <input
            type="text"
            value={client}
            onChange={(e) => setClient(e.target.value)}
            placeholder="Leave blank if confidential"
            className="w-full rounded-xl border border-white/15 bg-[#0F0E0F] px-4 py-3 text-sm text-white focus:border-[#E8272A] focus:outline-none"
          />
        </div>
      </div>

      <div>
        <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.2em] text-[#929292]">
          Short Description *
        </label>
        <textarea
          rows={2}
          required
          value={shortDescription}
          onChange={(e) => setShortDescription(e.target.value)}
          placeholder="1–2 crisp sentences displayed on portfolio cards..."
          className="w-full rounded-xl border border-white/15 bg-[#0F0E0F] px-4 py-3 text-sm text-white focus:border-[#E8272A] focus:outline-none"
        />
      </div>

      <div>
        <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.2em] text-[#929292]">
          Full Case Study Notes (Optional)
        </label>
        <textarea
          rows={4}
          value={fullDescription}
          onChange={(e) => setFullDescription(e.target.value)}
          placeholder="Challenge, creative direction, execution, and takeaways..."
          className="w-full rounded-xl border border-white/15 bg-[#0F0E0F] px-4 py-3 text-sm text-white focus:border-[#E8272A] focus:outline-none"
        />
      </div>

      {/* Cover Image Drag & Drop */}
      <div>
        <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.2em] text-[#929292]">
          Cover Image * (Drag &amp; Drop or paste URL)
        </label>
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragTarget("cover");
          }}
          onDragLeave={() => setDragTarget(null)}
          onDrop={(e) => {
            e.preventDefault();
            setDragTarget(null);
            handleCoverFiles(e.dataTransfer.files);
          }}
          onClick={() => coverInputRef.current?.click()}
          className={`flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed p-6 text-center transition-colors ${
            dragTarget === "cover"
              ? "border-[#E8272A] bg-[#5A1013]/25"
              : "border-white/20 bg-[#0F0E0F]/70 hover:border-[#E8272A]/60"
          }`}
        >
          <input
            ref={coverInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onClick={(e) => e.stopPropagation()}
            onChange={(e) => {
              handleCoverFiles(e.target.files);
              e.target.value = "";
            }}
          />
          {uploading === "cover" ? (
            <Loader2 className="h-6 w-6 animate-spin text-[#E8272A]" />
          ) : (
            <Upload className="h-6 w-6 text-[#E8272A]" />
          )}
          <p className="mt-2 text-xs text-white/85">
            Drop cover image here or click to browse (large images auto-compress)
          </p>
        </div>
        <input
          type="text"
          value={coverImage}
          onChange={(e) => setCoverImage(e.target.value)}
          placeholder="/projects/sample-ad-signal.png or https://..."
          className="mt-3 w-full rounded-xl border border-white/15 bg-[#0F0E0F] px-4 py-2.5 text-xs text-white focus:border-[#E8272A] focus:outline-none"
        />
        {coverImage && (
          <div className="mt-3 overflow-hidden rounded-xl border border-white/15">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={coverImage}
              alt="Cover preview"
              className="aspect-video max-h-48 w-full object-cover"
            />
          </div>
        )}
      </div>

      {/* Multi-Image Gallery */}
      <div>
        <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.2em] text-[#929292]">
          Gallery Images (Optional, Multiple)
        </label>
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragTarget("gallery");
          }}
          onDragLeave={() => setDragTarget(null)}
          onDrop={(e) => {
            e.preventDefault();
            setDragTarget(null);
            handleGalleryFiles(e.dataTransfer.files);
          }}
          onClick={() => galleryInputRef.current?.click()}
          className={`flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed p-5 text-center transition-colors ${
            dragTarget === "gallery"
              ? "border-[#E8272A] bg-[#5A1013]/25"
              : "border-white/15 bg-[#0F0E0F]/70 hover:border-[#E8272A]/60"
          }`}
        >
          <input
            ref={galleryInputRef}
            type="file"
            accept="image/*"
            multiple
            className="hidden"
            onClick={(e) => e.stopPropagation()}
            onChange={(e) => {
              handleGalleryFiles(e.target.files);
              e.target.value = "";
            }}
          />
          {uploading === "gallery" ? (
            <Loader2 className="h-5 w-5 animate-spin text-[#E8272A]" />
          ) : (
            <Plus className="h-5 w-5 text-[#E8272A]" />
          )}
          <p className="mt-1.5 text-xs text-[#929292]">
            Drop multiple images to append to gallery
          </p>
        </div>

        {gallery.length > 0 && (
          <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {gallery.map((img, i) => (
              <div
                key={`${img}-${i}`}
                className="group relative overflow-hidden rounded-xl border border-white/15"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={img}
                  alt={`Gallery ${i + 1}`}
                  className="aspect-video w-full object-cover"
                />
                <button
                  type="button"
                  onClick={() =>
                    setGallery((prev) => prev.filter((_, idx) => idx !== i))
                  }
                  aria-label="Remove gallery image"
                  className="absolute right-1.5 top-1.5 flex h-7 w-7 items-center justify-center rounded-full bg-[#0F0E0F]/90 text-white hover:bg-[#E8272A]"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Video URL or Upload */}
      <div>
        <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.2em] text-[#929292]">
          Reel or Film (Optional)
        </label>
        <div className="flex flex-col gap-3 sm:flex-row">
          <input
            type="text"
            value={videoUrl}
            onChange={(e) => setVideoUrl(e.target.value)}
            placeholder="Paste a YouTube, Vimeo, Instagram, or public Drive link"
            className="flex-1 rounded-xl border border-white/15 bg-[#0F0E0F] px-4 py-3 text-sm text-white focus:border-[#E8272A] focus:outline-none"
          />
          <input
            ref={videoInputRef}
            type="file"
            accept="video/mp4,video/webm,video/quicktime"
            className="hidden"
            onChange={(e) => {
              handleVideoFiles(e.target.files);
              e.target.value = "";
            }}
          />
          <button
            type="button"
            onClick={() => videoInputRef.current?.click()}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/20 bg-[#0F0E0F] px-4 py-3 text-xs font-semibold uppercase tracking-wider text-white hover:border-[#E8272A]"
          >
            {uploading === "video" ? (
              <Loader2 className="h-4 w-4 animate-spin text-[#E8272A]" />
            ) : (
              <Film className="h-4 w-4 text-[#E8272A]" />
            )}
            Upload Video
          </button>
        </div>
        <p className="mt-2 text-xs leading-relaxed text-[#929292]">
          For long-form edits, paste a YouTube, Vimeo, or public Drive link.
          Vercel limits direct video uploads, so hosted links are more reliable.
        </p>
      </div>

      {/* Results Key/Value Pairs */}
      <div>
        <div className="mb-2 flex items-center justify-between">
          <label className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#929292]">
            Results (Optional Key / Value Pairs)
          </label>
          <button
            type="button"
            onClick={() => setResults((prev) => [...prev, { label: "", value: "" }])}
            className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-[#E8272A] hover:text-white"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Row
          </button>
        </div>
        <div className="space-y-2.5">
          {results.map((r, i) => (
            <div key={i} className="project-result-row flex flex-col items-stretch gap-2.5 sm:flex-row sm:items-center">
              <input
                type="text"
                placeholder="e.g. Enquiries"
                value={r.label}
                onChange={(e) =>
                  setResults((prev) =>
                    prev.map((row, idx) =>
                      idx === i ? { ...row, label: e.target.value } : row
                    )
                  )
                }
                className="flex-1 rounded-xl border border-white/15 bg-[#0F0E0F] px-3 py-2.5 text-sm text-white focus:border-[#E8272A] focus:outline-none"
              />
              <input
                type="text"
                placeholder="e.g. 120"
                value={r.value}
                onChange={(e) =>
                  setResults((prev) =>
                    prev.map((row, idx) =>
                      idx === i ? { ...row, value: e.target.value } : row
                    )
                  )
                }
                className="flex-1 rounded-xl border border-white/15 bg-[#0F0E0F] px-3 py-2.5 text-sm text-white focus:border-[#E8272A] focus:outline-none"
              />
              <button
                type="button"
                onClick={() =>
                  setResults((prev) => prev.filter((_, idx) => idx !== i))
                }
                aria-label="Remove result row"
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 text-[#929292] hover:border-[#E8272A] hover:text-[#E8272A]"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Tags, Date & Toggles */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.2em] text-[#929292]">
            Tags (comma separated)
          </label>
          <input
            type="text"
            value={tagsInput}
            onChange={(e) => setTagsInput(e.target.value)}
            placeholder="Meta Ads, Noida, Reels"
            className="w-full rounded-xl border border-white/15 bg-[#0F0E0F] px-4 py-3 text-sm text-white focus:border-[#E8272A] focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.2em] text-[#929292]">
            Date
          </label>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="w-full rounded-xl border border-white/15 bg-[#0F0E0F] px-4 py-3 text-sm text-white focus:border-[#E8272A] focus:outline-none"
          />
        </div>
      </div>

      <div className="flex flex-wrap gap-6 pt-1">
        <label className="flex cursor-pointer items-center gap-2.5 text-sm text-white">
          <input
            type="checkbox"
            checked={featured}
            onChange={(e) => setFeatured(e.target.checked)}
            className="h-4 w-4 accent-[#E8272A]"
          />
          Featured on Home 3D Gallery
        </label>
        <label className="flex cursor-pointer items-center gap-2.5 text-sm text-[#929292]">
          <input
            type="checkbox"
            checked={isSample}
            onChange={(e) => setIsSample(e.target.checked)}
            className="h-4 w-4 accent-[#E8272A]"
          />
          Label as &ldquo;Sample project&rdquo;
        </label>
      </div>

      {error && (
        <p role="alert" className="text-xs font-semibold text-[#E8272A]">
          {error}
        </p>
      )}

      <div className="flex flex-wrap justify-end gap-3 border-t border-white/10 pt-5">
        <button
          type="button"
          onClick={onCancel}
          className="rounded-full border border-white/20 px-6 py-3 text-xs font-semibold uppercase tracking-[0.2em] text-white hover:border-[#E8272A]"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={saving || uploading !== null}
          className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#5A1013] to-[#E8272A] px-8 py-3 text-xs font-semibold uppercase tracking-[0.2em] text-white disabled:opacity-60"
        >
          {saving && <Loader2 className="h-4 w-4 animate-spin" />}
          {initial ? "Save Changes" : "Publish Project"}
        </button>
      </div>
    </form>
  );
}
