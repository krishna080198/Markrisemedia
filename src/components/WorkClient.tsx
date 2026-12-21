"use client";

import React, { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Play } from "lucide-react";
import {
  CATEGORY_FILTER_LABELS,
  Project,
  ProjectCategory,
} from "@/types/project";
import { SplitReveal } from "./SplitReveal";
import { useGlobal } from "./GlobalContext";

const FILTERS: ("All" | ProjectCategory)[] = [
  "All",
  "Ad Campaign",
  "Reel/Edit",
  "Long-form Film",
  "Digital Design",
];

export function WorkClient({ projects }: { projects: Project[] }) {
  const { navigateWithTransition, reducedMotion } = useGlobal();
  const [filter, setFilter] = useState<"All" | ProjectCategory>("All");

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
              Explore campaigns, short-form films, and visual identities
              created to help ambitious brands stand out and grow.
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

        <div className="mt-14 grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence mode="popLayout">
            {filtered.map((project, index) => (
              <motion.article
                key={project.id}
                layout
                initial={reducedMotion ? false : { opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{
                  duration: reducedMotion ? 0 : 0.45,
                  delay: reducedMotion ? 0 : Math.min(index, 4) * 0.07,
                }}
                exit={reducedMotion ? undefined : { opacity: 0, scale: 0.98 }}
                className="group overflow-hidden rounded-2xl border border-white/15 bg-[#0F0E0F] transition-[border-color,box-shadow] duration-300 hover:border-[#E8272A]/50 hover:shadow-[0_0_28px_rgba(232,39,42,0.14)]"
              >
                <a
                  href={`/work/${project.slug}`}
                  onClick={(event) => {
                    event.preventDefault();
                    navigateWithTransition(`/work/${project.slug}`);
                  }}
                  className="block h-full"
                >
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#0F0E0F]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={project.coverImage}
                      alt={project.title}
                      className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.04]"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0F0E0F]/70 via-[#0F0E0F]/10 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                    />
                    {(project.videos?.some((video) => video.url.trim()) ||
                      project.videoUrl) && (
                      <span className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-[#0F0E0F]/80 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-white backdrop-blur-sm">
                        <Play className="h-3 w-3 fill-current text-[#E8272A]" />
                        Watch
                      </span>
                    )}
                  </div>
                  <div className="p-6">
                    <div className="flex flex-wrap items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.2em]">
                      <span className="text-[#E8272A]">{project.category}</span>
                      {project.isSample && (
                        <span className="rounded-full border border-[#E8272A]/50 bg-[#5A1013]/40 px-2 py-0.5 text-white">
                          Concept
                        </span>
                      )}
                    </div>
                    <div className="mt-2 flex items-start justify-between gap-4">
                      <h2 className="font-display text-2xl text-white sm:text-3xl">
                        {project.title}
                      </h2>
                      <ArrowUpRight className="mt-1 h-5 w-5 shrink-0 text-[#929292] transition-[transform,color] duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#E8272A]" />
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
            ))}
          </AnimatePresence>
        </div>

        {filtered.length === 0 && (
          <div className="glass-panel mt-12 rounded-2xl p-12 text-center">
            <p className="font-display text-2xl text-white">
              No projects in this category yet.
            </p>
            <p className="mt-2 text-sm text-[#929292]">
              We&rsquo;re building out this collection. Explore another
              category or get in touch to talk about your next project.
            </p>
          </div>
        )}
      </section>
    </div>
  );
}
