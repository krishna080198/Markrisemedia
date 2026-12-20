import React from "react";
import { getFeaturedProjects } from "@/lib/projects";
import { HomeClient } from "@/components/HomeClient";
import type { AppProps } from 'next/app';
import { SpeedInsights } from '@vercel/speed-insights/next';
 
function MyApp({ Component, pageProps }: AppProps) {
  return (
    <>
      <Component {...pageProps} />
      <SpeedInsights />
    </>
  );
}
 

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const featuredProjects = await getFeaturedProjects();
  return <HomeClient featuredProjects={featuredProjects} />;
}
