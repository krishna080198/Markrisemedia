"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useGlobal } from "./GlobalContext";
import { BrandLogo } from "./BrandLogo";
import { BRAND } from "@/lib/brand";

export function ArcLoader() {
  const { loaderDone, setLoaderDone } = useGlobal();
  const [phase, setPhase] = useState<"draw" | "pulse" | "zoom">("draw");

  useEffect(() => {
    if (loaderDone) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const t1 = window.setTimeout(() => setPhase("pulse"), 1150);
    const t2 = window.setTimeout(() => setPhase("zoom"), 1650);
    const t3 = window.setTimeout(() => {
      document.body.style.overflow = prevOverflow;
      setLoaderDone(true);
    }, 2250);

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
      document.body.style.overflow = prevOverflow;
    };
  }, [loaderDone, setLoaderDone]);

  const handleSkip = () => {
    document.body.style.overflow = "";
    setLoaderDone(true);
  };

  return (
    <AnimatePresence>
      {!loaderDone && (
        <motion.div
          role="dialog"
          aria-label="Markrise Media Intro"
          className="fixed inset-0 z-[130] flex flex-col items-center justify-center overflow-hidden bg-[#0F0E0F]"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        >
          {/* Ambient deep red core glow */}
          <motion.div
            aria-hidden="true"
            className="pointer-events-none absolute h-[520px] w-[520px] rounded-full"
            style={{
              background:
                "radial-gradient(circle, rgba(232,39,42,0.28) 0%, rgba(90,16,19,0.22) 45%, transparent 72%)",
            }}
            animate={
              phase === "zoom"
                ? { scale: 6, opacity: 0 }
                : { scale: [0.85, 1.12, 1], opacity: 1 }
            }
            transition={{ duration: phase === "zoom" ? 0.55 : 1.4, ease: "easeInOut" }}
          />

          {/* 3D Perspective Signal Arcs Drawing Sequence */}
          <motion.div
            className="relative flex flex-col items-center justify-center"
            style={{ perspective: 900 }}
            animate={
              phase === "zoom"
                ? { scale: 10, opacity: 0, z: 300 }
                : { scale: 1, opacity: 1 }
            }
            transition={{ duration: 0.62, ease: [0.7, 0, 0.84, 0] }}
          >
            <svg
              viewBox="0 0 260 260"
              className="h-44 w-44 sm:h-56 sm:w-56 overflow-visible"
              aria-hidden="true"
            >
              {/* Outer thin arc */}
              <motion.path
                d="M 150 18 A 112 112 0 0 0 150 242"
                fill="none"
                stroke="#5A1013"
                strokeWidth="4"
                strokeLinecap="round"
                initial={{ pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: 0.9 }}
                transition={{ duration: 0.65, delay: 0.45, ease: [0.16, 1, 0.3, 1] }}
              />
              {/* Mid arc */}
              <motion.path
                d="M 152 44 A 86 86 0 0 0 152 216"
                fill="none"
                stroke="#9C181B"
                strokeWidth="9"
                initial={{ pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: 0.95 }}
                transition={{ duration: 0.6, delay: 0.25, ease: [0.16, 1, 0.3, 1] }}
              />
              {/* Inner bright arc */}
              <motion.path
                d="M 154 74 A 56 56 0 0 0 154 186"
                fill="none"
                stroke="#E8272A"
                strokeWidth="14"
                initial={{ pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: 1 }}
                transition={{ duration: 0.55, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
              />
              {/* Center hollow pulsing ring matching uploaded logo */}
              <motion.circle
                cx="160"
                cy="130"
                r="20"
                fill="#0F0E0F"
                stroke="#E8272A"
                strokeWidth="14"
                initial={{ scale: 0, opacity: 0 }}
                animate={
                  phase === "pulse"
                    ? { scale: [1, 1.24, 1], opacity: 1 }
                    : { scale: 1, opacity: 1 }
                }
                transition={{ duration: phase === "pulse" ? 0.5 : 0.45, ease: [0.16, 1, 0.3, 1] }}
                style={{
                  transformOrigin: "160px 130px",
                  filter: "drop-shadow(0 0 22px rgba(232,39,42,0.85))",
                }}
              />
            </svg>

            <motion.div
              className="mt-4"
              initial={{ opacity: 0, y: 14, filter: "blur(6px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              transition={{ duration: 0.55, delay: 0.5 }}
            >
              <BrandLogo size="md" />
            </motion.div>

            <motion.p
              className="mt-3 text-center text-[11px] uppercase tracking-[0.14em] text-[#929292]"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.68, duration: 0.4 }}
            >
              {BRAND.tagline}
            </motion.p>
          </motion.div>

          <button
            type="button"
            onClick={handleSkip}
            className="absolute bottom-8 rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-[11px] uppercase tracking-[0.25em] text-[#929292] transition-colors hover:border-[#E8272A] hover:text-white"
          >
            Skip Intro
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
