"use client";

import React, { useEffect, useRef, useState } from "react";
import { Play } from "lucide-react";
import { Project } from "@/types/project";
import { parseVideoUrl } from "@/lib/video";

export function ProjectCardMedia({
  project,
  reducedMotion,
  layout = "featured",
}: {
  project: Project;
  reducedMotion: boolean;
  layout?: "featured" | "work";
}) {
  const mediaRef = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(false);
  const featuredVideo = project.videos?.find((item) => item.url.trim());
  const videoUrl = featuredVideo?.url || project.videoUrl;
  const videoThumbnail = featuredVideo?.thumbnail || project.coverImage;
  const aspectRatio =
    featuredVideo?.aspectRatio ??
    (project.category === "Reel/Edit" ? "9:16" : "16:9");
  const aspectClass =
    layout === "work"
      ? "aspect-[16/10]"
      : aspectRatio === "9:16"
        ? "aspect-[9/16] max-h-[560px]"
        : aspectRatio === "1:1"
          ? "aspect-square"
          : "aspect-video";
  const video = parseVideoUrl(videoUrl);
  const canEmbed = Boolean(video?.embedUrl && video.kind !== "external");

  useEffect(() => {
    const element = mediaRef.current;
    if (reducedMotion || !canEmbed || !element) return;

    const observer = new IntersectionObserver(
      ([entry]) =>
        setIsVisible(entry.isIntersecting && entry.intersectionRatio >= 0.5),
      { threshold: 0.5 }
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [canEmbed, reducedMotion]);

  let autoplayEmbedUrl: string | null = null;
  if (
    isVisible &&
    !reducedMotion &&
    video?.embedUrl &&
    video.kind !== "direct" &&
    video.kind !== "external"
  ) {
    const embedUrl = new URL(video.embedUrl);
    embedUrl.searchParams.set("autoplay", "1");
    embedUrl.searchParams.set("mute", "1");
    embedUrl.searchParams.set("playsinline", "1");
    if (video.kind === "youtube") {
      embedUrl.searchParams.set("controls", "0");
      embedUrl.searchParams.set("loop", "1");
      embedUrl.searchParams.set(
        "playlist",
        embedUrl.pathname.split("/").pop() || ""
      );
    } else if (video.kind === "vimeo") {
      embedUrl.searchParams.set("loop", "1");
      embedUrl.searchParams.set("background", "1");
    } else if (video.kind === "drive") {
      embedUrl.searchParams.set("loop", "1");
    }
    autoplayEmbedUrl = embedUrl.toString();
  }

  const autoplay = isVisible && !reducedMotion;

  return (
    <div
      ref={mediaRef}
      className={`group relative w-full overflow-hidden bg-[#0F0E0F] ${aspectClass}`}
    >
      {autoplay && video?.kind === "direct" && video.embedUrl ? (
        <video
          src={video.embedUrl}
          autoPlay
          muted
          loop
          playsInline
          preload="none"
          poster={videoThumbnail}
          aria-hidden="true"
          className="pointer-events-none h-full w-full object-cover"
        />
      ) : autoplayEmbedUrl ? (
        <iframe
          src={autoplayEmbedUrl}
          title={`${project.title} video preview`}
          allow="autoplay; fullscreen; picture-in-picture; encrypted-media"
          allowFullScreen
          loading="lazy"
          tabIndex={-1}
          aria-hidden="true"
          className="pointer-events-none h-full w-full border-0"
        />
      ) : (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={videoThumbnail}
          alt={project.title}
          className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.04]"
          loading="lazy"
          decoding="async"
        />
      )}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0F0E0F]/70 via-[#0F0E0F]/10 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100"
      />
      {videoUrl && (
        <span className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-[#0F0E0F]/80 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-white backdrop-blur-sm">
          <Play className="h-3 w-3 fill-current text-[#E8272A]" />
          Watch
        </span>
      )}
    </div>
  );
}
