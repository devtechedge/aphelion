"use client";

import * as THREE from "three";
import { useLayoutEffect, useMemo, useRef } from "react";
import { BELT } from "@/lib/sceneConfig";
import { SeededRng } from "@/lib/rng";

export function AsteroidBelt() {
  const meshRef = useRef<THREE.InstancedMesh>(null);

  const matrices = useMemo(() => {
    const rng = new SeededRng("aphelion-belt");
    const out: THREE.Matrix4[] = [];
    for (let i = 0; i < BELT.count; i += 1) {
      const radius = rng.range(BELT.innerRadius, BELT.outerRadius);
      const angle = rng.range(0, Math.PI * 2);
      const scale = rng.range(0.5, 2.2);
      const matrix = new THREE.Matrix4().compose(
        new THREE.Vector3(Math.cos(angle) * radius, rng.range(-0.05, 0.05), Math.sin(angle) * radius),
        new THREE.Quaternion().setFromEuler(
          new THREE.Euler(rng.range(0, Math.PI), rng.range(0, Math.PI), rng.range(0, Math.PI)),
        ),
        new THREE.Vector3(scale, scale, scale),
      );
      out.push(matrix);
    }
    return out;
  }, []);

  useLayoutEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) {
      return;
    }
    matrices.forEach((m, i) => mesh.setMatrixAt(i, m));
    mesh.instanceMatrix.needsUpdate = true;
  }, [matrices]);

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, BELT.count]}>
      <icosahedronGeometry args={[0.012, 0]} />
      <meshStandardMaterial color="#8b8178" roughness={0.95} metalness={0.05} />
    </instancedMesh>
  );
}
