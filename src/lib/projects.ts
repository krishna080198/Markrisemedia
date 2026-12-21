import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import {
  Project,
  ProjectCategory,
  ProjectVideo,
  VideoAspectRatio,
  VideoPlatform,
} from "@/types/project";
import { getSupabaseServerClient } from "./supabase";

const PROJECTS_FILE = path.join(process.cwd(), "content", "projects.json");

function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function normalizeProjectVideos(
  value: unknown,
  legacyVideoUrl = "",
  legacyAspectRatio: VideoAspectRatio = "16:9"
): ProjectVideo[] {
  const mapped = Array.isArray(value)
    ? value.flatMap((item) => {
        if (!item || typeof item !== "object") return [];
        const row = item as Record<string, unknown>;
        if (typeof row.url !== "string" || !row.url.trim()) return [];
        const aspectRatio: VideoAspectRatio =
          row.aspectRatio === "9:16" || row.aspectRatio === "1:1"
            ? row.aspectRatio
            : "16:9";
        const platforms: VideoPlatform[] = [
          "Auto",
          "YouTube",
          "Vimeo",
          "Instagram",
          "Google Drive",
          "Direct file",
          "Other",
        ];
        const platform =
          typeof row.platform === "string"
            ? platforms.find((candidate) => candidate === row.platform) ?? "Auto"
            : "Auto";
        return [{
          title: typeof row.title === "string" ? row.title : "",
          url: row.url.trim(),
          platform,
          aspectRatio,
          duration: typeof row.duration === "string" ? row.duration : "",
          thumbnail: typeof row.thumbnail === "string" ? row.thumbnail : "",
        }];
      })
    : [];
  if (mapped.length > 0 || !legacyVideoUrl) return mapped;
  return [
    {
      title: "Featured video",
      url: legacyVideoUrl,
      platform: "Auto",
      aspectRatio: legacyAspectRatio,
      duration: "",
      thumbnail: "",
    },
  ];
}

function mapSupabaseRow(row: Record<string, unknown>): Project {
  const videoUrl = row.video_url ? String(row.video_url) : "";
  const videos = normalizeProjectVideos(
    row.videos,
    videoUrl,
    row.category === "Reel/Edit" ? "9:16" : "16:9"
  );
  const testimonialQuote = String(row.testimonial_quote ?? "");
  return {
    id: String(row.id),
    title: String(row.title ?? ""),
    slug: String(row.slug ?? ""),
    category: (row.category as ProjectCategory) ?? "Ad Campaign",
    client: row.client ? String(row.client) : "",
    shortDescription: String(row.short_description ?? row.shortDescription ?? ""),
    fullDescription: String(row.full_description ?? row.fullDescription ?? ""),
    coverImage: String(row.cover_image ?? row.coverImage ?? ""),
    gallery: Array.isArray(row.gallery) ? (row.gallery as string[]) : [],
    videoUrl: videoUrl || videos[0]?.url || "",
    videos,
    results: Array.isArray(row.results)
      ? (row.results as { label: string; value: string }[])
      : [],
    tags: Array.isArray(row.tags) ? (row.tags as string[]) : [],
    date: String(row.date ?? new Date().toISOString().slice(0, 10)),
    featured: Boolean(row.featured),
    published: row.is_published !== false,
    isSample: Boolean(row.is_sample ?? row.isSample),
    order: Number(row.sort_order ?? row.order ?? 0),
    seoTitle: String(row.seo_title ?? ""),
    seoDescription: String(row.seo_description ?? ""),
    socialImage: String(row.social_image ?? ""),
    testimonial: testimonialQuote
      ? {
          quote: testimonialQuote,
          author: String(row.testimonial_author ?? ""),
          role: String(row.testimonial_role ?? ""),
        }
      : null,
  };
}

function toSupabaseRow(p: Project) {
  return {
    id: p.id,
    title: p.title,
    slug: p.slug,
    category: p.category,
    client: p.client || null,
    short_description: p.shortDescription,
    full_description: p.fullDescription || null,
    cover_image: p.coverImage,
    gallery: p.gallery,
    video_url: p.videoUrl || p.videos?.[0]?.url || null,
    videos: p.videos ?? [],
    results: p.results,
    tags: p.tags,
    date: p.date,
    featured: p.featured,
    is_published: p.published ?? true,
    is_sample: Boolean(p.isSample),
    sort_order: p.order,
    seo_title: p.seoTitle || null,
    seo_description: p.seoDescription || null,
    social_image: p.socialImage || null,
    testimonial_quote: p.testimonial?.quote || null,
    testimonial_author: p.testimonial?.author || null,
    testimonial_role: p.testimonial?.role || null,
  };
}

async function readLocalProjects(): Promise<Project[]> {
  try {
    const raw = await fs.readFile(PROJECTS_FILE, "utf8");
    const parsed = JSON.parse(raw) as Project[];
    return parsed
      .map((p, idx) => ({ ...p, order: typeof p.order === "number" ? p.order : idx + 1 }))
      .sort((a, b) => a.order - b.order);
  } catch {
    return [];
  }
}

async function writeLocalProjects(projects: Project[]): Promise<void> {
  await fs.mkdir(path.dirname(PROJECTS_FILE), { recursive: true });
  const sorted = [...projects]
    .sort((a, b) => a.order - b.order)
    .map((p, idx) => ({ ...p, order: idx + 1 }));
  await fs.writeFile(PROJECTS_FILE, JSON.stringify(sorted, null, 2), "utf8");
}

export async function getAllProjects(): Promise<Project[]> {
  const supabase = getSupabaseServerClient();
  if (supabase) {
    const { data, error } = await supabase
      .from("projects")
      .select("*")
      .order("sort_order", { ascending: true });
    if (!error && data && data.length > 0) {
      return data.map((row) => mapSupabaseRow(row as Record<string, unknown>));
    }
    if (!error && data && data.length === 0) {
      return [];
    }
  }
  return readLocalProjects();
}

export async function getPublishedProjects(): Promise<Project[]> {
  const projects = await getAllProjects();
  return projects.filter((project) => project.published !== false);
}

export async function getFeaturedProjects(): Promise<Project[]> {
  const all = await getPublishedProjects();
  const featured = all.filter((p) => p.featured);
  return featured.length > 0 ? featured : all.slice(0, 6);
}

export async function getProjectBySlug(slug: string): Promise<Project | null> {
  const all = await getPublishedProjects();
  return all.find((p) => p.slug === slug) ?? null;
}

export async function createProject(
  input: Omit<Project, "id" | "order"> & { id?: string; order?: number }
): Promise<Project> {
  const all = await getAllProjects();
  const id = input.id || `proj-${crypto.randomUUID().slice(0, 8)}`;
  const baseSlug = slugify(input.slug || input.title) || id;
  let finalSlug = baseSlug;
  let suffix = 2;
  while (all.some((p) => p.slug === finalSlug)) {
    finalSlug = `${baseSlug}-${suffix++}`;
  }

  const nextProject: Project = {
    id,
    title: input.title.trim(),
    slug: finalSlug,
    category: input.category,
    client: input.client?.trim() || "",
    shortDescription: input.shortDescription.trim(),
    fullDescription: input.fullDescription?.trim() || "",
    coverImage: input.coverImage.trim(),
    gallery: Array.isArray(input.gallery) ? input.gallery.filter(Boolean) : [],
    videoUrl: input.videoUrl?.trim() || input.videos?.[0]?.url || "",
    videos: normalizeProjectVideos(
      input.videos,
      input.videoUrl ?? "",
      input.category === "Reel/Edit" ? "9:16" : "16:9"
    ),
    results: Array.isArray(input.results)
      ? input.results.filter((r) => r.label.trim() && r.value.trim())
      : [],
    tags: Array.isArray(input.tags)
      ? input.tags.map((t) => t.trim()).filter(Boolean)
      : [],
    date: input.date || new Date().toISOString().slice(0, 10),
    featured: Boolean(input.featured),
    published: input.published ?? false,
    isSample: Boolean(input.isSample),
    order: typeof input.order === "number" ? input.order : all.length + 1,
    seoTitle: input.seoTitle?.trim() || "",
    seoDescription: input.seoDescription?.trim() || "",
    socialImage: input.socialImage?.trim() || "",
    testimonial: input.testimonial?.quote.trim()
      ? {
          quote: input.testimonial.quote.trim(),
          author: input.testimonial.author.trim(),
          role: input.testimonial.role.trim(),
        }
      : null,
  };

  const supabase = getSupabaseServerClient();
  if (supabase) {
    const { data, error } = await supabase
      .from("projects")
      .insert(toSupabaseRow(nextProject))
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    return mapSupabaseRow(data as Record<string, unknown>);
  }

  await writeLocalProjects([...all, nextProject]);
  return nextProject;
}

export async function updateProject(
  id: string,
  patch: Partial<Project>
): Promise<Project | null> {
  const all = await getAllProjects();
  const existing = all.find((p) => p.id === id);
  if (!existing) return null;

  const updatedSlug = patch.slug
    ? slugify(patch.slug)
    : existing.slug;

  const updated: Project = {
    ...existing,
    ...patch,
    id: existing.id,
    slug: updatedSlug || existing.slug,
    videos: Array.isArray(patch.videos)
      ? normalizeProjectVideos(patch.videos)
      : existing.videos ??
        normalizeProjectVideos(
          [],
          existing.videoUrl ?? "",
          existing.category === "Reel/Edit" ? "9:16" : "16:9"
        ),
    videoUrl:
      patch.videoUrl !== undefined
        ? patch.videoUrl.trim()
        : Array.isArray(patch.videos)
          ? normalizeProjectVideos(patch.videos)[0]?.url ?? ""
          : existing.videoUrl ?? "",
    published:
      typeof patch.published === "boolean"
        ? patch.published
        : existing.published !== false,
    gallery: Array.isArray(patch.gallery)
      ? patch.gallery.filter(Boolean)
      : existing.gallery,
    results: Array.isArray(patch.results)
      ? patch.results.filter((r) => r.label.trim() && r.value.trim())
      : existing.results,
    tags: Array.isArray(patch.tags)
      ? patch.tags.map((t) => t.trim()).filter(Boolean)
      : existing.tags,
  };

  const supabase = getSupabaseServerClient();
  if (supabase) {
    const { data, error } = await supabase
      .from("projects")
      .update(toSupabaseRow(updated))
      .eq("id", id)
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    return mapSupabaseRow(data as Record<string, unknown>);
  }

  const nextList = all.map((p) => (p.id === id ? updated : p));
  await writeLocalProjects(nextList);
  return updated;
}

export async function deleteProject(id: string): Promise<boolean> {
  const supabase = getSupabaseServerClient();
  if (supabase) {
    const { error } = await supabase.from("projects").delete().eq("id", id);
    if (error) throw new Error(error.message);
    return true;
  }

  const all = await getAllProjects();
  const filtered = all.filter((p) => p.id !== id);
  if (filtered.length === all.length) return false;
  await writeLocalProjects(filtered);
  return true;
}

export async function reorderProjects(orderedIds: string[]): Promise<Project[]> {
  const all = await getAllProjects();
  const byId = new Map(all.map((p) => [p.id, p]));
  const reordered: Project[] = [];

  orderedIds.forEach((id) => {
    const found = byId.get(id);
    if (found) {
      reordered.push({ ...found, order: reordered.length + 1 });
      byId.delete(id);
    }
  });
  for (const leftover of byId.values()) {
    reordered.push({ ...leftover, order: reordered.length + 1 });
  }

  const supabase = getSupabaseServerClient();
  if (supabase) {
    await Promise.all(
      reordered.map((p) =>
        supabase.from("projects").update({ sort_order: p.order }).eq("id", p.id)
      )
    );
    return reordered;
  }

  await writeLocalProjects(reordered);
  return reordered;
}
