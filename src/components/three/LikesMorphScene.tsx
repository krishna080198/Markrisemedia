"use client";

import React, { useMemo, useRef, useState, useEffect } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useGlobal } from "@/components/GlobalContext";

const VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uHover;
  uniform vec2 uMouse;
  varying vec3 vNormal;
  varying float vNoise;
  varying vec3 vPosition;

  // Compact 3D simplex-style wave displacement
  float wave(vec3 p) {
    return sin(p.x * 2.4 + uTime * 1.4) *
           cos(p.y * 2.2 - uTime * 1.1) *
           sin(p.z * 2.5 + uTime * 0.9);
  }

  void main() {
    vNormal = normalize(normalMatrix * normal);
    float n1 = wave(position + vec3(uMouse * 0.8, 0.0));
    float n2 = sin(position.x * 4.5 - uTime * 2.0 + position.y * 3.1) * 0.35;
    float disp = (n1 * 0.24 + n2 * 0.14) * (1.0 + uHover * 0.75);
    vNoise = disp;
    vec3 displaced = position + normal * disp;
    vPosition = displaced;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(displaced, 1.0);
  }
`;

const FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;
  varying vec3 vNormal;
  varying float vNoise;
  varying vec3 vPosition;

  void main() {
    vec3 viewDir = normalize(vec3(0.0, 0.0, 1.0));
    float fresnel = pow(1.0 - max(dot(vNormal, viewDir), 0.0), 2.5);

    vec3 black = vec3(0.058, 0.055, 0.058);    // #0F0E0F
    vec3 deepRed = vec3(0.353, 0.063, 0.075);  // #5A1013
    vec3 brightRed = vec3(0.910, 0.153, 0.165);// #E8272A
    vec3 white = vec3(1.0, 1.0, 1.0);

    float band = smoothstep(-0.22, 0.25, vNoise);
    vec3 col = mix(black, deepRed, band * 0.9);
    col = mix(col, brightRed, smoothstep(0.08, 0.26, vNoise) * 0.85 + fresnel * 0.85);
    col = mix(col, white, pow(fresnel, 4.2) * 0.65);

    gl_FragColor = vec4(col, 1.0);
  }
`;

function LiquidSphere({ hovered }: { hovered: boolean }) {
  const { mouseRef, reducedMotion } = useGlobal();
  const groupRef = useRef<THREE.Group>(null);
  const symbolRef = useRef<THREE.Group>(null);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uHover: { value: 0 },
      uMouse: { value: new THREE.Vector2(0, 0) },
    }),
    []
  );

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    if (!reducedMotion) {
      uniforms.uTime.value += dt;
    }
    uniforms.uHover.value = THREE.MathUtils.lerp(
      uniforms.uHover.value,
      hovered ? 1 : 0,
      dt * 4
    );
    uniforms.uMouse.value.x = THREE.MathUtils.lerp(
      uniforms.uMouse.value.x,
      mouseRef.current.x,
      dt * 3
    );
    uniforms.uMouse.value.y = THREE.MathUtils.lerp(
      uniforms.uMouse.value.y,
      mouseRef.current.y,
      dt * 3
    );

    if (groupRef.current && !reducedMotion) {
      groupRef.current.rotation.y += dt * 0.24;
      groupRef.current.rotation.x = THREE.MathUtils.lerp(
        groupRef.current.rotation.x,
        -mouseRef.current.y * 0.28,
        dt * 3
      );
    }

    if (symbolRef.current && !reducedMotion) {
      symbolRef.current.rotation.y = Math.sin(uniforms.uTime.value * 0.7) * 0.35;
      symbolRef.current.rotation.z = Math.cos(uniforms.uTime.value * 0.5) * 0.08;
    }
  });

  return (
    <>
      <ambientLight intensity={0.4} />
      <pointLight position={[4, 4, 6]} intensity={2.4} color="#E8272A" />
      <pointLight position={[-4, -2, 4]} intensity={1.1} color="#FFFFFF" />

      <group ref={groupRef}>
        <mesh>
          <icosahedronGeometry args={[1.65, 5]} />
          <shaderMaterial
            vertexShader={VERTEX_SHADER}
            fragmentShader={FRAGMENT_SHADER}
            uniforms={uniforms}
          />
        </mesh>
        {/* Outer wireframe ring */}
        <mesh rotation={[Math.PI / 3, 0.3, 0]}>
          <torusGeometry args={[2.35, 0.02, 12, 80]} />
          <meshBasicMaterial color="#E8272A" transparent opacity={0.55} />
        </mesh>
      </group>

      {/* Bold floating 3D "≠" bars crossing the liquid sphere */}
      <group ref={symbolRef} position={[0, 0, 2.05]}>
        <mesh position={[0, 0.28, 0]}>
          <boxGeometry args={[1.75, 0.22, 0.14]} />
          <meshStandardMaterial color="#FFFFFF" roughness={0.2} metalness={0.3} />
        </mesh>
        <mesh position={[0, -0.28, 0]}>
          <boxGeometry args={[1.75, 0.22, 0.14]} />
          <meshStandardMaterial color="#FFFFFF" roughness={0.2} metalness={0.3} />
        </mesh>
        <mesh rotation={[0, 0, -0.78]} position={[0, 0, 0.1]}>
          <boxGeometry args={[2.25, 0.24, 0.16]} />
          <meshStandardMaterial
            color="#E8272A"
            emissive="#E8272A"
            emissiveIntensity={0.85}
            roughness={0.2}
          />
        </mesh>
      </group>
    </>
  );
}

export function LikesMorphScene() {
  const { webglSupported } = useGlobal();
  const [hovered, setHovered] = useState(false);
  const [visible, setVisible] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = wrapperRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => setVisible(entry.isIntersecting),
      { rootMargin: "150px" }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  if (!webglSupported) {
    return (
      <div className="flex h-[320px] items-center justify-center sm:h-[420px]">
        <div className="flex h-56 w-56 items-center justify-center rounded-full border-2 border-[#E8272A]/70 bg-gradient-to-br from-[#5A1013] via-[#0F0E0F] to-[#E8272A]/40 shadow-[0_0_80px_rgba(232,39,42,0.35)]">
          <span className="font-display text-8xl text-white">≠</span>
        </div>
      </div>
    );
  }

  return (
    <div
      ref={wrapperRef}
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      className="relative h-[340px] w-full sm:h-[460px] lg:h-[520px]"
    >
      {visible && (
        <Canvas
          dpr={[1, 1.25]}
          camera={{ position: [0, 0, 5.4], fov: 46 }}
          gl={{ alpha: true, antialias: false }}
        >
          <LiquidSphere hovered={hovered} />
        </Canvas>
      )}
    </div>
  );
}
