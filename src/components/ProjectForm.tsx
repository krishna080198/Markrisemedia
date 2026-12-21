"use client";

import React, { useRef, useState } from "react";
import { Upload, Plus, Trash2, X, Loader2, Film } from "lucide-react";
import {
  PROJECT_CATEGORIES,
  Project,
  ProjectCategory,
  ProjectResult,
  ProjectVideo,
  VideoAspectRatio,
  VideoPlatform,
} from "@/types/project";

const MAX_IMAGE_UPLOAD_BYTES = 3 * 1024 * 1024;

async function prepareImageForUpload(file: File): Promise<File> {
  if (file.size <= MAX_IMAGE_UPLOAD_BYTES) return file;
  if (file.type === "image/gif") {
    throw new Error("Animated GIFs must be 3 MB or smaller to upload.");
  }

  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    throw new Error("This image is too large to process. Please use JPG, PNG, or WebP under 3 MB.");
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

  throw new Error("Could not reduce this image below 3 MB. Please choose a smaller image.");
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
  const [videos, setVideos] = useState<ProjectVideo[]>(
    initial?.videos?.length
      ? initial.videos
      : initial?.videoUrl
        ? [{
            title: "Featured video",
            url: initial.videoUrl,
            platform: "Auto",
            aspectRatio: initial?.category === "Reel/Edit" ? "9:16" : "16:9",
            duration: "",
            thumbnail: "",
          }]
        : []
  );
  const [results, setResults] = useState<ProjectResult[]>(
    initial?.results?.length ? initial.results : [{ label: "", value: "" }]
  );
  const [tagsInput, setTagsInput] = useState((initial?.tags ?? []).join(", "));
  const [date, setDate] = useState(
    initial?.date ?? new Date().toISOString().slice(0, 10)
  );
  const [featured, setFeatured] = useState(initial?.featured ?? true);
  const [published, setPublished] = useState(
    initial ? initial.published !== false : false
  );
  const [isSample, setIsSample] = useState(initial?.isSample ?? false);
  const [seoTitle, setSeoTitle] = useState(initial?.seoTitle ?? "");
  const [seoDescription, setSeoDescription] = useState(initial?.seoDescription ?? "");
  const [socialImage, setSocialImage] = useState(initial?.socialImage ?? "");
  const [testimonialQuote, setTestimonialQuote] = useState(
    initial?.testimonial?.quote ?? ""
  );
  const [testimonialAuthor, setTestimonialAuthor] = useState(
    initial?.testimonial?.author ?? ""
  );
  const [testimonialRole, setTestimonialRole] = useState(
    initial?.testimonial?.role ?? ""
  );
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewMode, setPreviewMode] = useState<"desktop" | "mobile">("desktop");

  const [uploading, setUploading] = useState<
    null | "cover" | "gallery" | "video" | "thumbnail"
  >(null);
  const [saving, setSaving] = useState(false);
  const [dragTarget, setDragTarget] = useState<string | null>(null);
  const [error, setError] = useState("");

  const coverInputRef = useRef<HTMLInputElement>(null);
  const galleryInputRef = useRef<HTMLInputElement>(null);
  const bulkVideoInputRef = useRef<HTMLInputElement>(null);
  const videoInputRefs = useRef<(HTMLInputElement | null)[]>([]);
  const thumbnailInputRefs = useRef<(HTMLInputElement | null)[]>([]);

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
            ? file.type.startsWith("image/")
              ? "Image upload exceeded the server limit. Try an image under 3 MB; larger images are compressed automatically."
              : "This video exceeds the server upload limit. Use a public MP4/WebM URL from Supabase Storage, YouTube, or Vimeo instead."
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

  const handleVideoFiles = async (files: FileList | null, index: number) => {
    if (!files?.[0]) return;
    setError("");
    setUploading("video");
    try {
      const url = await uploadFile(files[0]);
      if (url) {
        setVideos((prev) =>
          prev.map((video, videoIndex) =>
            videoIndex === index ? { ...video, url } : video
          )
        );
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Video upload failed.");
    } finally {
      setUploading(null);
    }
  };

  const handleMultipleVideoFiles = async (files: FileList | null) => {
    if (!files?.length) return;
    setError("");
    setUploading("video");
    try {
      for (const file of Array.from(files)) {
        const url = await uploadFile(file);
        if (!url) continue;
        const extensionIndex = file.name.lastIndexOf(".");
        const videoTitle =
          extensionIndex > 0 ? file.name.slice(0, extensionIndex) : file.name;
        setVideos((prev) => [
          ...prev,
          {
            title: videoTitle,
            url,
            platform: "Direct file",
            aspectRatio: category === "Reel/Edit" ? "9:16" : "16:9",
            duration: "",
            thumbnail: "",
          },
        ]);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Video upload failed.");
    } finally {
      setUploading(null);
    }
  };

  const handleThumbnailFiles = async (files: FileList | null, index: number) => {
    if (!files?.[0]) return;
    setError("");
    setUploading("thumbnail");
    try {
      const url = await uploadFile(files[0]);
      if (url) {
        setVideos((prev) =>
          prev.map((video, videoIndex) =>
            videoIndex === index ? { ...video, thumbnail: url } : video
          )
        );
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Thumbnail upload failed.");
    } finally {
      setUploading(null);
    }
  };

  const updateVideo = (index: number, patch: Partial<ProjectVideo>) => {
    setVideos((prev) =>
      prev.map((video, videoIndex) =>
        videoIndex === index ? { ...video, ...patch } : video
      )
    );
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
        videoUrl: videos.find((video) => video.url.trim())?.url ?? "",
        videos: videos.filter((video) => video.url.trim()),
        results: results.filter((r) => r.label.trim() && r.value.trim()),
        tags: tagsInput
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean),
        date,
        featured,
        published,
        isSample,
        seoTitle: seoTitle.trim(),
        seoDescription: seoDescription.trim(),
        socialImage: socialImage.trim(),
        testimonial: testimonialQuote.trim()
          ? {
              quote: testimonialQuote.trim(),
              author: testimonialAuthor.trim(),
              role: testimonialRole.trim(),
            }
          : null,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save project.");
    } finally {
      setSaving(false);
    }
  };

  const previewProject: Project = {
    id: initial?.id ?? "preview",
    title: title.trim() || "Project title",
    slug: slug.trim() || "preview",
    category,
    client: client.trim(),
    shortDescription: shortDescription.trim() || "Your project introduction will appear here.",
    fullDescription: fullDescription.trim(),
    coverImage,
    gallery,
    videoUrl: videos.find((video) => video.url.trim())?.url ?? "",
    videos: videos.filter((video) => video.url.trim()),
    results: results.filter((result) => result.label.trim() && result.value.trim()),
    tags: tagsInput.split(",").map((tag) => tag.trim()).filter(Boolean),
    date,
    featured,
    published,
    isSample,
    order: initial?.order ?? 0,
    seoTitle: seoTitle.trim(),
    seoDescription: seoDescription.trim(),
    socialImage: socialImage.trim(),
    testimonial: testimonialQuote.trim()
      ? {
          quote: testimonialQuote.trim(),
          author: testimonialAuthor.trim(),
          role: testimonialRole.trim(),
        }
      : null,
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
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setPreviewOpen(true)}
            className="rounded-full border border-white/20 px-4 py-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-white hover:border-[#E8272A]"
          >
            Preview
          </button>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Close form"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 text-white hover:border-[#E8272A]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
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
            Drop cover image here or click to browse (large images auto-compress to 3 MB)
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

      <section>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-[0.2em] text-[#929292]">
              Project Videos (Optional)
            </label>
            <p className="mt-1 text-xs text-[#929292]">
              Add multiple reels or long-form cuts, each with its own details.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <input
              ref={bulkVideoInputRef}
              type="file"
              accept="video/mp4,video/webm,video/quicktime"
              multiple
              className="hidden"
              onChange={(e) => {
                handleMultipleVideoFiles(e.target.files);
                e.target.value = "";
              }}
            />
            <button
              type="button"
              onClick={() => bulkVideoInputRef.current?.click()}
              disabled={uploading !== null}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/20 px-4 py-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-white hover:border-[#E8272A] disabled:opacity-60"
            >
              {uploading === "video" ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin text-[#E8272A]" />
              ) : (
                <Upload className="h-3.5 w-3.5 text-[#E8272A]" />
              )}
              Upload Multiple Videos
            </button>
            <button
              type="button"
              onClick={() =>
                setVideos((prev) => [
                  ...prev,
                  {
                    title: "",
                    url: "",
                    platform: "Auto",
                    aspectRatio: category === "Reel/Edit" ? "9:16" : "16:9",
                    duration: "",
                    thumbnail: "",
                  },
                ])
              }
              className="inline-flex items-center gap-1.5 rounded-full border border-white/20 px-4 py-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-white hover:border-[#E8272A]"
            >
              <Plus className="h-3.5 w-3.5 text-[#E8272A]" />
              Add Video Link
            </button>
          </div>
        </div>

        {videos.length === 0 && (
          <p className="rounded-xl border border-dashed border-white/15 p-4 text-xs text-[#929292]">
            No videos added. You can save the project without video content.
          </p>
        )}

        <div className="space-y-4">
          {videos.map((video, index) => (
            <div
              key={index}
              className="space-y-3 rounded-2xl border border-white/10 bg-[#0F0E0F]/60 p-4"
            >
              <div className="flex items-center justify-between gap-3">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-white">
                  Video {index + 1}
                </p>
                <button
                  type="button"
                  onClick={() =>
                    setVideos((prev) => prev.filter((_, videoIndex) => videoIndex !== index))
                  }
                  aria-label={`Remove video ${index + 1}`}
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-white/15 text-[#929292] hover:border-[#E8272A] hover:text-[#E8272A]"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <input
                  type="text"
                  value={video.title}
                  onChange={(e) => updateVideo(index, { title: e.target.value })}
                  placeholder="Video title, e.g. 30-second Reel"
                  aria-label={`Video ${index + 1} title`}
                  className="rounded-xl border border-white/15 bg-[#0F0E0F] px-3 py-2.5 text-sm text-white focus:border-[#E8272A] focus:outline-none"
                />
                <input
                  type="text"
                  value={video.url}
                  onChange={(e) => updateVideo(index, { url: e.target.value })}
                  placeholder="YouTube, Vimeo, Instagram, Drive, or video URL"
                  aria-label={`Video ${index + 1} URL`}
                  className="rounded-xl border border-white/15 bg-[#0F0E0F] px-3 py-2.5 text-sm text-white focus:border-[#E8272A] focus:outline-none"
                />
                <select
                  value={video.platform}
                  onChange={(e) =>
                    updateVideo(index, { platform: e.target.value as VideoPlatform })
                  }
                  aria-label={`Video ${index + 1} platform`}
                  className="rounded-xl border border-white/15 bg-[#0F0E0F] px-3 py-2.5 text-sm text-white focus:border-[#E8272A] focus:outline-none"
                >
                  {["Auto", "YouTube", "Vimeo", "Instagram", "Google Drive", "Direct file", "Other"].map((platform) => (
                    <option key={platform} value={platform}>{platform}</option>
                  ))}
                </select>
                <div className="grid grid-cols-2 gap-3">
                  <select
                    value={video.aspectRatio}
                    onChange={(e) =>
                      updateVideo(index, {
                        aspectRatio: e.target.value as VideoAspectRatio,
                      })
                    }
                    aria-label={`Video ${index + 1} aspect ratio`}
                    className="min-w-0 rounded-xl border border-white/15 bg-[#0F0E0F] px-3 py-2.5 text-sm text-white focus:border-[#E8272A] focus:outline-none"
                  >
                    <option value="16:9">16:9 landscape</option>
                    <option value="9:16">9:16 vertical</option>
                    <option value="1:1">1:1 square</option>
                  </select>
                  <input
                    type="text"
                    value={video.duration}
                    onChange={(e) => updateVideo(index, { duration: e.target.value })}
                    placeholder="Duration (e.g. 00:45)"
                    aria-label={`Video ${index + 1} duration`}
                    className="min-w-0 rounded-xl border border-white/15 bg-[#0F0E0F] px-3 py-2.5 text-sm text-white focus:border-[#E8272A] focus:outline-none"
                  />
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={video.thumbnail}
                    onChange={(e) => updateVideo(index, { thumbnail: e.target.value })}
                    placeholder="Custom thumbnail URL (optional)"
                    aria-label={`Video ${index + 1} thumbnail URL`}
                    className="min-w-0 flex-1 rounded-xl border border-white/15 bg-[#0F0E0F] px-3 py-2.5 text-sm text-white focus:border-[#E8272A] focus:outline-none"
                  />
                  <input
                    ref={(element) => { thumbnailInputRefs.current[index] = element; }}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      handleThumbnailFiles(e.target.files, index);
                      e.target.value = "";
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => thumbnailInputRefs.current[index]?.click()}
                    aria-label={`Upload video ${index + 1} thumbnail`}
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-white/20 px-3 text-[10px] font-semibold uppercase tracking-wider text-white hover:border-[#E8272A]"
                  >
                    {uploading === "thumbnail" ? (
                      <Loader2 className="h-4 w-4 animate-spin text-[#E8272A]" />
                    ) : (
                      <Upload className="h-4 w-4 text-[#E8272A]" />
                    )}
                    Upload
                  </button>
                </div>
                <div className="flex items-center gap-2 sm:col-span-2">
                  <input
                    ref={(element) => { videoInputRefs.current[index] = element; }}
                    type="file"
                    accept="video/mp4,video/webm,video/quicktime"
                    className="hidden"
                    onChange={(e) => {
                      handleVideoFiles(e.target.files, index);
                      e.target.value = "";
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => videoInputRefs.current[index]?.click()}
                    className="inline-flex items-center gap-2 rounded-xl border border-white/20 px-4 py-2.5 text-[10px] font-semibold uppercase tracking-wider text-white hover:border-[#E8272A]"
                  >
                    {uploading === "video" ? (
                      <Loader2 className="h-4 w-4 animate-spin text-[#E8272A]" />
                    ) : (
                      <Film className="h-4 w-4 text-[#E8272A]" />
                    )}
                    Upload Video File
                  </button>
                  <span className="text-xs text-[#929292]">
                    For reliable homepage autoplay, use a public MP4/WebM, YouTube, or Vimeo link.
                    Instagram and Drive embeds may need a tap depending on browser policies.
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-4 rounded-2xl border border-white/10 p-4 sm:p-5">
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-white">
            SEO &amp; Social Sharing
          </h3>
          <p className="mt-1 text-xs text-[#929292]">
            Optional overrides for search results and social previews.
          </p>
        </div>
        <input
          type="text"
          value={seoTitle}
          onChange={(e) => setSeoTitle(e.target.value)}
          placeholder="Custom page title (defaults to project title)"
          aria-label="SEO title"
          className="w-full rounded-xl border border-white/15 bg-[#0F0E0F] px-4 py-3 text-sm text-white focus:border-[#E8272A] focus:outline-none"
        />
        <textarea
          rows={2}
          value={seoDescription}
          onChange={(e) => setSeoDescription(e.target.value)}
          placeholder="Search and sharing description (defaults to short description)"
          aria-label="SEO description"
          className="w-full rounded-xl border border-white/15 bg-[#0F0E0F] px-4 py-3 text-sm text-white focus:border-[#E8272A] focus:outline-none"
        />
        <input
          type="text"
          value={socialImage}
          onChange={(e) => setSocialImage(e.target.value)}
          placeholder="Social-sharing image URL (defaults to cover image)"
          aria-label="Social sharing image URL"
          className="w-full rounded-xl border border-white/15 bg-[#0F0E0F] px-4 py-3 text-sm text-white focus:border-[#E8272A] focus:outline-none"
        />
      </section>

      <section className="space-y-4 rounded-2xl border border-white/10 p-4 sm:p-5">
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-white">
            Client Testimonial (Optional)
          </h3>
          <p className="mt-1 text-xs text-[#929292]">
            Add an approved client quote and attribution to the case study.
          </p>
        </div>
        <textarea
          rows={3}
          value={testimonialQuote}
          onChange={(e) => setTestimonialQuote(e.target.value)}
          placeholder="Client quote"
          aria-label="Client testimonial quote"
          className="w-full rounded-xl border border-white/15 bg-[#0F0E0F] px-4 py-3 text-sm text-white focus:border-[#E8272A] focus:outline-none"
        />
        <div className="grid gap-3 sm:grid-cols-2">
          <input
            type="text"
            value={testimonialAuthor}
            onChange={(e) => setTestimonialAuthor(e.target.value)}
            placeholder="Client name"
            aria-label="Testimonial author"
            className="rounded-xl border border-white/15 bg-[#0F0E0F] px-4 py-3 text-sm text-white focus:border-[#E8272A] focus:outline-none"
          />
          <input
            type="text"
            value={testimonialRole}
            onChange={(e) => setTestimonialRole(e.target.value)}
            placeholder="Role or company"
            aria-label="Testimonial role or company"
            className="rounded-xl border border-white/15 bg-[#0F0E0F] px-4 py-3 text-sm text-white focus:border-[#E8272A] focus:outline-none"
          />
        </div>
      </section>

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
        <label className="flex cursor-pointer items-start gap-2.5 text-sm text-white">
          <input
            type="checkbox"
            checked={published}
            onChange={(e) => setPublished(e.target.checked)}
            className="mt-0.5 h-4 w-4 accent-[#E8272A]"
          />
          <span>
            Publish on website
            <span className="mt-1 block text-xs text-[#929292]">
              Turn off to keep this project as a private draft.
            </span>
          </span>
        </label>
        <label className="flex cursor-pointer items-center gap-2.5 text-sm text-white">
          <input
            type="checkbox"
            checked={featured}
            onChange={(e) => setFeatured(e.target.checked)}
            className="h-4 w-4 accent-[#E8272A]"
          />
          Featured on Home (top 3 per category)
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
          {published
            ? initial
              ? "Save Changes"
              : "Publish Project"
            : "Save Draft"}
        </button>
      </div>

      {previewOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Project preview"
          className="fixed inset-0 z-[160] overflow-y-auto bg-[#090909]/95 p-3 backdrop-blur-xl sm:p-6"
        >
          <div
            className={`mx-auto min-h-full transition-[max-width] duration-300 ${
              previewMode === "mobile" ? "max-w-[390px]" : "max-w-[1120px]"
            }`}
          >
            <div className="sticky top-0 z-10 mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-[#151415]/95 p-3 backdrop-blur">
              <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-white">
                Unpublished preview
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setPreviewMode("desktop")}
                  className={`rounded-full px-3 py-2 text-[10px] font-semibold uppercase tracking-wider ${
                    previewMode === "desktop" ? "bg-white text-black" : "text-white/70"
                  }`}
                >
                  Desktop
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewMode("mobile")}
                  className={`rounded-full px-3 py-2 text-[10px] font-semibold uppercase tracking-wider ${
                    previewMode === "mobile" ? "bg-white text-black" : "text-white/70"
                  }`}
                >
                  Mobile
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewOpen(false)}
                  aria-label="Close project preview"
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-white/20 text-white hover:border-[#E8272A]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <article
              className={`overflow-hidden rounded-3xl border border-white/10 bg-[#0F0E0F] ${
                previewMode === "mobile" ? "p-5" : "p-5 sm:p-9"
              }`}
            >
              <div className="flex flex-wrap items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.2em]">
                <span className="rounded-full bg-[#5A1013] px-3 py-1 text-white">
                  {previewProject.category}
                </span>
                <span className="text-[#929292]">
                  {previewProject.published ? "Published" : "Draft"}
                </span>
                {previewProject.client && (
                  <span className="text-[#929292]">· {previewProject.client}</span>
                )}
              </div>
              <h1 className={`mt-5 font-display text-white ${
                previewMode === "mobile" ? "text-4xl" : "text-4xl sm:text-6xl"
              }`}>
                {previewProject.title}
              </h1>
              <p className={`mt-4 max-w-3xl leading-relaxed text-white/75 ${
                previewMode === "mobile" ? "text-sm" : "text-sm sm:text-lg"
              }`}>
                {previewProject.shortDescription}
              </p>

              <div className="mt-7 overflow-hidden rounded-2xl border border-white/10 bg-[#191819]">
                {previewProject.coverImage ? (
                  <>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={previewProject.coverImage}
                      alt={`${previewProject.title} cover`}
                      className="aspect-video w-full object-cover"
                    />
                  </>
                ) : (
                  <div className="flex aspect-video items-center justify-center text-sm text-[#929292]">
                    Cover image preview
                  </div>
                )}
              </div>

              <div className={`mt-8 grid gap-8 ${
                previewMode === "mobile"
                  ? "grid-cols-1"
                  : "grid-cols-1 md:grid-cols-[1.4fr_0.8fr]"
              }`}>
                <div>
                  <h2 className="font-display text-2xl text-white">Overview</h2>
                  <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-[#929292]">
                    {previewProject.fullDescription || previewProject.shortDescription}
                  </p>
                  {previewProject.tags.length > 0 && (
                    <div className="mt-4 flex flex-wrap gap-2">
                      {previewProject.tags.map((tag) => (
                        <span
                          key={tag}
                          className="rounded-full border border-white/15 px-3 py-1 text-[10px] uppercase tracking-wider text-white/75"
                        >
                          #{tag}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {previewProject.results.length > 0 && (
                  <div className="rounded-2xl border border-white/10 p-4">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#E8272A]">
                      Highlights
                    </p>
                    <div className="mt-3 space-y-3">
                      {previewProject.results.map((result, index) => (
                        <div
                          key={`${result.label}-${index}`}
                          className="flex justify-between gap-3 border-b border-white/10 pb-2 text-sm last:border-0"
                        >
                          <span className="text-[#929292]">{result.label}</span>
                          <span className="text-white">{result.value}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {previewProject.videos && previewProject.videos.length > 0 && (
                <section className="mt-8">
                  <h2 className="font-display text-2xl text-white">Videos</h2>
                  <div className={`mt-4 grid gap-4 ${
                    previewMode === "mobile" ? "grid-cols-1" : "grid-cols-1 sm:grid-cols-2"
                  }`}>
                    {previewProject.videos.map((video, index) => (
                      <div
                        key={`${video.url}-${index}`}
                        className="overflow-hidden rounded-2xl border border-white/10 bg-[#191819]"
                      >
                        {(video.thumbnail || previewProject.coverImage) && (
                          <>
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={video.thumbnail || previewProject.coverImage}
                              alt={video.title || `Video ${index + 1} thumbnail`}
                              className={`w-full object-cover ${
                                video.aspectRatio === "9:16"
                                  ? "aspect-[9/16] max-h-[360px]"
                                  : video.aspectRatio === "1:1"
                                    ? "aspect-square"
                                    : "aspect-video"
                              }`}
                            />
                          </>
                        )}
                        <div className="p-3">
                          <p className="text-sm font-semibold text-white">
                            {video.title || `Video ${index + 1}`}
                          </p>
                          {video.duration && (
                            <p className="mt-1 text-xs text-[#929292]">
                              Duration: {video.duration}
                            </p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {previewProject.testimonial?.quote && (
                <blockquote className="mt-8 rounded-2xl border border-white/10 bg-white/[0.03] p-5">
                  <p className="text-lg leading-relaxed text-white">
                    &ldquo;{previewProject.testimonial.quote}&rdquo;
                  </p>
                  {(previewProject.testimonial.author || previewProject.testimonial.role) && (
                    <footer className="mt-3 text-xs text-[#929292]">
                      {[previewProject.testimonial.author, previewProject.testimonial.role]
                        .filter(Boolean)
                        .join(" · ")}
                    </footer>
                  )}
                </blockquote>
              )}

              <div className="mt-8 rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#929292]">
                  Search result preview
                </p>
                <p className="mt-2 truncate text-lg text-[#9ab4f5]">
                  {previewProject.seoTitle || previewProject.title}
                </p>
                <p className="mt-1 line-clamp-2 text-sm text-[#b8b8b8]">
                  {previewProject.seoDescription || previewProject.shortDescription}
                </p>
              </div>
            </article>
          </div>
        </div>
      )}
    </form>
  );
}
