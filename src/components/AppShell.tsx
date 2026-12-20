"use client";

import React from "react";
import dynamic from "next/dynamic";
import { GlobalProvider } from "./GlobalContext";
import { Navbar } from "./Navbar";
import { Footer } from "./Footer";
import { FilmOverlay } from "./FilmOverlay";
import { MagneticCursor } from "./MagneticCursor";
import { PageTransition } from "./PageTransition";
import { ArcLoader } from "./ArcLoader";
import { FloatingWhatsApp } from "./FloatingWhatsApp";

const PersistentCanvas = dynamic(
  () => import("./three/PersistentCanvas").then((mod) => mod.PersistentCanvas),
  { ssr: false }
);

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <GlobalProvider>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[200] focus:rounded-full focus:bg-[#E8272A] focus:px-4 focus:py-2 focus:text-xs focus:font-semibold focus:text-white"
      >
        Skip to content
      </a>
      <PersistentCanvas />
      <FilmOverlay />
      <ArcLoader />
      <PageTransition />
      <MagneticCursor />
      <Navbar />
      <main id="main-content" className="relative z-10 min-h-screen">
        {children}
      </main>
      <Footer />
      <FloatingWhatsApp />
    </GlobalProvider>
  );
}
