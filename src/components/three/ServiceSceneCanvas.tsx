"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useGlobal } from "@/components/GlobalContext";
import { ServiceItem } from "@/lib/brand";

const MOOD_VERT = /* glsl */ `
  uniform float uTime;
  uniform float uFreq;
  varying vec2 vUv;
  varying float vWave;
  void main() {
    vUv = uv;
    vec3 p = position;
    float w = sin(p.x * uFreq + uTime * 1.6) * cos(p.y * uFreq - uTime * 1.2) * 0.14;
    vWave = w;
    p += normal * w;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`;

const MOOD_FRAG = /* glsl */ `
  uniform float uMode;
  varying vec2 vUv;
  varying float vWave;
  void main() {
    vec3 dark = vec3(0.058, 0.055, 0.058);
    vec3 deep = vec3(0.353, 0.063, 0.075);
    vec3 red = vec3(0.910, 0.153, 0.165);
    vec3 white = vec3(1.0);
    float m = smoothstep(-0.14, 0.14, vWave);
    float stripe = smoothstep(0.45, 0.55, abs(sin((vUv.y + uMode * 0.25) * 18.0)));
    vec3 col = mix(dark, deep, m);
    col = mix(col, red, m * 0.8 + stripe * 0.18);
    col = mix(col, white, pow(m, 5.0) * 0.5);
    gl_FragColor = vec4(col, 1.0);
  }
`;

function MoodObject({ mood }: { mood: ServiceItem["shaderMood"] }) {
  const { reducedMotion } = useGlobal();
  const groupRef = useRef<THREE.Group>(null);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uFreq: {
        value:
          mood === "kinetic"
            ? 4.2
            : mood === "prism"
            ? 2.0
            : mood === "funnel"
            ? 3.6
            : 2.8,
      },
      uMode: {
        value: ["pulse", "kinetic", "prism", "aperture", "orbit", "funnel"].indexOf(
          mood
        ),
      },
    }),
    [mood]
  );

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    if (!reducedMotion) {
      uniforms.uTime.value += dt;
      if (groupRef.current) {
        groupRef.current.rotation.y += dt * 0.35;
        groupRef.current.rotation.x = Math.sin(uniforms.uTime.value * 0.4) * 0.18;
      }
    }
  });

  return (
    <group ref={groupRef}>
      <ambientLight intensity={0.45} />
      <pointLight position={[4, 4, 5]} intensity={2.2} color="#E8272A" />
      <pointLight position={[-4, -2, 3]} intensity={1.1} color="#FFFFFF" />

      {mood === "pulse" && (
        <>
          <mesh rotation={[0, 0, Math.PI / 2]}>
            <coneGeometry args={[1.15, 2.2, 32, 1, true]} />
            <meshStandardMaterial
              color="#5A1013"
              emissive="#E8272A"
              emissiveIntensity={0.4}
              wireframe
              side={THREE.DoubleSide}
            />
          </mesh>
          {[1.3, 1.85, 2.4].map((r, i) => (
            <mesh key={r} position={[0.45 + i * 0.35, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
              <torusGeometry args={[r * 0.65, 0.06 - i * 0.012, 12, 48, Math.PI * 1.4]} />
              <meshStandardMaterial
                color={i === 0 ? "#E8272A" : "#5A1013"}
                emissive="#E8272A"
                emissiveIntensity={1.1 - i * 0.25}
              />
            </mesh>
          ))}
        </>
      )}

      {mood === "kinetic" && (
        <>
          <mesh rotation={[0, 0, -Math.PI / 2]}>
            <coneGeometry args={[1.35, 2.2, 3]} />
            <shaderMaterial
              vertexShader={MOOD_VERT}
              fragmentShader={MOOD_FRAG}
              uniforms={uniforms}
            />
          </mesh>
          <mesh rotation={[0.4, 0.2, 0]}>
            <torusGeometry args={[1.95, 0.04, 12, 64]} />
            <meshBasicMaterial color="#FFFFFF" transparent opacity={0.45} />
          </mesh>
        </>
      )}

      {mood === "prism" && (
        <>
          <mesh rotation={[0.5, 0.6, 0]}>
            <boxGeometry args={[1.7, 1.7, 1.7, 6, 6, 6]} />
            <shaderMaterial
              vertexShader={MOOD_VERT}
              fragmentShader={MOOD_FRAG}
              uniforms={uniforms}
            />
          </mesh>
          <mesh rotation={[-0.3, 0.8, 0.4]}>
            <octahedronGeometry args={[2.0, 0]} />
            <meshBasicMaterial color="#E8272A" wireframe transparent opacity={0.5} />
          </mesh>
        </>
      )}

      {mood === "aperture" && (
        <>
          <mesh>
            <torusGeometry args={[1.45, 0.28, 24, 64]} />
            <shaderMaterial
              vertexShader={MOOD_VERT}
              fragmentShader={MOOD_FRAG}
              uniforms={uniforms}
            />
          </mesh>
          <mesh>
            <cylinderGeometry args={[0.95, 0.95, 0.45, 6, 1, true]} />
            <meshStandardMaterial
              color="#FFFFFF"
              emissive="#E8272A"
              emissiveIntensity={0.75}
              wireframe
              side={THREE.DoubleSide}
            />
          </mesh>
          <mesh>
            <torusGeometry args={[0.52, 0.12, 16, 48]} />
            <meshStandardMaterial color="#E8272A" emissive="#E8272A" emissiveIntensity={1.6} />
          </mesh>
        </>
      )}

      {mood === "orbit" && (
        <>
          <mesh>
            <sphereGeometry args={[0.85, 32, 32]} />
            <shaderMaterial
              vertexShader={MOOD_VERT}
              fragmentShader={MOOD_FRAG}
              uniforms={uniforms}
            />
          </mesh>
          {[0, 1, 2].map((i) => (
            <group key={i} rotation={[i * 0.85, i * 1.1, 0]}>
              <mesh>
                <torusGeometry args={[1.65 + i * 0.28, 0.025, 10, 64]} />
                <meshBasicMaterial color={i === 0 ? "#E8272A" : "#929292"} transparent opacity={0.65} />
              </mesh>
              <mesh position={[1.65 + i * 0.28, 0, 0]}>
                <sphereGeometry args={[0.16, 16, 16]} />
                <meshStandardMaterial color="#E8272A" emissive="#E8272A" emissiveIntensity={1.5} />
              </mesh>
            </group>
          ))}
        </>
      )}

      {mood === "funnel" && (
        <>
          {[0, 1, 2, 3, 4].map((i) => {
            const radius = 1.9 - i * 0.3;
            const y = 1.1 - i * 0.55;
            return (
              <mesh key={i} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}>
                <torusGeometry args={[radius, 0.08, 16, 48]} />
                <meshStandardMaterial
                  color={i === 4 ? "#FFFFFF" : i >= 2 ? "#E8272A" : "#5A1013"}
                  emissive="#E8272A"
                  emissiveIntensity={0.4 + i * 0.3}
                />
              </mesh>
            );
          })}
        </>
      )}
    </group>
  );
}

export function ServiceSceneCanvas({
  mood,
}: {
  mood: ServiceItem["shaderMood"];
}) {
  const { webglSupported } = useGlobal();
  const [visible, setVisible] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => setVisible(entry.isIntersecting),
      { rootMargin: "120px" }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  if (!webglSupported) {
    return (
      <div className="flex h-[280px] items-center justify-center rounded-3xl border border-[#E8272A]/30 bg-gradient-to-br from-[#5A1013]/35 to-[#0F0E0F]">
        <div className="h-32 w-32 rounded-full border-[10px] border-[#E8272A] shadow-[0_0_50px_rgba(232,39,42,0.5)]" />
      </div>
    );
  }

  return (
    <div ref={ref} className="relative h-[300px] w-full sm:h-[380px] lg:h-[440px]">
      {visible && (
        <Canvas
          dpr={[1, 1.25]}
          camera={{ position: [0, 0, 5.2], fov: 45 }}
          gl={{ alpha: true, antialias: false }}
        >
          <MoodObject mood={mood} />
        </Canvas>
      )}
    </div>
  );
}
