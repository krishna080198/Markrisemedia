"use client";

import React, { useEffect, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useGlobal } from "@/components/GlobalContext";

function FloatingValues() {
  const { reducedMotion } = useGlobal();
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state, delta) => {
    if (reducedMotion || !groupRef.current) return;
    const t = state.clock.elapsedTime;
    const dt = Math.min(delta, 0.05);
    groupRef.current.children.forEach((child, i) => {
      child.rotation.x += dt * (0.25 + i * 0.07);
      child.rotation.y += dt * (0.32 + i * 0.05);
      child.position.y = Math.sin(t * 0.9 + i * 1.4) * 0.28;
    });
  });

  return (
    <>
      <ambientLight intensity={0.45} />
      <pointLight position={[5, 4, 6]} intensity={2.4} color="#E8272A" />
      <pointLight position={[-5, -2, 4]} intensity={1.1} color="#FFFFFF" />
      <group ref={groupRef}>
        <mesh position={[-3.0, 0, 0]}>
          <octahedronGeometry args={[0.92, 0]} />
          <meshStandardMaterial color="#0F0E0F" metalness={0.75} roughness={0.2} />
        </mesh>
        <mesh position={[-1.0, 0, 0.3]}>
          <torusKnotGeometry args={[0.58, 0.16, 72, 16]} />
          <meshStandardMaterial color="#E8272A" emissive="#5A1013" emissiveIntensity={0.8} roughness={0.25} />
        </mesh>
        <mesh position={[1.1, 0, -0.2]}>
          <icosahedronGeometry args={[0.85, 0]} />
          <meshBasicMaterial color="#E8272A" wireframe />
        </mesh>
        <mesh position={[3.1, 0, 0.1]}>
          <dodecahedronGeometry args={[0.84, 0]} />
          <meshStandardMaterial color="#FFFFFF" metalness={0.3} roughness={0.3} wireframe />
        </mesh>
      </group>
    </>
  );
}

export function AboutShapesCanvas() {
  const { webglSupported } = useGlobal();
  const [visible, setVisible] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => setVisible(entry.isIntersecting),
      { rootMargin: "150px" }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  if (!webglSupported) return null;

  return (
    <div ref={ref} className="relative h-[220px] w-full sm:h-[260px]">
      {visible && (
        <Canvas
          dpr={[1, 1.5]}
          camera={{ position: [0, 0, 6.2], fov: 44 }}
          gl={{ alpha: true, antialias: true }}
        >
          <FloatingValues />
        </Canvas>
      )}
    </div>
  );
}
