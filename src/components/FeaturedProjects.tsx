"use client";

import React from "react";
import { Project } from "@/types/project";
import { useGlobal } from "@/components/GlobalContext";

interface FeaturedProjectsProps {
  projects: Project[];
}

export function FeaturedProjects({ projects }: FeaturedProjectsProps) {
  const { navigateWithTransition } = useGlobal();

  if (projects.length === 0) return null;

  return (
    <div className="mx-auto grid max-w-6xl grid-cols-1 gap-6 px-4 sm:grid-cols-2 lg:grid-cols-3">
      {projects.slice(0, 6).map((project) => (
        <a
          key={project.id}
          href={`/work/${project.slug}`}
          onClick={(event) => {
            event.preventDefault();
            navigateWithTransition(`/work/${project.slug}`);
          }}
          className="overflow-hidden rounded-2xl border border-white/15 bg-[#0F0E0F]"
        >
          <div className="aspect-video w-full overflow-hidden bg-[#0F0E0F]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={project.coverImage}
              alt={project.title}
              className="h-full w-full object-cover"
              loading="lazy"
              decoding="async"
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
        </a>
      ))}
    </div>
  );
}
