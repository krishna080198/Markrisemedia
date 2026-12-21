import React from "react";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getPublishedProjects, getProjectBySlug } from "@/lib/projects";
import { WorkDetailClient } from "@/components/WorkDetailClient";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);
  if (!project) return { title: "Project Not Found" };
  const seoTitle = project.seoTitle?.trim() || project.title;
  const seoDescription =
    project.seoDescription?.trim() || project.shortDescription;
  const socialImage = project.socialImage || project.coverImage;
  return {
    title: seoTitle,
    description: seoDescription,
    openGraph: {
      title: `${seoTitle} | Markrise Media`,
      description: seoDescription,
      images: socialImage ? [{ url: socialImage }] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title: seoTitle,
      description: seoDescription,
      images: socialImage ? [socialImage] : undefined,
    },
  };
}

export default async function WorkDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const all = await getPublishedProjects();
  const idx = all.findIndex((p) => p.slug === slug);
  if (idx === -1) notFound();

  const project = all[idx];
  const prevProject = all.length > 1 ? all[(idx - 1 + all.length) % all.length] : null;
  const nextProject = all.length > 1 ? all[(idx + 1) % all.length] : null;

  return (
    <WorkDetailClient
      project={project}
      prevProject={prevProject}
      nextProject={nextProject}
    />
  );
}
