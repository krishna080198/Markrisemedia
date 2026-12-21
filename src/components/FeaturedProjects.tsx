"use client";

import React from "react";
import { motion } from "framer-motion";
import { Project, ProjectCategory } from "@/types/project";
import { useGlobal } from "@/components/GlobalContext";
import { ProjectCardMedia } from "./ProjectCardMedia";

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
                <ProjectCardMedia
                  project={project}
                  reducedMotion={reducedMotion}
                />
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
