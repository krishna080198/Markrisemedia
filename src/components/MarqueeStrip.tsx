"use client";

import React from "react";

interface MarqueeStripProps {
  items: readonly string[];
  reverse?: boolean;
  skew?: "left" | "right";
  variant?: "red" | "dark";
}

export function MarqueeStrip({
  items,
  reverse = false,
  skew = "left",
  variant = "red",
}: MarqueeStripProps) {
  const repeated = [...items, ...items, ...items, ...items];
  const skewClass = skew === "left" ? "-rotate-[1.6deg]" : "rotate-[1.4deg]";
  const bgClass =
    variant === "red"
      ? "bg-gradient-to-r from-[#5A1013] via-[#E8272A] to-[#5A1013] text-white border-y border-white/20"
      : "bg-[#0F0E0F]/95 text-white border-y border-[#E8272A]/45";

  return (
    <div
      className="marquee-paused relative z-20 -mx-6 overflow-hidden py-8 sm:py-10"
      aria-hidden="true"
    >
      <div className={`w-full overflow-hidden py-3.5 sm:py-4 shadow-[0_0_40px_rgba(90,16,19,0.55)] ${skewClass} ${bgClass}`}>
        <div className={reverse ? "animate-marquee-reverse" : "animate-marquee"}>
          {repeated.map((item, idx) => (
            <span
              key={`${item}-${idx}`}
              className="marquee-item-reveal mx-6 inline-flex items-center gap-6 font-display text-2xl tracking-[0.06em] sm:text-4xl"
              style={{ animationDelay: `${(idx % items.length) * 60}ms` }}
            >
              <span>{item}</span>
              <span
                className={`inline-block h-3 w-3 rounded-full ${
                  variant === "red" ? "bg-white" : "bg-[#E8272A]"
                }`}
              />
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
