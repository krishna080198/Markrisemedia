"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useLoader } from "@react-three/fiber";
import * as THREE from "three";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import { Project } from "@/types/project";
import { useGlobal } from "@/components/GlobalContext";

const CARD_VERTEX = /* glsl */ `
  uniform float uVelocity;
  uniform float uHover;
  uniform float uTime;
  varying vec2 vUv;

  void main() {
    vUv = uv;
    vec3 pos = position;
    // Curved bend based on horizontal drag/scroll velocity
    float curve = sin(uv.x * 3.14159265);
    pos.z += curve * 0.24;
    pos.x += sin(uv.y * 3.14159265) * uVelocity * 0.08;
    // Subtle hover ripple
    pos.z += sin(uv.x * 12.0 + uTime * 4.0) * 0.028 * uHover;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const CARD_FRAGMENT = /* glsl */ `
  uniform sampler2D uTexture;
  uniform float uHover;
  uniform float uVelocity;
  uniform float uTime;
  uniform float uActive;
  varying vec2 vUv;

  void main() {
    vec2 uv = vUv;
    // Hover ripple distortion
    float ripple = sin((uv.x + uv.y) * 18.0 - uTime * 5.0) * 0.008 * uHover;
    uv += ripple;

    // RGB chromatic split on hover or high velocity
    float split = (0.004 * uHover) + min(0.015, abs(uVelocity) * 0.0045);
    float r = texture2D(uTexture, clamp(uv + vec2(split, 0.0), 0.0, 1.0)).r;
    float g = texture2D(uTexture, clamp(uv, 0.0, 1.0)).g;
    float b = texture2D(uTexture, clamp(uv - vec2(split, 0.0), 0.0, 1.0)).b;
    vec3 col = vec3(r, g, b);

    // Subtle brightness boost for active center slide
    col *= mix(0.68, 1.08, max(uActive, uHover));

    // Thin crimson rim glow on edges when hovered
    float edgeX = smoothstep(0.0, 0.04, vUv.x) * smoothstep(1.0, 0.96, vUv.x);
    float edgeY = smoothstep(0.0, 0.06, vUv.y) * smoothstep(1.0, 0.94, vUv.y);
    float border = 1.0 - edgeX * edgeY;
    col = mix(col, vec3(0.91, 0.153, 0.165), border * (0.28 + 0.52 * uHover));

    gl_FragColor = vec4(col, 1.0);
  }
`;

interface GalleryPlaneProps {
  project: Project;
  index: number;
  total: number;
  offsetRef: React.MutableRefObject<number>;
  velocityRef: React.MutableRefObject<number>;
  onSelect: (project: Project) => void;
  onActiveChange: (idx: number) => void;
}

function GalleryPlane({
  project,
  index,
  total,
  offsetRef,
  velocityRef,
  onSelect,
}: GalleryPlaneProps) {
  const meshRef = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);

  const texture = useLoader(
    THREE.TextureLoader,
    project.coverImage || "/projects/sample-ad-signal.png"
  );

  useEffect(() => {
    texture.colorSpace = THREE.SRGBColorSpace;
  }, [texture]);

  const uniforms = useMemo(
    () => ({
      uTexture: { value: texture },
      uHover: { value: 0 },
      uVelocity: { value: 0 },
      uTime: { value: 0 },
      uActive: { value: 0 },
    }),
    [texture]
  );

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    uniforms.uTime.value += dt;
    uniforms.uHover.value = THREE.MathUtils.lerp(
      uniforms.uHover.value,
      hovered ? 1 : 0,
      dt * 6
    );
    uniforms.uVelocity.value = THREE.MathUtils.lerp(
      uniforms.uVelocity.value,
      velocityRef.current,
      dt * 5
    );

    if (!meshRef.current) return;

    // Circular wrap-around position in 3D arc space
    const raw = (index - offsetRef.current) % total;
    let wrapped = raw;
    if (wrapped > total / 2) wrapped -= total;
    if (wrapped < -total / 2) wrapped += total;

    const angle = wrapped * 0.62;
    const radius = 5.4;
    const x = Math.sin(angle) * radius;
    const z = (Math.cos(angle) - 1) * radius;
    const dist = Math.abs(wrapped);

    meshRef.current.position.set(x, hovered ? 0.14 : 0, z);
    meshRef.current.rotation.y = -angle * 0.92;
    const scale = THREE.MathUtils.clamp(1.06 - dist * 0.14 + (hovered ? 0.05 : 0), 0.72, 1.12);
    meshRef.current.scale.setScalar(scale);

    const active = Math.max(0, 1 - dist * 1.15);
    uniforms.uActive.value = active;
  });

  return (
    <mesh
      ref={meshRef}
      onClick={(e) => {
        e.stopPropagation();
        onSelect(project);
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
      }}
      onPointerOut={() => setHovered(false)}
    >
      <planeGeometry args={[3.55, 2.05, 24, 16]} />
      <shaderMaterial
        vertexShader={CARD_VERTEX}
        fragmentShader={CARD_FRAGMENT}
        uniforms={uniforms}
      />
    </mesh>
  );
}

function GalleryScene({
  projects,
  targetOffsetRef,
  onSelect,
  onActiveChange,
}: {
  projects: Project[];
  targetOffsetRef: React.MutableRefObject<number>;
  onSelect: (p: Project) => void;
  onActiveChange: (idx: number) => void;
}) {
  const offsetRef = useRef(0);
  const velocityRef = useRef(0);
  const lastActiveRef = useRef(0);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const prev = offsetRef.current;
    offsetRef.current = THREE.MathUtils.lerp(
      offsetRef.current,
      targetOffsetRef.current,
      dt * 6
    );
    velocityRef.current = (offsetRef.current - prev) / Math.max(dt, 0.008);

    const n = projects.length;
    if (n > 0) {
      const idx = ((Math.round(offsetRef.current) % n) + n) % n;
      if (idx !== lastActiveRef.current) {
        lastActiveRef.current = idx;
        onActiveChange(idx);
      }
    }
  });

  return (
    <>
      <ambientLight intensity={1} />
      {projects.map((project, index) => (
        <GalleryPlane
          key={project.id}
          project={project}
          index={index}
          total={projects.length}
          offsetRef={offsetRef}
          velocityRef={velocityRef}
          onSelect={onSelect}
          onActiveChange={onActiveChange}
        />
      ))}
    </>
  );
}

interface WorkGallery3DProps {
  projects: Project[];
}

export function WorkGallery3D({ projects }: WorkGallery3DProps) {
  const { webglSupported, navigateWithTransition } = useGlobal();
  const [activeIndex, setActiveIndex] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [visible, setVisible] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const targetOffsetRef = useRef(0);
  const dragStartXRef = useRef(0);
  const dragStartOffsetRef = useRef(0);

  const items = projects.length > 0 ? projects : [];
  const activeProject = items[activeIndex] ?? items[0];

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => setVisible(entry.isIntersecting),
      { rootMargin: "200px" }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  const step = useCallback(
    (dir: number) => {
      targetOffsetRef.current += dir;
      if (items.length > 0) {
        const nextIdx =
          ((Math.round(targetOffsetRef.current) % items.length) + items.length) %
          items.length;
        setActiveIndex(nextIdx);
      }
    },
    [items.length]
  );

  // Keyboard left/right support when focused
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      step(1);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      step(-1);
    } else if (e.key === "Enter" && activeProject) {
      navigateWithTransition(`/work/${activeProject.slug}`);
    }
  };

  const handlePointerDown = (e: React.PointerEvent) => {
    setDragging(true);
    dragStartXRef.current = e.clientX;
    dragStartOffsetRef.current = targetOffsetRef.current;
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!dragging) return;
    const dx = e.clientX - dragStartXRef.current;
    targetOffsetRef.current = dragStartOffsetRef.current - dx / 260;
  };

  const handlePointerUp = () => {
    if (!dragging) return;
    setDragging(false);
    targetOffsetRef.current = Math.round(targetOffsetRef.current);
  };

  if (items.length === 0) return null;

  return (
    <div
      ref={containerRef}
      tabIndex={0}
      onKeyDown={handleKeyDown}
      aria-label="Featured work 3D gallery. Use left and right arrow keys or drag to browse projects."
      className="relative w-full outline-none"
    >
      {webglSupported ? (
        <div
          data-cursor="view"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerLeave={handlePointerUp}
          className={`relative h-[320px] w-full select-none sm:h-[430px] lg:h-[500px] ${
            dragging ? "cursor-grabbing" : "cursor-grab"
          }`}
        >
          {visible && (
            <Canvas
              dpr={[1, 1.5]}
              camera={{ position: [0, 0.05, 5.2], fov: 46 }}
              gl={{ alpha: true, antialias: true }}
            >
              <GalleryScene
                projects={items}
                targetOffsetRef={targetOffsetRef}
                onSelect={(p) => navigateWithTransition(`/work/${p.slug}`)}
                onActiveChange={setActiveIndex}
              />
            </Canvas>
          )}
        </div>
      ) : (
        <div className="mx-auto grid max-w-5xl grid-cols-1 gap-6 px-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.slice(0, 6).map((p) => (
            <a
              key={p.id}
              href={`/work/${p.slug}`}
              onClick={(e) => {
                e.preventDefault();
                navigateWithTransition(`/work/${p.slug}`);
              }}
              className="glass-panel group overflow-hidden rounded-2xl border border-white/15"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={p.coverImage}
                alt={p.title}
                className="aspect-video w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="p-4">
                <p className="text-[10px] uppercase tracking-[0.22em] text-[#E8272A]">
                  {p.category}
                </p>
                <p className="mt-1 font-display text-xl text-white">{p.title}</p>
              </div>
            </a>
          ))}
        </div>
      )}

      {/* Active project HUD & Controls */}
      {activeProject && (
        <div className="mx-auto mt-4 flex max-w-[1200px] flex-col items-start justify-between gap-5 px-4 sm:flex-row sm:items-center sm:px-8">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2.5 text-[11px] uppercase tracking-[0.24em]">
              <span className="text-[#E8272A]">{activeProject.category}</span>
              {activeProject.isSample && (
                <span className="rounded-full border border-[#E8272A]/45 bg-[#5A1013]/40 px-2.5 py-0.5 text-[10px] text-white">
                  Sample project
                </span>
              )}
              <span className="text-[#929292]">
                {String(activeIndex + 1).padStart(2, "0")} /{" "}
                {String(items.length).padStart(2, "0")}
              </span>
            </div>
            <h3 className="mt-1.5 font-display text-3xl text-white sm:text-4xl">
              {activeProject.title}
            </h3>
            <p className="mt-1 max-w-lg text-sm font-light text-[#929292]">
              {activeProject.shortDescription}
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-3">
            <button
              type="button"
              onClick={() => step(-1)}
              aria-label="Previous project"
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-[#0F0E0F]/80 text-white transition-colors hover:border-[#E8272A] hover:bg-[#E8272A]"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => step(1)}
              aria-label="Next project"
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-[#0F0E0F]/80 text-white transition-colors hover:border-[#E8272A] hover:bg-[#E8272A]"
            >
              <ArrowRight className="h-4 w-4" />
            </button>
            <a
              href={`/work/${activeProject.slug}`}
              onClick={(e) => {
                e.preventDefault();
                navigateWithTransition(`/work/${activeProject.slug}`);
              }}
              className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#5A1013] to-[#E8272A] px-5 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-white transition-transform hover:scale-105"
            >
              Open
              <ArrowUpRight className="h-4 w-4" />
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
