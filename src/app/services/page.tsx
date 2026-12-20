import React from "react";
import type { Metadata } from "next";
import { ServicesClient } from "@/components/ServicesClient";

export const metadata: Metadata = {
  title: "Services",
  description:
    "Meta & Google ad campaigns, reels & video editing, digital designs, cinematography & shoots, social media management, and local lead generation in Noida & Delhi NCR.",
};

export default function ServicesPage() {
  return <ServicesClient />;
}
