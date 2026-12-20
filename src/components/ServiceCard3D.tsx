"use client";

import React, { useRef, useState } from "react";
import {
  Megaphone,
  Play,
  PenTool,
  Camera,
  Share2,
  Target,
  ArrowUpRight,
} from "lucide-react";
import { ServiceItem } from "@/lib/brand";
import { useGlobal } from "./GlobalContext";

const ICONS = {
  megaphone: Megaphone,
  play: Play,
  pentool: PenTool,
  camera: Camera,
  share: Share2,
  target: Target,
};

interface ServiceCard3DProps {
  service: ServiceItem;
}

export function ServiceCard3D({ service }: ServiceCard3DProps) {
  const { navigateWithTransition, reducedMotion } = useGlobal();
  const cardRef = useRef<HTMLDivElement>(null);
  const [transform, setTransform] = useState("rotateX(0deg) rotateY(0deg)");
  const [glow, setGlow] = useState({ x: 50, y: 50, active: false });

  const Icon = ICONS[service.iconKey];

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (reducedMotion || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    const rotY = (px - 0.5) * 16;
    const rotX = -(py - 0.5) * 16;
    setTransform(`rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg)`);
    setGlow({ x: px * 100, y: py * 100, active: true });
  };

  const handleLeave = () => {
    setTransform("rotateX(0deg) rotateY(0deg)");
    setGlow((prev) => ({ ...prev, active: false }));
  };

  return (
    <div className="perspective-1200">
      <div
        ref={cardRef}
        onPointerMove={handleMove}
        onPointerLeave={handleLeave}
        onClick={() => navigateWithTransition(`/services#${service.id}`)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            navigateWithTransition(`/services#${service.id}`);
          }
        }}
        data-cursor={service.iconKey === "play" || service.iconKey === "camera" ? "play" : "hover"}
        className="preserve-3d group relative flex h-full min-h-[300px] flex-col justify-between overflow-hidden rounded-2xl border border-white/15 bg-[#0F0E0F]/75 p-7 backdrop-blur-xl transition-transform duration-200 ease-out"
        style={{ transform }}
      >
        {/* Cursor-tracking red border glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-2xl transition-opacity duration-300"
          style={{
            opacity: glow.active ? 1 : 0,
            background: `radial-gradient(320px circle at ${glow.x}% ${glow.y}%, rgba(232,39,42,0.28), transparent 65%)`,
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-2xl border border-[#E8272A]/0 transition-colors duration-300 group-hover:border-[#E8272A]/65"
        />

        {/* Floating Z-layer: 3D-extruded Service Emblem */}
        <div
          className="relative flex items-start justify-between"
          style={{ transform: "translateZ(42px)" }}
        >
          <div className="relative flex h-16 w-16 items-center justify-center rounded-2xl border border-[#E8272A]/40 bg-gradient-to-br from-[#5A1013]/85 to-[#0F0E0F] shadow-[0_14px_30px_rgba(232,39,42,0.28)] transition-transform duration-300 group-hover:-translate-y-1.5 group-hover:scale-110">
            <div
              aria-hidden="true"
              className="absolute -inset-1 -z-10 rounded-2xl border border-[#E8272A]/25 blur-[2px] transition-opacity group-hover:opacity-100"
            />
            <Icon className="h-7 w-7 text-white transition-colors group-hover:text-[#E8272A]" />
          </div>
          <span className="font-display text-4xl text-white/15 transition-colors group-hover:text-[#E8272A]/70">
            {service.number}
          </span>
        </div>

        {/* Mid Z-layer: Title & Copy */}
        <div className="relative mt-8" style={{ transform: "translateZ(26px)" }}>
          <p className="text-[10px] font-semibold uppercase tracking-[0.26em] text-[#E8272A]">
            {service.shortTitle}
          </p>
          <h3 className="mt-1.5 font-display text-3xl text-white sm:text-4xl">
            {service.title}
          </h3>
          <p className="mt-3 text-sm font-light leading-relaxed text-[#929292]">
            {service.summary}
          </p>
        </div>

        {/* Deep Z-layer: CTA */}
        <div
          className="relative mt-6 flex items-center justify-between border-t border-white/10 pt-4 text-xs font-semibold uppercase tracking-[0.2em] text-white/80 transition-colors group-hover:text-white"
          style={{ transform: "translateZ(18px)" }}
        >
          <span>Explore Service</span>
          <ArrowUpRight className="h-4 w-4 text-[#E8272A] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </div>
      </div>
    </div>
  );
}
