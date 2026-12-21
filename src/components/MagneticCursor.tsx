"use client";

import React, { useEffect, useRef, useState } from "react";
import { useGlobal } from "./GlobalContext";

export function MagneticCursor() {
  const { cursorMode, setCursorMode, reducedMotion } = useGlobal();
  const ringRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
    if (!finePointer.matches || reducedMotion) {
      document.body.classList.remove("has-custom-cursor");
      setEnabled(false);
      return;
    }

    setEnabled(true);
    document.body.classList.add("has-custom-cursor");

    let mouseX = -100;
    let mouseY = -100;
    let ringX = -100;
    let ringY = -100;
    let raf = 0;

    const animate = () => {
      ringX += (mouseX - ringX) * 0.16;
      ringY += (mouseY - ringY) * 0.16;
      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${ringX}px, ${ringY}px, 0) translate(-50%, -50%)`;
      }
      if (Math.abs(mouseX - ringX) > 0.5 || Math.abs(mouseY - ringY) > 0.5) {
        raf = requestAnimationFrame(animate);
      } else {
        raf = 0;
      }
    };

    const onMove = (e: PointerEvent) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0) translate(-50%, -50%)`;
      }

      const target = e.target as HTMLElement | null;
      if (!target) return;

      if (target.closest("[data-cursor='play']")) {
        setCursorMode("play");
      } else if (target.closest("[data-cursor='view']")) {
        setCursorMode("view");
      } else if (
        target.closest("a, button, [role='button'], input, select, textarea, label")
      ) {
        setCursorMode("hover");
      } else {
        setCursorMode("default");
      }

      if (!raf) raf = requestAnimationFrame(animate);
    };

    const onLeave = () => {
      mouseX = -120;
      mouseY = -120;
      if (!raf) raf = requestAnimationFrame(animate);
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("mouseleave", onLeave);

    return () => {
      document.body.classList.remove("has-custom-cursor");
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("mouseleave", onLeave);
      cancelAnimationFrame(raf);
    };
  }, [reducedMotion, setCursorMode]);

  if (!enabled) return null;

  const isExpanded = cursorMode === "view" || cursorMode === "play";
  const label =
    cursorMode === "view" ? "VIEW" : cursorMode === "play" ? "PLAY" : "";

  return (
    <>
      <div
        ref={ringRef}
        aria-hidden="true"
        className={`pointer-events-none fixed left-0 top-0 z-[120] flex items-center justify-center rounded-full border transition-[width,height,background-color,border-color] duration-200 ease-out ${
          isExpanded
            ? "h-20 w-20 border-[#E8272A] bg-[#E8272A]/90 text-white"
            : cursorMode === "hover"
            ? "h-12 w-12 border-[#E8272A] bg-[#5A1013]/25"
            : "h-9 w-9 border-[#E8272A]/80 bg-transparent"
        }`}
      >
        {label ? (
          <span className="font-display text-sm tracking-widest text-white">
            {label}
          </span>
        ) : null}
      </div>
      <div
        ref={dotRef}
        aria-hidden="true"
        className={`pointer-events-none fixed left-0 top-0 z-[121] rounded-full bg-[#E8272A] transition-opacity duration-150 ${
          isExpanded ? "h-0 w-0 opacity-0" : "h-2 w-2 opacity-100"
        }`}
      />
    </>
  );
}
