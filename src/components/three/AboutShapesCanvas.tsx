"use client";

import React, { useEffect, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { useGlobal } from "@/components/GlobalContext";

function FloatingValues() {
  const { reducedMotion } = useGlobal();
  const groupRef = useRef<THREE.Group>(null);
  const { viewport } = useThree();
  const layoutWidth = Math.min(viewport.width, 8.4);
  const shapeScale = Math.min(1, layoutWidth / 6.5);
  const positions = [-0.36, -0.12, 0.12, 0.36];

  useFrame((state, delta) => {
    if (reducedMotion || !groupRef.current) return;
    const t = state.clock.elapsedTime;
    const dt = Math.min(delta, 0.05);
    groupRef.current.children.forEach((child, i) => {
      child.rotation.y += dt * (0.22 + i * 0.06);
      child.rotation.x = Math.sin(t * 0.45 + i) * 0.12;
      child.position.y = Math.sin(t * 0.8 + i * 1.4) * 0.2;
    });
  });

  return (
    <>
      <ambientLight intensity={0.65} />
      <directionalLight position={[0, 4, 5]} intensity={2.2} color="#FFFFFF" />
      <pointLight position={[4, 2, 3]} intensity={18} distance={12} color="#E8272A" />
      <pointLight position={[-4, -1, 2]} intensity={12} distance={10} color="#FFFFFF" />
      <group ref={groupRef}>
        <group position={[positions[0] * layoutWidth, 0, 0]} scale={shapeScale}>
          <mesh>
            <octahedronGeometry args={[0.68, 0]} />
            <meshPhysicalMaterial color="#171416" metalness={0.82} roughness={0.2} clearcoat={1} />
          </mesh>
          <mesh scale={1.08}>
            <octahedronGeometry args={[0.68, 0]} />
            <meshBasicMaterial color="#E8272A" wireframe transparent opacity={0.62} />
          </mesh>
        </group>
        <group position={[positions[1] * layoutWidth, 0, 0]} scale={shapeScale}>
          <mesh>
            <torusKnotGeometry args={[0.48, 0.14, 120, 20, 2, 3]} />
            <meshPhysicalMaterial
              color="#E8272A"
              emissive="#5A1013"
              emissiveIntensity={0.55}
              metalness={0.58}
              roughness={0.2}
              clearcoat={1}
            />
          </mesh>
          <mesh rotation={[Math.PI / 2.5, 0.3, 0]}>
            <torusGeometry args={[0.78, 0.018, 8, 96]} />
            <meshBasicMaterial color="#FFFFFF" transparent opacity={0.8} />
          </mesh>
        </group>
        <group position={[positions[2] * layoutWidth, 0, 0]} scale={shapeScale}>
          <mesh>
            <icosahedronGeometry args={[0.65, 1]} />
            <meshPhysicalMaterial
              color="#E8272A"
              emissive="#E8272A"
              emissiveIntensity={0.22}
              metalness={0.35}
              roughness={0.26}
              wireframe
            />
          </mesh>
          <mesh>
            <icosahedronGeometry args={[0.28, 1]} />
            <meshStandardMaterial color="#FFFFFF" metalness={0.65} roughness={0.18} />
          </mesh>
        </group>
        <group position={[positions[3] * layoutWidth, 0, 0]} scale={shapeScale}>
          <mesh rotation={[0.2, 0.2, 0]}>
            <dodecahedronGeometry args={[0.62, 0]} />
            <meshPhysicalMaterial color="#F4F1F1" metalness={0.62} roughness={0.24} clearcoat={1} />
          </mesh>
          <mesh rotation={[Math.PI / 2, 0.4, 0]}>
            <torusGeometry args={[0.82, 0.025, 10, 96]} />
            <meshBasicMaterial color="#E8272A" />
          </mesh>
        </group>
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
    <div
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none relative h-[210px] w-full sm:h-[250px]"
    >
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
