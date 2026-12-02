"use client";

import * as THREE from "three";
import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { SUN_RADIUS } from "@/lib/simulation";
import { makeSunMaterial } from "@/lib/planetShaders";

export function Sun() {
  const material = useMemo(() => makeSunMaterial(), []);
  const matRef = useRef<THREE.ShaderMaterial>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (matRef.current) {
      matRef.current.uniforms.uTime.value = t;
    }
  });

  return (
    <group>
      <mesh>
        <sphereGeometry args={[SUN_RADIUS, 48, 32]} />
        <primitive object={material} ref={matRef} attach="material" />
      </mesh>
      <pointLight intensity={2.2} distance={0} decay={0} color="#ffcf9e" />
    </group>
  );
}
