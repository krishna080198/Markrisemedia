import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import {
  createProject,
  getAllProjects,
  getPublishedProjects,
  normalizeProjectVideos,
} from "@/lib/projects";
import { PROJECT_CATEGORIES, ProjectCategory } from "@/types/project";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const projects = (await isAdminAuthenticated())
      ? await getAllProjects()
      : await getPublishedProjects();
    return NextResponse.json({ projects });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to load projects." },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const title = String(body.title ?? "").trim();
    const coverImage = String(body.coverImage ?? "").trim();
    const shortDescription = String(body.shortDescription ?? "").trim();
    const category = body.category as ProjectCategory;

    if (!title || !coverImage || !shortDescription) {
      return NextResponse.json(
        { error: "Title, short description, and cover image are required." },
        { status: 400 }
      );
    }

    if (!PROJECT_CATEGORIES.includes(category)) {
      return NextResponse.json(
        { error: "Invalid project category." },
        { status: 400 }
      );
    }

    const project = await createProject({
      title,
      slug: String(body.slug ?? ""),
      category,
      client: body.client ? String(body.client) : "",
      shortDescription,
      fullDescription: body.fullDescription ? String(body.fullDescription) : "",
      coverImage,
      gallery: Array.isArray(body.gallery) ? body.gallery.map(String) : [],
      videoUrl: body.videoUrl ? String(body.videoUrl) : "",
      videos: normalizeProjectVideos(
        body.videos,
        String(body.videoUrl ?? ""),
        category === "Reel/Edit" ? "9:16" : "16:9"
      ),
      results: Array.isArray(body.results) ? body.results : [],
      tags: Array.isArray(body.tags) ? body.tags.map(String) : [],
      date: body.date ? String(body.date) : new Date().toISOString().slice(0, 10),
      featured: Boolean(body.featured),
      published: body.published === true,
      isSample: Boolean(body.isSample),
      seoTitle: String(body.seoTitle ?? ""),
      seoDescription: String(body.seoDescription ?? ""),
      socialImage: String(body.socialImage ?? ""),
      testimonial:
        body.testimonial && typeof body.testimonial === "object"
          ? {
              quote: String(body.testimonial.quote ?? ""),
              author: String(body.testimonial.author ?? ""),
              role: String(body.testimonial.role ?? ""),
            }
          : null,
    });

    return NextResponse.json({ project }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to create project." },
      { status: 500 }
    );
  }
}
