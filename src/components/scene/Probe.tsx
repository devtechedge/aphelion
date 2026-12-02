"use client";

import * as THREE from "three";
import { useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { sampleOrbit } from "@/lib/kepler";
import { SIM } from "@/lib/simulation";

export function Probe() {
  const groupRef = useRef<THREE.Group>(null);
  const flameRef = useRef<THREE.Mesh>(null);
  const frameCount = useRef(0);

  const trailMaterial = useMemo(
    () =>
      new THREE.LineBasicMaterial({
        color: new THREE.Color("#7fd8ff"),
        transparent: true,
        opacity: 0.5,
      }),
    [],
  );

  const [trailLine, setTrailLine] = useState<THREE.Line>(
    () => new THREE.Line(new THREE.BufferGeometry(), trailMaterial),
  );

  useFrame(() => {
    const probe = SIM.probe;
    if (!probe || !groupRef.current) {
      return;
    }
    groupRef.current.position.copy(probe.position);
    if (flameRef.current) {
      const burnScale = probe.thrusting ? 1 + Math.random() * 0.5 : 0.01;
      flameRef.current.scale.set(1, burnScale, 1);
    }
    frameCount.current += 1;
    if (frameCount.current % 8 === 0) {
      const points = sampleOrbit(probe.elements, SIM.mu, 96).map(
        (p) => new THREE.Vector3(p.x, p.y, p.z),
      );
      setTrailLine((prev) => {
        prev.geometry.dispose();
        prev.geometry = new THREE.BufferGeometry().setFromPoints(points);
        return prev;
      });
    }
  });

  return (
    <group ref={groupRef} data-testid="probe">
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.008, 0.012, 0.03, 10]} />
        <meshStandardMaterial color="#dfe9f2" metalness={0.7} roughness={0.3} />
      </mesh>
      <mesh position={[0, -0.02, 0]} ref={flameRef}>
        <coneGeometry args={[0.005, 0.02, 8]} />
        <meshBasicMaterial color="#7fd8ff" transparent opacity={0.8} />
      </mesh>
      <pointLight intensity={0.8} distance={0.5} color="#7fd8ff" />
      <primitive object={trailLine} />
    </group>
  );
}
