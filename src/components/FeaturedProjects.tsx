"use client";

import React from "react";
import { motion } from "framer-motion";
import { Project } from "@/types/project";
import { useGlobal } from "@/components/GlobalContext";

interface FeaturedProjectsProps {
  projects: Project[];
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
          <div className="relative aspect-video w-full overflow-hidden bg-[#0F0E0F]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={project.coverImage}
              alt={project.title}
              className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.04]"
              loading="lazy"
              decoding="async"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0F0E0F]/70 via-[#0F0E0F]/10 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100"
            />
          </div>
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
