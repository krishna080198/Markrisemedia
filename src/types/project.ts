export type ProjectCategory =
  | "Ad Campaign"
  | "Reel/Edit"
  | "Long-form Film"
  | "Digital Design";

export interface ProjectResult {
  label: string;
  value: string;
}

export type VideoPlatform =
  | "Auto"
  | "YouTube"
  | "Vimeo"
  | "Instagram"
  | "Google Drive"
  | "Direct file"
  | "Other";

export type VideoAspectRatio = "16:9" | "9:16" | "1:1";

export interface ProjectVideo {
  title: string;
  url: string;
  platform: VideoPlatform;
  aspectRatio: VideoAspectRatio;
  duration: string;
  thumbnail: string;
}

export interface ProjectTestimonial {
  quote: string;
  author: string;
  role: string;
}

export interface Project {
  id: string;
  title: string;
  slug: string;
  category: ProjectCategory;
  client?: string;
  shortDescription: string;
  fullDescription?: string;
  coverImage: string;
  gallery: string[];
  videoUrl?: string;
  videos?: ProjectVideo[];
  results: ProjectResult[];
  tags: string[];
  date: string;
  featured: boolean;
  published?: boolean;
  isSample?: boolean;
  order: number;
  seoTitle?: string;
  seoDescription?: string;
  socialImage?: string;
  testimonial?: ProjectTestimonial | null;
}

export interface ContactLead {
  id: string;
  name: string;
  businessName: string;
  serviceNeeded: string;
  message?: string;
  createdAt: string;
}

export const PROJECT_CATEGORIES: ProjectCategory[] = [
  "Ad Campaign",
  "Reel/Edit",
  "Long-form Film",
  "Digital Design",
];

export const CATEGORY_FILTER_LABELS: Record<"All" | ProjectCategory, string> = {
  All: "All Work",
  "Ad Campaign": "Ad Campaigns",
  "Reel/Edit": "Reels & Edits",
  "Long-form Film": "Films & Long-form",
  "Digital Design": "Digital Designs",
};
