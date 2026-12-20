import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { getSupabaseBucket, getSupabaseServerClient } from "@/lib/supabase";

const ALLOWED_IMAGE_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
  "image/gif",
]);
const ALLOWED_VIDEO_TYPES = new Set([
  "video/mp4",
  "video/webm",
  "video/quicktime",
]);
const MAX_IMAGE_BYTES = 4 * 1024 * 1024;
const MAX_VIDEO_BYTES = 60 * 1024 * 1024;

export async function POST(request: NextRequest) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "No file uploaded." }, { status: 400 });
    }

    const isImage = ALLOWED_IMAGE_TYPES.has(file.type);
    const isVideo = ALLOWED_VIDEO_TYPES.has(file.type);

    if (!isImage && !isVideo) {
      return NextResponse.json(
        { error: "Only JPG, PNG, WebP, AVIF, GIF, MP4, WebM, and MOV files are allowed." },
        { status: 400 }
      );
    }

    if (isImage && file.size > MAX_IMAGE_BYTES) {
      return NextResponse.json(
        { error: "Image must be 4 MB or smaller after optimization." },
        { status: 400 }
      );
    }

    if (isVideo && file.size > MAX_VIDEO_BYTES) {
      return NextResponse.json(
        { error: "Video must be 60 MB or smaller (or paste a YouTube/Drive/Instagram link)." },
        { status: 400 }
      );
    }

    const supabase = getSupabaseServerClient();
    if (!supabase && process.env.VERCEL) {
      return NextResponse.json(
        {
          error:
            "Cloud uploads are not configured. Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in your Vercel environment.",
        },
        { status: 503 }
      );
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const ext = (file.name.split(".").pop() || (isImage ? "png" : "mp4"))
      .toLowerCase()
      .replace(/[^a-z0-9]/g, "");
    const safeName = `${Date.now()}-${crypto.randomUUID().slice(0, 8)}.${ext}`;

    if (supabase) {
      const bucket = getSupabaseBucket();
      const { error } = await supabase.storage
        .from(bucket)
        .upload(`portfolio/${safeName}`, buffer, {
          contentType: file.type,
          upsert: false,
        });
      if (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
      }
      const { data } = supabase.storage
        .from(bucket)
        .getPublicUrl(`portfolio/${safeName}`);
      return NextResponse.json({ url: data.publicUrl, kind: isImage ? "image" : "video" });
    }

    // Local fallback for development without Supabase
    const uploadDir = path.join(process.cwd(), "public", "uploads");
    await fs.mkdir(uploadDir, { recursive: true });
    await fs.writeFile(path.join(uploadDir, safeName), buffer);

    return NextResponse.json({
      url: `/uploads/${safeName}`,
      kind: isImage ? "image" : "video",
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Upload failed." },
      { status: 500 }
    );
  }
}
