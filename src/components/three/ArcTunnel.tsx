"use client";

import React, { useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { useGlobal } from "@/components/GlobalContext";
import { usePathname } from "next/navigation";

interface TunnelArcProps {
  zOffset: number;
  index: number;
  total: number;
}

const ARC_RADII = [1.45, 2.25, 3.15];
const ARC_THICKNESS = [0.17, 0.11, 0.055];

export function ArcTunnelScene() {
  const { scrollProgressRef, scrollVelocityRef, mouseRef, reducedMotion } =
    useGlobal();
  const pathname = usePathname();
  const { camera, size } = useThree();
  const isMobile = size.width < 768;

  const groupRef = useRef<THREE.Group>(null);
  const heroArcsRef = useRef<THREE.Group>(null);
  const shockwaveRef = useRef<THREE.Mesh>(null);
  const coreRingRef = useRef<THREE.Mesh>(null);
  const speedLinesRef = useRef<THREE.InstancedMesh>(null);
  const tunnelGroupRef = useRef<THREE.Group>(null);

  const isHome = pathname === "/";

  // Build tunnel rings once (simplified count on mobile for 60fps)
  const tunnelCount = isMobile ? 14 : 24;
  const tunnelData = useMemo<TunnelArcProps[]>(() => {
    return Array.from({ length: tunnelCount }, (_, i) => ({
      zOffset: -i * 2.8,
      index: i,
      total: tunnelCount,
    }));
  }, [tunnelCount]);

  // Speed lines instanced matrix helper
  const lineCount = isMobile ? 55 : 130;
  const lineSpecs = useMemo(() => {
    const arr: { x: number; y: number; z: number; speed: number; len: number }[] =
      [];
    for (let i = 0; i < lineCount; i++) {
      const angle = (i / lineCount) * Math.PI * 2 + (i % 7) * 0.37;
      const radius = 3.2 + (i % 11) * 0.65;
      arr.push({
        x: Math.cos(angle) * radius,
        y: Math.sin(angle) * radius,
        z: -((i * 3.1) % 60),
        speed: 8 + (i % 5) * 4.5,
        len: 1.4 + (i % 4) * 0.9,
      });
    }
    return arr;
  }, [lineCount]);

  const dummy = useMemo(() => new THREE.Object3D(), []);
  const rollSmooth = useRef(0);
  const mouseSmooth = useRef({ x: 0, y: 0 });

  // Materials strictly in Markrise Media palette (#E8272A, #5A1013, #FFFFFF)
  const arcMaterials = useMemo(() => {
    return [
      new THREE.MeshStandardMaterial({
        color: "#E8272A",
        emissive: "#E8272A",
        emissiveIntensity: 1.35,
        roughness: 0.25,
        metalness: 0.35,
      }),
      new THREE.MeshStandardMaterial({
        color: "#9E191C",
        emissive: "#E8272A",
        emissiveIntensity: 0.72,
        roughness: 0.32,
        metalness: 0.4,
      }),
      new THREE.MeshStandardMaterial({
        color: "#5A1013",
        emissive: "#5A1013",
        emissiveIntensity: 0.55,
        roughness: 0.42,
        metalness: 0.5,
      }),
    ];
  }, []);

  // Arc geometries oriented to open to the RIGHT (matching uploaded logo)
  const heroArcGeoms = useMemo(() => {
    return ARC_RADII.map(
      (r, idx) =>
        new THREE.TorusGeometry(r, ARC_THICKNESS[idx], 18, 64, Math.PI * 1.06)
    );
  }, []);

  const tunnelRingGeom = useMemo(
    () => new THREE.TorusGeometry(3.8, 0.055, 10, 56, Math.PI * 1.25),
    []
  );

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const scroll = scrollProgressRef.current;
    const vel = scrollVelocityRef.current;

    // Smooth mouse parallax
    mouseSmooth.current.x = THREE.MathUtils.lerp(
      mouseSmooth.current.x,
      reducedMotion ? 0 : mouseRef.current.x,
      dt * 3.5
    );
    mouseSmooth.current.y = THREE.MathUtils.lerp(
      mouseSmooth.current.y,
      reducedMotion ? 0 : mouseRef.current.y,
      dt * 3.5
    );

    // Camera journey on Home vs calm subtle backdrop on inner pages
    const targetZ = isHome
      ? THREE.MathUtils.lerp(9.2, -32, Math.min(1, scroll * 1.05))
      : 10.5;
    camera.position.z = THREE.MathUtils.lerp(
      camera.position.z,
      targetZ,
      dt * 3.2
    );
    camera.position.x = THREE.MathUtils.lerp(
      camera.position.x,
      mouseSmooth.current.x * (isHome ? 1.1 : 0.45),
      dt * 3
    );
    camera.position.y = THREE.MathUtils.lerp(
      camera.position.y,
      mouseSmooth.current.y * (isHome ? 0.65 : 0.3),
      dt * 3
    );

    // Subtle camera roll based on scroll velocity
    const targetRoll = reducedMotion
      ? 0
      : THREE.MathUtils.clamp(vel * 0.0085, -0.22, 0.22);
    rollSmooth.current = THREE.MathUtils.lerp(
      rollSmooth.current,
      targetRoll,
      dt * 4.5
    );
    camera.rotation.z = rollSmooth.current;
    camera.lookAt(0, 0, isHome ? camera.position.z - 10 : -4);

    // Hero logo-matching signal arcs breathe & tilt softly
    if (heroArcsRef.current) {
      const breathe = reducedMotion ? 1 : 1 + Math.sin(t * 1.25) * 0.035;
      heroArcsRef.current.scale.setScalar(breathe);
      heroArcsRef.current.rotation.y =
        mouseSmooth.current.x * 0.32 + (reducedMotion ? 0 : Math.sin(t * 0.45) * 0.1);
      heroArcsRef.current.rotation.x =
        -mouseSmooth.current.y * 0.22 + (reducedMotion ? 0 : Math.cos(t * 0.35) * 0.06);
    }

    // Hollow red center ring pulses like Markrise logo
    if (coreRingRef.current) {
      const pulse = reducedMotion ? 1 : 1 + Math.sin(t * 2.6) * 0.08;
      coreRingRef.current.scale.setScalar(pulse);
    }

    // Expanding shockwave ring from the center dot
    if (shockwaveRef.current && !reducedMotion) {
      const phase = (t * 0.48) % 1;
      const scale = 0.6 + phase * 6.2;
      shockwaveRef.current.scale.setScalar(scale);
      const mat = shockwaveRef.current.material as THREE.MeshBasicMaterial;
      mat.opacity = (1 - phase) * 0.48;
    }

    // Subtle rotation of tunnel rings
    if (tunnelGroupRef.current && !reducedMotion) {
      tunnelGroupRef.current.children.forEach((child, i) => {
        child.rotation.z =
          Math.PI * 0.47 +
          Math.sin(t * 0.35 + i * 0.45) * 0.16 +
          scroll * 2.2 * (i % 2 === 0 ? 1 : -1);
      });
    }

    // Speed lines rush along Z
    if (speedLinesRef.current) {
      const speedBoost = reducedMotion ? 0.1 : 1 + Math.min(4, Math.abs(vel) * 0.12);
      for (let i = 0; i < lineSpecs.length; i++) {
        const spec = lineSpecs[i];
        spec.z += dt * spec.speed * speedBoost * 0.35;
        if (spec.z > 10) spec.z = -52;
        dummy.position.set(spec.x, spec.y, spec.z);
        dummy.scale.set(1, 1, spec.len * (0.7 + speedBoost * 0.35));
        dummy.updateMatrix();
        speedLinesRef.current.setMatrixAt(i, dummy.matrix);
      }
      speedLinesRef.current.instanceMatrix.needsUpdate = true;
    }
  });

  return (
    <group ref={groupRef}>
      <ambientLight intensity={0.28} color="#FFFFFF" />
      <pointLight position={[6, 4, 10]} intensity={2.4} color="#E8272A" distance={38} />
      <pointLight position={[-6, -3, 6]} intensity={1.1} color="#FFFFFF" distance={26} />
      <pointLight position={[0, 0, -18]} intensity={3.2} color="#E8272A" distance={48} />

      {/* Hero Signal Arcs matching uploaded Markrise logo */}
      <group
        ref={heroArcsRef}
        position={[isHome ? 2.4 : 3.2, 0.15, isHome ? 0.5 : -2]}
        scale={isMobile ? 0.68 : 1.05}
      >
        {heroArcGeoms.map((geom, idx) => (
          <mesh
            key={idx}
            geometry={geom}
            material={arcMaterials[idx]}
            rotation={[0, 0, Math.PI * 0.47]}
          />
        ))}
        {/* Center hollow pulsing red ring */}
        <mesh ref={coreRingRef} position={[0.18, 0, 0]}>
          <torusGeometry args={[0.52, 0.22, 18, 48]} />
          <meshStandardMaterial
            color="#E8272A"
            emissive="#E8272A"
            emissiveIntensity={1.9}
            roughness={0.18}
          />
        </mesh>
        {/* Expanding shockwave ring */}
        <mesh ref={shockwaveRef} position={[0.18, 0, -0.1]}>
          <ringGeometry args={[0.8, 0.88, 64]} />
          <meshBasicMaterial
            color="#E8272A"
            transparent
            opacity={0.35}
            side={THREE.DoubleSide}
          />
        </mesh>
      </group>

      {/* Infinite-feel Arc Tunnel along -Z */}
      <group ref={tunnelGroupRef} position={[0, 0, -4]}>
        {tunnelData.map(({ zOffset, index, total }) => {
          const ratio = index / total;
          const color = ratio < 0.45 ? "#E8272A" : ratio < 0.78 ? "#9E191C" : "#5A1013";
          return (
            <mesh
              key={index}
              geometry={tunnelRingGeom}
              position={[0, 0, zOffset]}
              scale={0.85 + ratio * 1.15}
            >
              <meshStandardMaterial
                color={color}
                emissive={color}
                emissiveIntensity={0.45 + (1 - ratio) * 0.85}
                roughness={0.4}
                metalness={0.4}
                transparent
                opacity={isHome ? 0.58 - ratio * 0.3 : 0.22 - ratio * 0.12}
              />
            </mesh>
          );
        })}
      </group>

      {/* End-of-tunnel pulsing destination dot (Contact anchor) */}
      {isHome && (
        <mesh position={[0, 0, -39]}>
          <torusGeometry args={[1.1, 0.32, 20, 48]} />
          <meshStandardMaterial
            color="#E8272A"
            emissive="#E8272A"
            emissiveIntensity={2.2}
            toneMapped={false}
          />
        </mesh>
      )}

      {/* Instanced Speed Lines */}
      <instancedMesh
        ref={speedLinesRef}
        args={[undefined, undefined, lineSpecs.length]}
      >
        <boxGeometry args={[0.024, 0.024, 1]} />
        <meshBasicMaterial
          color="#E8272A"
          transparent
          opacity={isHome ? 0.48 : 0.2}
        />
      </instancedMesh>
    </group>
  );
}
