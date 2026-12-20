"use client";

import React, { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowUpRight, Play } from "lucide-react";
import {
  CATEGORY_FILTER_LABELS,
  Project,
  ProjectCategory,
} from "@/types/project";
import { SplitReveal } from "./SplitReveal";
import { useGlobal } from "./GlobalContext";
import { parseVideoUrl } from "@/lib/video";

const FILTERS: ("All" | ProjectCategory)[] = [
  "All",
  "Ad Campaign",
  "Reel/Edit",
  "Digital Design",
];

export function WorkClient({ projects }: { projects: Project[] }) {
  const { navigateWithTransition } = useGlobal();
  const [filter, setFilter] = useState<"All" | ProjectCategory>("All");
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    if (filter === "All") return projects;
    return projects.filter((p) => p.category === filter);
  }, [filter, projects]);

  return (
    <div className="relative pt-28 sm:pt-36">
      <section className="mx-auto max-w-[1440px] px-4 pb-28 sm:px-8 lg:px-12">
        <div className="flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-end">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.34em] text-[#E8272A]">
              Portfolio Archive
            </p>
            <SplitReveal
              text="SELECTED WORK"
              as="h1"
              className="font-display text-hero mt-3 text-white"
            />
            <p className="mt-4 max-w-xl text-sm font-light leading-relaxed text-[#929292] sm:text-base">
              Browse campaigns, short-form reels, and digital design systems.
              Entries currently marked &ldquo;Sample project&rdquo; are
              placeholders you can replace anytime inside{" "}
              <a
                href="/admin"
                onClick={(e) => {
                  e.preventDefault();
                  navigateWithTransition("/admin");
                }}
                className="text-[#E8272A] underline underline-offset-4"
              >
                /admin
              </a>
              .
            </p>
          </div>

          {/* Filter Pills */}
          <div
            role="tablist"
            aria-label="Filter projects by category"
            className="flex flex-wrap gap-2"
          >
            {FILTERS.map((cat) => {
              const active = filter === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setFilter(cat)}
                  className={`rounded-full px-5 py-2.5 text-[11px] font-semibold uppercase tracking-[0.2em] transition-all ${
                    active
                      ? "bg-gradient-to-r from-[#5A1013] to-[#E8272A] text-white shadow-[0_0_24px_rgba(232,39,42,0.4)]"
                      : "border border-white/15 bg-[#0F0E0F]/70 text-[#929292] hover:border-[#E8272A]/60 hover:text-white"
                  }`}
                >
                  {CATEGORY_FILTER_LABELS[cat]}
                </button>
              );
            })}
          </div>
        </div>

        {/* 3D Tilt Masonry-style Grid */}
        <motion.div
          layout
          className="mt-14 grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3"
        >
          <AnimatePresence mode="popLayout">
            {filtered.map((project, idx) => {
              const videoInfo = parseVideoUrl(project.videoUrl);
              const isDirectVideo = videoInfo?.kind === "direct";
              const isHovered = hoveredId === project.id;
              const isTall = idx % 4 === 1;

              return (
                <motion.article
                  key={project.id}
                  layout
                  initial={{ opacity: 0, y: 24, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.92 }}
                  transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                  onMouseEnter={() => setHoveredId(project.id)}
                  onMouseLeave={() => setHoveredId(null)}
                  className={`perspective-1200 ${
                    isTall ? "lg:translate-y-4" : ""
                  }`}
                >
                  <a
                    href={`/work/${project.slug}`}
                    onClick={(e) => {
                      e.preventDefault();
                      navigateWithTransition(`/work/${project.slug}`);
                    }}
                    data-cursor={project.videoUrl ? "play" : "view"}
                    className="group relative block overflow-hidden rounded-2xl border border-white/15 bg-[#0F0E0F]/80 backdrop-blur-xl transition-all duration-300 hover:-translate-y-1.5 hover:border-[#E8272A]/75 hover:shadow-[0_24px_60px_rgba(90,16,19,0.45)]"
                  >
                    <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#0F0E0F]">
                      {isDirectVideo && isHovered && videoInfo?.embedUrl ? (
                        <video
                          src={videoInfo.embedUrl}
                          autoPlay
                          muted
                          loop
                          playsInline
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        /* eslint-disable-next-line @next/next/no-img-element */
                        <img
                          src={project.coverImage}
                          alt={project.title}
                          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
                        />
                      )}

                      {/* Subtle crimson RGB-split overlay on hover */}
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0F0E0F] via-[#5A1013]/10 to-transparent opacity-70 transition-opacity group-hover:opacity-45"
                      />

                      <div className="absolute left-4 top-4 flex flex-wrap gap-2">
                        <span className="rounded-full border border-white/20 bg-[#0F0E0F]/80 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-white backdrop-blur-md">
                          {project.category}
                        </span>
                        {project.isSample && (
                          <span className="rounded-full border border-[#E8272A]/60 bg-[#5A1013]/80 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-white backdrop-blur-md">
                            Sample project
                          </span>
                        )}
                      </div>

                      {project.videoUrl && (
                        <span className="absolute bottom-4 right-4 flex h-10 w-10 items-center justify-center rounded-full border border-[#E8272A] bg-[#0F0E0F]/80 text-white">
                          <Play className="h-4 w-4 fill-current text-[#E8272A]" />
                        </span>
                      )}
                    </div>

                    <div className="p-6">
                      <div className="flex items-start justify-between gap-4">
                        <h2 className="font-display text-2xl text-white transition-colors group-hover:text-[#E8272A] sm:text-3xl">
                          {project.title}
                        </h2>
                        <ArrowUpRight className="mt-1 h-5 w-5 shrink-0 text-[#929292] transition-all group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#E8272A]" />
                      </div>
                      <p className="mt-2 line-clamp-2 text-sm font-light text-[#929292]">
                        {project.shortDescription}
                      </p>
                      {project.tags.length > 0 && (
                        <div className="mt-4 flex flex-wrap gap-1.5">
                          {project.tags.slice(0, 3).map((tag) => (
                            <span
                              key={tag}
                              className="rounded-full border border-white/10 px-2.5 py-0.5 text-[10px] uppercase tracking-wider text-[#929292]"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </a>
                </motion.article>
              );
            })}
          </AnimatePresence>
        </motion.div>

        {filtered.length === 0 && (
          <div className="glass-panel mt-12 rounded-2xl p-12 text-center">
            <p className="font-display text-2xl text-white">
              No projects in this category yet.
            </p>
            <p className="mt-2 text-sm text-[#929292]">
              Add your first project inside the /admin panel.
            </p>
          </div>
        )}
      </section>
    </div>
  );
}
