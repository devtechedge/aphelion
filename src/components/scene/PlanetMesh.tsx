"use client";

import * as THREE from "three";
import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import type { ThreeEvent } from "@react-three/fiber";
import { makePlanetMaterial, makeRingMaterial } from "@/lib/planetShaders";
import type { PlanetConfig } from "@/lib/sceneConfig";
import { useSceneStore } from "@/store/sceneStore";
import { SIM } from "@/lib/simulation";

function deriveColors(baseHex: string) {
  const base = new THREE.Color(baseHex);
  const light = base.clone().offsetHSL(0, 0.06, 0.1);
  const dark = base.clone().offsetHSL(0, -0.05, -0.18);
  return { a: base.getStyle(), b: light.getStyle(), c: dark.getStyle() };
}

export function PlanetMesh({ planet }: { planet: PlanetConfig }) {
  const meshRef = useRef<THREE.Mesh>(null);
  const ringRef = useRef<THREE.Mesh>(null);

  const seed = useMemo(() => {
    let h = 2166136261;
    for (let i = 0; i < planet.seed.length; i += 1) {
      h ^= planet.seed.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }, [planet.seed]);

  const material = useMemo(
    () => makePlanetMaterial(planet.style, deriveColors(planet.baseColor), seed),
    [planet, seed],
  );

  const ringMaterial = useMemo(() => makeRingMaterial(), []);
  const matRef = useRef<THREE.ShaderMaterial>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (matRef.current) {
      matRef.current.uniforms.uTime.value = t;
    }
    const body = SIM.bodies.get(planet.id);
    if (body && meshRef.current) {
      meshRef.current.position.copy(body.position);
    }
    if (ringRef.current && body) {
      ringRef.current.position.copy(body.position);
    }
  });

  const select = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    useSceneStore.getState().selectBody(planet.id);
  };

  return (
    <group>
      <mesh ref={meshRef} onClick={select} data-testid={`planet-${planet.id}`}>
        <sphereGeometry args={[planet.radius, 40, 28]} />
        <primitive object={material} ref={matRef} attach="material" />
      </mesh>
      {planet.style === "ringedGiant" && (
        <mesh ref={ringRef} rotation={[-Math.PI / 2 + 0.32, 0.2, 0]} onClick={select}>
          <ringGeometry args={[planet.radius * 1.4, planet.radius * 2.25, 96]} />
          <primitive object={ringMaterial} attach="material" />
        </mesh>
      )}
    </group>
  );
}
