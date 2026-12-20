export type ProjectCategory =
  | "Ad Campaign"
  | "Reel/Edit"
  | "Digital Design";

export interface ProjectResult {
  label: string;
  value: string;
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
  results: ProjectResult[];
  tags: string[];
  date: string;
  featured: boolean;
  isSample?: boolean;
  order: number;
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
  "Digital Design",
];

export const CATEGORY_FILTER_LABELS: Record<"All" | ProjectCategory, string> = {
  All: "All Work",
  "Ad Campaign": "Ad Campaigns",
  "Reel/Edit": "Reels & Edits",
  "Digital Design": "Digital Designs",
};
