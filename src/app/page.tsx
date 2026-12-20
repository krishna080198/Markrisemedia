import React from "react";
import { getFeaturedProjects } from "@/lib/projects";
import { HomeClient } from "@/components/HomeClient";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const featuredProjects = await getFeaturedProjects();
  return <HomeClient featuredProjects={featuredProjects} />;
}
