"use client";

import * as THREE from "three";
import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { makeStarfieldMaterial } from "@/lib/planetShaders";

export function Starfield() {
  const material = useMemo(() => makeStarfieldMaterial(), []);
  const matRef = useRef<THREE.ShaderMaterial>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (matRef.current) {
      matRef.current.uniforms.uTime.value = t;
    }
  });

  return (
    <mesh>
      <sphereGeometry args={[42, 32, 24]} />
      <primitive object={material} ref={matRef} attach="material" />
    </mesh>
  );
}
