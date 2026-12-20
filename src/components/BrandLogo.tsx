"use client";

import React, { useState } from "react";

interface BrandLogoProps {
  className?: string;
  size?: "sm" | "md" | "lg";
  priority?: boolean;
}

export function BrandLogo({ className = "", size = "md" }: BrandLogoProps) {
  const [imgFailed, setImgFailed] = useState(false);

  const dims =
    size === "sm"
      ? "h-8 w-8 shrink-0 sm:h-9 sm:w-9"
      : size === "lg"
      ? "h-20 w-auto sm:h-24"
      : "h-11 w-auto sm:h-12";

  if (!imgFailed) {
    return (
      <span
        className={`relative inline-flex items-center overflow-hidden rounded-sm select-none ${className}`}
      >
        {/* Uses user's uploaded /public/logo.png blended smoothly onto #0F0E0F */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/logo.png"
          alt="Markrise Media"
          onError={() => setImgFailed(true)}
          className={`${dims} max-w-full object-contain mix-blend-lighten contrast-115`}
          width={312}
          height={312}
          style={{
            maskImage:
              "radial-gradient(ellipse 92% 70% at 50% 50%, #000 72%, transparent 100%)",
            WebkitMaskImage:
              "radial-gradient(ellipse 92% 70% at 50% 50%, #000 72%, transparent 100%)",
          }}
        />
      </span>
    );
  }

  // Exact vector replica fallback matching Markrise Media logo geometry
  return (
    <span className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <svg
        viewBox="0 0 80 80"
        className={
          size === "lg"
            ? "h-16 w-16"
            : size === "sm"
            ? "h-8 w-8 sm:h-9 sm:w-9"
            : "h-10 w-10"
        }
        aria-hidden="true"
      >
        <path
          d="M 46 8 A 34 34 0 0 0 46 72"
          fill="none"
          stroke="#5A1013"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <path
          d="M 47 16 A 26 26 0 0 0 47 64"
          fill="none"
          stroke="#8F1619"
          strokeWidth="4"
        />
        <path
          d="M 48 25 A 17 17 0 0 0 48 55"
          fill="none"
          stroke="#E8272A"
          strokeWidth="6"
        />
        <circle cx="52" cy="40" r="8" fill="#E8272A" />
        <circle cx="52" cy="40" r="3" fill="#0F0E0F" />
      </svg>
      <span className="flex flex-col leading-[0.86] font-display tracking-tight">
        <span className={size === "lg" ? "text-3xl text-white" : "text-xl text-white"}>
          MARK
        </span>
        <span
          className={`flex items-baseline gap-1 ${
            size === "lg" ? "text-3xl" : "text-xl"
          }`}
        >
          <span className="text-red-gradient">RISE.</span>
          <span className="font-sans text-[8px] tracking-[0.35em] text-[#929292] font-light">
            MEDIA
          </span>
        </span>
      </span>
    </span>
  );
}
