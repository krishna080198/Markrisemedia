"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Play } from "lucide-react";
import { Project } from "@/types/project";
import { useGlobal } from "@/components/GlobalContext";
import { parseVideoUrl } from "@/lib/video";

interface FeaturedProjectsProps {
  projects: Project[];
}

function FeaturedMedia({
  project,
  reducedMotion,
}: {
  project: Project;
  reducedMotion: boolean;
}) {
  const mediaRef = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(false);
  const videoUrl =
    project.videos?.find((item) => item.url.trim())?.url || project.videoUrl;
  const videoThumbnail =
    project.videos?.find((item) => item.url.trim())?.thumbnail ||
    project.coverImage;
  const video = parseVideoUrl(videoUrl);
  const canAutoplay =
    video?.kind === "direct" ||
    video?.kind === "youtube" ||
    video?.kind === "vimeo";

  useEffect(() => {
    const element = mediaRef.current;
    if (reducedMotion || !canAutoplay || !element) return;

    const observer = new IntersectionObserver(
      ([entry]) => setIsVisible(entry.isIntersecting),
      { rootMargin: "80px", threshold: 0.1 }
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [canAutoplay, reducedMotion]);

  let autoplayEmbedUrl: string | null = null;
  if (
    isVisible &&
    video?.embedUrl &&
    (video.kind === "youtube" || video.kind === "vimeo")
  ) {
    const embedUrl = new URL(video.embedUrl);
    embedUrl.searchParams.set("autoplay", "1");
    embedUrl.searchParams.set("mute", "1");
    embedUrl.searchParams.set("playsinline", "1");
    if (video.kind === "youtube") {
      embedUrl.searchParams.set("controls", "0");
      embedUrl.searchParams.set(
        "loop",
        "1"
      );
      embedUrl.searchParams.set(
        "playlist",
        embedUrl.pathname.split("/").pop() || ""
      );
    } else {
      embedUrl.searchParams.set("loop", "1");
      embedUrl.searchParams.set("background", "1");
    }
    autoplayEmbedUrl = embedUrl.toString();
  }

  const autoplay = isVisible && !reducedMotion;

  return (
    <div
      ref={mediaRef}
      className="relative aspect-video w-full overflow-hidden bg-[#0F0E0F]"
    >
      {autoplay && video?.kind === "direct" && video.embedUrl ? (
        <video
          src={video.embedUrl}
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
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

export function FeaturedProjects({ projects }: FeaturedProjectsProps) {
  const { navigateWithTransition, reducedMotion } = useGlobal();

  if (projects.length === 0) return null;

  return (
    <div className="mx-auto grid max-w-6xl grid-cols-1 gap-6 px-4 sm:grid-cols-2 lg:grid-cols-3">
      {projects.slice(0, 6).map((project, index) => (
        <motion.a
          key={project.id}
          href={`/work/${project.slug}`}
          initial={reducedMotion ? false : { opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{
            duration: reducedMotion ? 0 : 0.45,
            delay: reducedMotion ? 0 : Math.min(index, 4) * 0.07,
          }}
          onClick={(event) => {
            event.preventDefault();
            navigateWithTransition(`/work/${project.slug}`);
          }}
          className="group overflow-hidden rounded-2xl border border-white/15 bg-[#0F0E0F] transition-[border-color,box-shadow] duration-300 hover:border-[#E8272A]/50 hover:shadow-[0_0_28px_rgba(232,39,42,0.14)]"
        >
          <FeaturedMedia project={project} reducedMotion={reducedMotion} />
          <div className="p-5">
            <p className="text-[10px] uppercase tracking-[0.22em] text-[#E8272A]">
              {project.category}
            </p>
            <h3 className="mt-1 font-display text-xl text-white">
              {project.title}
            </h3>
            <p className="mt-2 line-clamp-2 text-sm font-light text-[#929292]">
              {project.shortDescription}
            </p>
          </div>
        </motion.a>
      ))}
    </div>
  );
}
