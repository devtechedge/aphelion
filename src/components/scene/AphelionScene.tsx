"use client";

import * as THREE from "three";
import { useEffect } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { PLANETS } from "@/lib/sceneConfig";
import { advanceSimulation, initSimulation, SIM } from "@/lib/simulation";
import { useSceneStore } from "@/store/sceneStore";
import { Sun } from "./Sun";
import { Starfield } from "./Starfield";
import { PlanetMesh } from "./PlanetMesh";
import { OrbitLine } from "./OrbitLines";
import { AsteroidBelt } from "./AsteroidBelt";
import { Probe } from "./Probe";
import { CameraRig } from "./CameraRig";

function SimulationDriver() {
  useEffect(() => {
    initSimulation();
    return () => {
      SIM.bodies.clear();
    };
  }, []);

  useFrame((_, delta) => {
    advanceSimulation(delta);
  });

  return null;
}

export function AphelionScene() {
  const theme = useSceneStore((s) => s.theme);
  const skyColor = theme === "light" ? "#dbe4f2" : "#05070f";

  return (
    <Canvas
      dpr={[1, 1.75]}
      shadows={false}
      camera={{ position: [0, 7.5, 11], fov: 50, near: 0.01, far: 200 }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.1;
      }}
    >
      <color attach="background" args={[skyColor]} />
      <SimulationDriver />
      <hemisphereLight args={["#3a4a6a", "#241d18", 0.6]} />
      <directionalLight position={[5, 8, 3]} intensity={1.1} color="#ffe3bd" />
      <Sun />
      <Starfield />
      {PLANETS.map((planet) => (
        <group key={planet.id}>
          <OrbitLine id={planet.id} elements={planet.elements} />
          <PlanetMesh planet={planet} />
        </group>
      ))}
      <AsteroidBelt />
      <Probe />
      <CameraRig />
    </Canvas>
  );
}
