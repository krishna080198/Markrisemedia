"use client";

import React, { useEffect, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { EffectComposer, Bloom, ChromaticAberration, Noise } from "@react-three/postprocessing";
import { BlendFunction } from "postprocessing";
import * as THREE from "three";
import { useGlobal } from "@/components/GlobalContext";
import { ArcTunnelScene } from "./ArcTunnel";

function StaticSignalFallback() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#0F0E0F]"
    >
      <div
        className="absolute right-[-12vw] top-1/2 h-[90vmin] w-[90vmin] -translate-y-1/2 rounded-full opacity-50 blur-3xl"
        style={{
          background:
            "radial-gradient(circle, rgba(232,39,42,0.34) 0%, rgba(90,16,19,0.28) 45%, transparent 72%)",
        }}
      />
      <svg
        viewBox="0 0 600 600"
        className="animate-arc-breathe absolute right-[-8vw] top-1/2 h-[88vmin] w-[88vmin] -translate-y-1/2 opacity-45"
      >
        <path
          d="M 350 40 A 260 260 0 0 0 350 560"
          fill="none"
          stroke="#5A1013"
          strokeWidth="6"
        />
        <path
          d="M 352 105 A 195 195 0 0 0 352 495"
          fill="none"
          stroke="#9E191C"
          strokeWidth="12"
        />
        <path
          d="M 354 175 A 125 125 0 0 0 354 425"
          fill="none"
          stroke="#E8272A"
          strokeWidth="18"
        />
        <circle
          cx="362"
          cy="300"
          r="38"
          fill="#0F0E0F"
          stroke="#E8272A"
          strokeWidth="22"
        />
      </svg>
    </div>
  );
}

export function PersistentCanvas() {
  const { webglSupported, reducedMotion } = useGlobal();
  const [tabVisible, setTabVisible] = useState(true);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    setIsMobile(window.innerWidth < 768);
    const onResize = () => setIsMobile(window.innerWidth < 768);
    const onVis = () => setTabVisible(!document.hidden);
    window.addEventListener("resize", onResize, { passive: true });
    document.addEventListener("visibilitychange", onVis);
    return () => {
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);

  if (!webglSupported) {
    return <StaticSignalFallback />;
  }

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 bg-[#0F0E0F]"
    >
      <Canvas
        dpr={isMobile ? [1, 1.25] : [1, 1.75]}
        camera={{ fov: 50, position: [0, 0, 9.2], near: 0.1, far: 120 }}
        frameloop={tabVisible ? "always" : "never"}
        gl={{
          antialias: !isMobile,
          powerPreference: "high-performance",
          alpha: false,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.05,
        }}
      >
        <color attach="background" args={["#0F0E0F"]} />
        <fog attach="fog" args={["#0F0E0F", 12, 48]} />
        <ArcTunnelScene />
        {!reducedMotion && !isMobile && (
          <EffectComposer multisampling={0}>
            <Bloom
              mipmapBlur
              luminanceThreshold={0.78}
              intensity={0.55}
              radius={0.62}
            />
            <ChromaticAberration
              blendFunction={BlendFunction.NORMAL}
              offset={new THREE.Vector2(0.0012, 0.0008)}
              radialModulation
              modulationOffset={0.3}
            />
            <Noise opacity={0.035} />
          </EffectComposer>
        )}
      </Canvas>
    </div>
  );
}
