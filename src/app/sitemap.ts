
import type { MetadataRoute } from "next";
import { getPublishedProjects } from "@/lib/projects";

export const dynamic = "force-dynamic";

const BASE_URL = "https://markrisemedia.vercel.app";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: BASE_URL,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${BASE_URL}/services`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: `${BASE_URL}/work`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: `${BASE_URL}/about`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: `${BASE_URL}/contact`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.8,
    },
  ];

  try {
    const projects = await getPublishedProjects();

    const projectRoutes: MetadataRoute.Sitemap = projects
      .filter((project) => project.slug)
      .map((project) => ({
        url: `${BASE_URL}/work/${project.slug}`,
        lastModified: project.date
          ? new Date(project.date)
          : new Date(),
        changeFrequency: "monthly",
        priority: 0.7,
      }));

    return [...staticRoutes, ...projectRoutes];
  } catch (error) {
    console.error("Sitemap project fetch failed:", error);
    return staticRoutes;
  }
}
