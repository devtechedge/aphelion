"use client";

import * as THREE from "three";
import { useMemo } from "react";
import { sampleOrbit, MU_SOL } from "@/lib/kepler";
import type { KeplerElements } from "@/lib/kepler";
import { useSceneStore } from "@/store/sceneStore";

interface OrbitLineProps {
  id: string;
  elements: KeplerElements;
}

export function OrbitLine({ id, elements }: OrbitLineProps) {
  const selectedId = useSceneStore((s) => s.selectedBodyId);
  const active = selectedId === id;

  const line = useMemo(() => {
    const points = sampleOrbit(elements, MU_SOL, 160).map(
      (p) => new THREE.Vector3(p.x, p.y, p.z),
    );
    const geometry = new THREE.BufferGeometry().setFromPoints(points);
    const material = new THREE.LineBasicMaterial({
      color: active ? new THREE.Color("#ffb36b") : new THREE.Color("#2f4a6f"),
      transparent: true,
      opacity: active ? 0.85 : 0.35,
    });
    return new THREE.Line(geometry, material);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, active]);

  return <primitive object={line} />;
}
