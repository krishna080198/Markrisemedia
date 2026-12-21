"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Play } from "lucide-react";
import { Project, ProjectCategory } from "@/types/project";
import { useGlobal } from "@/components/GlobalContext";
import { parseVideoUrl } from "@/lib/video";

interface FeaturedProjectsProps {
  projects: Project[];
}

const FEATURED_GROUPS: {
  category: ProjectCategory;
  title: string;
  description: string;
}[] = [
  {
    category: "Ad Campaign",
    title: "Performance Campaigns",
    description: "Paid media built to turn attention into enquiries.",
  },
  {
    category: "Reel/Edit",
    title: "Reels & Edits",
    description: "Short-form stories, edits, and social-first video.",
  },
  {
    category: "Long-form Film",
    title: "Long-form Films",
    description: "Brand films and longer stories, produced in-house.",
  },
  {
    category: "Digital Design",
    title: "Digital Design",
    description: "Visual systems and campaign creative for every screen.",
  },
];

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
  const featuredVideo = project.videos?.find((item) => item.url.trim());
  const videoThumbnail = featuredVideo?.thumbnail || project.coverImage;
  const aspectRatio =
    featuredVideo?.aspectRatio ??
    (project.category === "Reel/Edit" ? "9:16" : "16:9");
  const aspectClass =
    aspectRatio === "9:16"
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
      ([entry]) => setIsVisible(entry.isIntersecting),
      { rootMargin: "80px", threshold: 0.1 }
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
      embedUrl.searchParams.set(
        "loop",
        "1"
      );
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
      className={`relative w-full overflow-hidden bg-[#0F0E0F] ${aspectClass}`}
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

  const groups = FEATURED_GROUPS.map((group) => ({
    ...group,
    projects: projects
      .filter((project) => project.category === group.category)
      .sort((a, b) => a.order - b.order)
      .slice(0, 3),
  })).filter((group) => group.projects.length > 0);

  if (groups.length === 0) return null;

  return (
    <div className="mx-auto max-w-[1440px] space-y-16 px-4 sm:px-8 lg:px-12">
      {groups.map((group) => (
        <section key={group.category} aria-labelledby={`featured-${group.category}`}>
          <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[#E8272A]">
                {group.category}
              </p>
              <h3
                id={`featured-${group.category}`}
                className="mt-1 font-display text-3xl text-white sm:text-4xl"
              >
                {group.title}
              </h3>
              <p className="mt-2 text-sm font-light text-[#929292]">
                {group.description}
              </p>
            </div>
            <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#929292]">
              {group.projects.length} / 3 selected
            </span>
          </div>

          <div className="grid grid-cols-1 items-start gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {group.projects.map((project, index) => (
              <motion.a
                key={project.id}
                href={`/work/${project.slug}`}
                initial={reducedMotion ? false : { opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{
                  duration: reducedMotion ? 0 : 0.45,
                  delay: reducedMotion ? 0 : Math.min(index, 2) * 0.07,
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
                  <h4 className="mt-1 font-display text-xl text-white">
                    {project.title}
                  </h4>
                  <p className="mt-2 line-clamp-2 text-sm font-light text-[#929292]">
                    {project.shortDescription}
                  </p>
                </div>
              </motion.a>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
