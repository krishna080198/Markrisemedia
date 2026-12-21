export interface ParsedVideo {
  kind: "direct" | "youtube" | "vimeo" | "drive" | "instagram" | "external";
  embedUrl: string | null;
  originalUrl: string;
}

export function parseVideoUrl(raw?: string): ParsedVideo | null {
  if (!raw || !raw.trim()) return null;
  const url = raw.trim();

  if (/\.(mp4|webm|ogg|mov)(\?.*)?$/i.test(url) || url.startsWith("/uploads/")) {
    return { kind: "direct", embedUrl: url, originalUrl: url };
  }

  // YouTube
  const ytMatch = url.match(
    /(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([A-Za-z0-9_-]{6,})/i
  );
  if (ytMatch?.[1]) {
    return {
      kind: "youtube",
      embedUrl: `https://www.youtube.com/embed/${ytMatch[1]}?rel=0&modestbranding=1`,
      originalUrl: url,
    };
  }

  const vimeoMatch = url.match(
    /(?:player\.)?vimeo\.com\/(?:video\/)?(\d+)/i
  );
  if (vimeoMatch?.[1]) {
    return {
      kind: "vimeo",
      embedUrl: `https://player.vimeo.com/video/${vimeoMatch[1]}`,
      originalUrl: url,
    };
  }

  // Google Drive
  const driveMatch = url.match(/drive\.google\.com\/file\/d\/([^/]+)/i);
  if (driveMatch?.[1]) {
    return {
      kind: "drive",
      embedUrl: `https://drive.google.com/file/d/${driveMatch[1]}/preview`,
      originalUrl: url,
    };
  }

  // Instagram Reel / Post
  const igMatch = url.match(
    /instagram\.com\/(?:reel|p|tv)\/([A-Za-z0-9_-]+)/i
  );
  if (igMatch?.[1]) {
    const type = url.includes("/p/") ? "p" : "reel";
    return {
      kind: "instagram",
      embedUrl: `https://www.instagram.com/${type}/${igMatch[1]}/embed`,
      originalUrl: url,
    };
  }

  return { kind: "external", embedUrl: null, originalUrl: url };
}
