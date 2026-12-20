import React from "react";
import type { Metadata } from "next";
import { AboutClient } from "@/components/AboutClient";

export const metadata: Metadata = {
  title: "About",
  description:
    "Discover Markrise Media—our red, black, and white identity, in-house production desks, and lead-first approach serving Noida, Delhi & NCR.",
};

export default function AboutPage() {
  return <AboutClient />;
}
