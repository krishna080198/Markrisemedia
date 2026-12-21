"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  ExternalLink,
  X,
  Calendar,
  Sparkles,
  Play,
} from "lucide-react";
import { Project, ProjectVideo } from "@/types/project";
import { parseVideoUrl } from "@/lib/video";
import { buildWhatsAppUrl } from "@/lib/brand";
import { useGlobal } from "./GlobalContext";

interface WorkDetailClientProps {
  project: Project;
  prevProject: Project | null;
  nextProject: Project | null;
}

function AnimatedResultValue({
  value,
  animate,
  reducedMotion,
}: {
  value: string;
  animate: boolean;
  reducedMotion: boolean;
}) {
  const resultRef = useRef<HTMLElement>(null);
  const [displayValue, setDisplayValue] = useState(value);

  useEffect(() => {
    const match =
      animate && !reducedMotion
        ? value.match(/^([^0-9]*)([\d,]+(?:\.\d+)?)(.*)$/)
        : null;
    if (!match) {
      setDisplayValue(value);
      return;
    }

    const target = Number(match[2].replace(/,/g, ""));
    if (!Number.isFinite(target) || target === 0) {
      setDisplayValue(value);
      return;
    }

    const decimals = Math.min((match[2].split(".")[1] || "").length, 20);
    let frame = 0;
    let observer: IntersectionObserver | null = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer?.disconnect();
        observer = null;

        const start = performance.now();
        const update = (now: number) => {
          const progress = Math.min((now - start) / 900, 1);
          const eased = 1 - Math.pow(1 - progress, 3);
          const formatted = new Intl.NumberFormat("en-US", {
            useGrouping: match[2].includes(","),
            minimumFractionDigits: decimals,
            maximumFractionDigits: decimals,
          }).format(target * eased);
          setDisplayValue(`${match[1]}${formatted}${match[3]}`);

          if (progress < 1) frame = requestAnimationFrame(update);
        };

        setDisplayValue(`${match[1]}0${match[3]}`);
        frame = requestAnimationFrame(update);
      },
      { threshold: 0.6 }
    );

    if (resultRef.current) observer.observe(resultRef.current);
    return () => {
      observer?.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [animate, reducedMotion, value]);

  return (
    <dd
      ref={resultRef}
      className="font-display text-xl text-white"
    >
      {displayValue}
    </dd>
  );
}

function VideoChoiceCard({
  video,
  index,
  projectTitle,
  fallbackThumbnail,
  onSelect,
}: {
  video: ProjectVideo;
  index: number;
  projectTitle: string;
  fallbackThumbnail: string;
  onSelect: () => void;
}) {
  const aspectClass =
    video.aspectRatio === "9:16"
      ? "aspect-[9/16]"
      : video.aspectRatio === "1:1"
        ? "aspect-square"
        : "aspect-video";
  const thumbnail = video.thumbnail || fallbackThumbnail;

  return (
    <button
      type="button"
      onClick={onSelect}
      aria-label={`Play ${video.title || `${projectTitle} video ${index + 1}`}`}
      className="group mx-auto block w-full max-w-[220px] overflow-hidden rounded-2xl border border-white/15 bg-[#0F0E0F] text-left transition-[border-color,opacity] hover:border-[#E8272A] md:opacity-70 md:hover:opacity-100"
    >
      <div className={`relative w-full bg-black ${aspectClass}`}>
        {thumbnail ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={thumbnail} alt="" className="h-full w-full object-cover" />
        ) : (
          <div className="h-full w-full bg-gradient-to-br from-[#5A1013] to-[#191819]" />
        )}
        <span className="absolute inset-0 flex items-center justify-center bg-black/25 transition-colors group-hover:bg-black/45">
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#E8272A] text-white">
            <Play className="ml-0.5 h-4 w-4 fill-current" />
          </span>
        </span>
      </div>
      <span className="block truncate px-3 py-2 font-display text-sm text-white">
        {video.title || `Video ${index + 1}`}
      </span>
    </button>
  );
}

function ProjectVideoShowcase({
  videos,
  projectTitle,
  fallbackThumbnail,
}: {
  videos: ProjectVideo[];
  projectTitle: string;
  fallbackThumbnail: string;
}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const activeVideo = videos[activeIndex];
  const parsed = parseVideoUrl(activeVideo.url);
  const thumbnail = activeVideo.thumbnail || fallbackThumbnail;
  const aspectClass =
    activeVideo.aspectRatio === "9:16"
      ? "aspect-[9/16]"
      : activeVideo.aspectRatio === "1:1"
        ? "aspect-square"
        : "aspect-video";
  const leftIndex =
    videos.length > 2
      ? (activeIndex - 1 + videos.length) % videos.length
      : videos.length === 2 && activeIndex === 1
        ? 0
        : null;
  const rightIndex =
    videos.length > 2
      ? (activeIndex + 1) % videos.length
      : videos.length === 2 && activeIndex === 0
        ? 1
        : null;
  const iframeUrl = parsed?.embedUrl
    ? `${parsed.embedUrl}${parsed.embedUrl.includes("?") ? "&" : "?"}autoplay=1`
    : null;
  const selectVideo = (index: number) => {
    setActiveIndex(index);
    setPlaying(true);
  };
  const sideVideos = [leftIndex, rightIndex].filter(
    (index): index is number => index !== null
  );

  return (
    <section className="mt-12">
      <div
        className={`grid items-center gap-4 md:gap-6 ${
          videos.length > 1
            ? "md:grid-cols-[minmax(0,0.8fr)_minmax(0,1.6fr)_minmax(0,0.8fr)]"
            : "md:grid-cols-1"
        }`}
      >
        {videos.length > 1 ? (
          <div className="hidden md:block">
            {leftIndex !== null ? (
              <VideoChoiceCard
                video={videos[leftIndex]}
                index={leftIndex}
                projectTitle={projectTitle}
                fallbackThumbnail={fallbackThumbnail}
                onSelect={() => selectVideo(leftIndex)}
              />
            ) : null}
          </div>
        ) : null}

        <div className="min-w-0">
          <div
            className={`relative mx-auto w-full overflow-hidden rounded-3xl border border-white/15 bg-black shadow-[0_30px_80px_rgba(90,16,19,0.35)] ${
              activeVideo.aspectRatio === "9:16"
                ? "max-w-[315px]"
                : activeVideo.aspectRatio === "1:1"
                  ? "max-w-[640px]"
                  : ""
            } ${aspectClass}`}
          >
            {playing && parsed?.kind === "direct" && parsed.embedUrl ? (
              <video
                src={parsed.embedUrl}
                controls
                autoPlay
                playsInline
                poster={thumbnail}
                className="h-full w-full object-contain"
              />
            ) : playing && iframeUrl ? (
              <iframe
                src={iframeUrl}
                title={activeVideo.title || projectTitle}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
                className="h-full w-full"
              />
            ) : parsed?.embedUrl ? (
              <button
                type="button"
                onClick={() => setPlaying(true)}
                aria-label={`Play ${activeVideo.title || projectTitle}`}
                className="group relative h-full w-full"
              >
                {thumbnail ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={thumbnail} alt="" className="h-full w-full object-cover" />
                ) : (
                  <div className="h-full w-full bg-gradient-to-br from-[#5A1013] to-[#191819]" />
                )}
                <span className="absolute inset-0 flex items-center justify-center bg-black/25 transition-colors group-hover:bg-black/45">
                  <span className="flex h-14 w-14 items-center justify-center rounded-full bg-[#E8272A] text-white">
                    <Play className="ml-1 h-5 w-5 fill-current" />
                  </span>
                </span>
              </button>
            ) : (
              <a
                href={parsed?.originalUrl || activeVideo.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group relative flex h-full w-full items-center justify-center"
              >
                {thumbnail && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={thumbnail}
                    alt=""
                    className="absolute inset-0 h-full w-full object-cover opacity-70"
                  />
                )}
                <span className="relative flex h-14 w-14 items-center justify-center rounded-full bg-[#E8272A] text-white">
                  <ExternalLink className="h-5 w-5" />
                </span>
              </a>
            )}
          </div>
          <div className="mt-3 text-center">
            <h2 className="font-display text-xl text-white">
              {activeVideo.title || `Video ${activeIndex + 1}`}
            </h2>
            {activeVideo.duration && (
              <p className="mt-1 text-xs text-[#929292]">
                Duration: {activeVideo.duration}
              </p>
            )}
          </div>
        </div>

        {videos.length > 1 ? (
          <div className="hidden md:block">
            {rightIndex !== null ? (
              <VideoChoiceCard
                video={videos[rightIndex]}
                index={rightIndex}
                projectTitle={projectTitle}
                fallbackThumbnail={fallbackThumbnail}
                onSelect={() => selectVideo(rightIndex)}
              />
            ) : null}
          </div>
        ) : null}
      </div>

      {sideVideos.length > 0 && (
        <div className="mt-4 flex gap-3 overflow-x-auto pb-2 md:hidden">
          {sideVideos.map((index) => (
            <VideoChoiceCard
              key={`${videos[index].url}-${index}`}
              video={videos[index]}
              index={index}
              projectTitle={projectTitle}
              fallbackThumbnail={fallbackThumbnail}
              onSelect={() => selectVideo(index)}
            />
          ))}
        </div>
      )}
    </section>
  );
}

export function WorkDetailClient({
  project,
  prevProject,
  nextProject,
}: WorkDetailClientProps) {
  const { navigateWithTransition, reducedMotion } = useGlobal();
  const [lightboxImg, setLightboxImg] = useState<string | null>(null);
  const storedVideos = project.videos?.filter((item) => item.url.trim()) ?? [];
  const projectVideos: ProjectVideo[] =
    storedVideos.length > 0
      ? storedVideos
      : project.videoUrl
        ? [{
            title: "Featured video",
            url: project.videoUrl,
            platform: "Auto",
            aspectRatio: project.category === "Reel/Edit" ? "9:16" : "16:9",
            duration: "",
            thumbnail: "",
          }]
        : [];
  const primaryVideo = projectVideos[0];
  const galleryItems =
    project.gallery && project.gallery.length > 0
      ? project.gallery
      : [project.coverImage];

  return (
    <div className="relative pt-28 sm:pt-36">
      <article className="mx-auto max-w-[1280px] px-4 pb-28 sm:px-8 lg:px-12">
        <Link
          href="/work"
          onClick={(e) => {
            e.preventDefault();
            navigateWithTransition("/work");
          }}
          className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.22em] text-[#929292] transition-colors hover:text-[#E8272A]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Work
        </Link>

        <header className="mt-8">
          <div className="flex flex-wrap items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.24em]">
            <span className="rounded-full bg-gradient-to-r from-[#5A1013] to-[#E8272A] px-3.5 py-1 text-white">
              {project.category}
            </span>
            {project.isSample && (
              <span className="rounded-full border border-[#E8272A]/60 bg-[#5A1013]/40 px-3.5 py-1 text-white">
                Concept
              </span>
            )}
            <span className="inline-flex items-center gap-1.5 text-[#929292]">
              <Calendar className="h-3.5 w-3.5 text-[#E8272A]" />
              {project.date}
            </span>
          </div>

          <h1 className="font-display text-hero mt-5 text-white">
            {project.title}
          </h1>

          <p className="mt-5 max-w-3xl text-lg font-light leading-relaxed text-white/85">
            {project.shortDescription}
          </p>
        </header>

        {/* Hero Media */}
        {primaryVideo ? (
          <ProjectVideoShowcase
            videos={projectVideos}
            projectTitle={project.title}
            fallbackThumbnail={project.coverImage}
          />
        ) : (
          <div className="mt-12 overflow-hidden rounded-3xl border border-white/15 bg-[#0F0E0F] shadow-[0_30px_80px_rgba(90,16,19,0.35)]">
            <button
              type="button"
              onClick={() => setLightboxImg(project.coverImage)}
              data-cursor="view"
              className="block w-full overflow-hidden"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={project.coverImage}
                alt={project.title}
                className="aspect-video w-full object-cover transition-transform duration-700 hover:scale-[1.03]"
              />
            </button>
          </div>
        )}

        {/* Meta + Description + Results */}
        <div className="mt-14 grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-7">
            <h2 className="font-display text-3xl text-white">Overview</h2>
            <p className="whitespace-pre-line text-base font-light leading-relaxed text-[#929292]">
              {project.fullDescription || project.shortDescription}
            </p>

            {project.tags.length > 0 && (
              <div className="flex flex-wrap gap-2 pt-2">
                {project.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full border border-white/15 bg-[#0F0E0F]/70 px-3.5 py-1.5 text-[11px] uppercase tracking-[0.2em] text-white/85"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            )}
          </div>

          <aside className="space-y-5 lg:col-span-5">
            {project.client && (
              <div className="glass-panel rounded-2xl p-5">
                <p className="text-[10px] font-semibold uppercase tracking-[0.26em] text-[#E8272A]">
                  Client
                </p>
                <p className="mt-1 font-display text-2xl text-white">
                  {project.client}
                </p>
              </div>
            )}

            {project.results.length > 0 && (
              <div className="glass-panel rounded-2xl p-5">
                <p className="text-[10px] font-semibold uppercase tracking-[0.26em] text-[#E8272A]">
                  Highlights
                </p>
                <dl className="mt-4 space-y-3">
                  {project.results.map((r, i) => (
                    <div
                      key={`${r.label}-${i}`}
                      className="flex items-center justify-between border-b border-white/10 pb-2.5 last:border-b-0 last:pb-0"
                    >
                      <dt className="text-xs uppercase tracking-[0.18em] text-[#929292]">
                        {r.label}
                      </dt>
                      <AnimatedResultValue
                        value={r.value}
                        animate={!project.isSample}
                        reducedMotion={reducedMotion}
                      />
                    </div>
                  ))}
                </dl>
              </div>
            )}

            <a
              href={buildWhatsAppUrl(
                `Hi Markrise Media! I saw "${project.title}" and want to discuss a similar project.`
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="cta-interactive flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#5A1013] to-[#E8272A] px-6 py-4 text-xs font-semibold uppercase tracking-[0.2em] text-white"
            >
              <Sparkles className="h-4 w-4" />
              Request Something Similar
            </a>
          </aside>
        </div>

        {project.testimonial?.quote && (
          <blockquote className="mt-14 rounded-3xl border border-white/10 bg-white/[0.03] p-6 sm:p-9">
            <p className="text-[10px] font-semibold uppercase tracking-[0.26em] text-[#E8272A]">
              Client words
            </p>
            <p className="mt-4 max-w-4xl font-display text-2xl leading-relaxed text-white sm:text-3xl">
              &ldquo;{project.testimonial.quote}&rdquo;
            </p>
            {(project.testimonial.author || project.testimonial.role) && (
              <footer className="mt-5 text-xs uppercase tracking-[0.18em] text-[#929292]">
                {[project.testimonial.author, project.testimonial.role]
                  .filter(Boolean)
                  .join(" · ")}
              </footer>
            )}
          </blockquote>
        )}

        {/* Multi-image Gallery */}
        {project.gallery.length > 0 && (
          <section className="mt-16">
            <h2 className="font-display text-3xl text-white">Gallery</h2>
            <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2">
              {galleryItems.map((img, i) => (
                <motion.button
                  key={`${img}-${i}`}
                  type="button"
                  onClick={() => setLightboxImg(img)}
                  data-cursor="view"
                  initial={reducedMotion ? false : { opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{
                    duration: reducedMotion ? 0 : 0.4,
                    delay: reducedMotion ? 0 : Math.min(i, 3) * 0.07,
                  }}
                  className="group overflow-hidden rounded-2xl border border-white/15 bg-[#0F0E0F] transition-colors hover:border-[#E8272A]"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={img}
                    alt={`${project.title} gallery ${i + 1}`}
                    className="aspect-video w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </motion.button>
              ))}
            </div>
          </section>
        )}

        {/* Prev / Next Navigation */}
        <nav className="mt-20 grid grid-cols-1 gap-4 border-t border-white/10 pt-10 sm:grid-cols-2">
          {prevProject ? (
            <a
              href={`/work/${prevProject.slug}`}
              onClick={(e) => {
                e.preventDefault();
                navigateWithTransition(`/work/${prevProject.slug}`);
              }}
              className="glass-panel group rounded-2xl p-6 transition-colors hover:border-[#E8272A]"
            >
              <span className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.24em] text-[#929292]">
                <ArrowLeft className="h-3.5 w-3.5 text-[#E8272A]" />
                Previous
              </span>
              <p className="mt-2 font-display text-2xl text-white group-hover:text-[#E8272A]">
                {prevProject.title}
              </p>
            </a>
          ) : (
            <div />
          )}

          {nextProject && (
            <a
              href={`/work/${nextProject.slug}`}
              onClick={(e) => {
                e.preventDefault();
                navigateWithTransition(`/work/${nextProject.slug}`);
              }}
              className="glass-panel group rounded-2xl p-6 text-left transition-colors hover:border-[#E8272A] sm:text-right"
            >
              <span className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.24em] text-[#929292]">
                Next
                <ArrowRight className="h-3.5 w-3.5 text-[#E8272A]" />
              </span>
              <p className="mt-2 font-display text-2xl text-white group-hover:text-[#E8272A]">
                {nextProject.title}
              </p>
            </a>
          )}
        </nav>
      </article>

      {/* Lightbox */}
      <AnimatePresence>
        {lightboxImg && (
          <motion.div
            role="dialog"
            aria-label="Image preview"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightboxImg(null)}
            className="fixed inset-0 z-[140] flex items-center justify-center bg-[#0F0E0F]/95 p-4 backdrop-blur-xl"
          >
            <button
              type="button"
              onClick={() => setLightboxImg(null)}
              aria-label="Close preview"
              className="absolute right-6 top-6 flex h-11 w-11 items-center justify-center rounded-full border border-white/20 text-white hover:border-[#E8272A]"
            >
              <X className="h-5 w-5" />
            </button>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={lightboxImg}
              alt={project.title}
              onClick={(e) => e.stopPropagation()}
              className="max-h-[88vh] max-w-[92vw] rounded-2xl border border-white/15 object-contain"
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
