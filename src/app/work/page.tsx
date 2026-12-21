import React from "react";
import type { Metadata } from "next";
import { getPublishedProjects } from "@/lib/projects";
import { WorkClient } from "@/components/WorkClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Work",
  description:
    "Explore Markrise Media's portfolio of performance ad campaigns, short-form reels & edits, and digital design systems.",
};

export default async function WorkPage() {
  const projects = await getPublishedProjects();
  return <WorkClient projects={projects} />;
}
