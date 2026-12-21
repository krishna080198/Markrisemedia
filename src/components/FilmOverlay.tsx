"use client";

import React, { useEffect, useRef } from "react";
import { useGlobal } from "./GlobalContext";

export function FilmOverlay() {
  const { scrollProgressRef } = useGlobal();
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let raf = 0;
    const update = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        if (barRef.current) {
          const progress = Math.min(1, Math.max(0, scrollProgressRef.current));
          barRef.current.style.transform = `scaleX(${progress})`;
        }
      });
    };

    window.addEventListener("scroll", update, { passive: true });
    update();
    return () => {
      window.removeEventListener("scroll", update);
      cancelAnimationFrame(raf);
    };
  }, [scrollProgressRef]);

  return (
    <>
      {/* Top red scroll progress bar */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 z-[90] h-[3px] bg-white/5"
      >
        <div
          ref={barRef}
          className="h-full origin-left bg-gradient-to-r from-[#5A1013] via-[#E8272A] to-white"
          style={{ transform: "scaleX(0)" }}
        />
      </div>

      {/* Subtle film grain */}
      <div
        aria-hidden="true"
        className="film-grain pointer-events-none fixed inset-0 z-[60]"
      />

      {/* Cinematic vignette */}
      <div
        aria-hidden="true"
        className="film-vignette pointer-events-none fixed inset-0 z-[59]"
      />
    </>
  );
}
