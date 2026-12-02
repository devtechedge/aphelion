"use client";

import * as THREE from "three";
import { useEffect, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import { CAMERA_PRESETS } from "@/lib/sceneConfig";
import { useSceneStore } from "@/store/sceneStore";
import { SIM } from "@/lib/simulation";

const FLY_ROTATION_SPEED = 0.004;
const LERP_FACTOR = 4;

export function CameraRig() {
  const camera = useThree((s) => s.camera);
  const gl = useThree((s) => s.gl);
  const mode = useSceneStore((s) => s.cameraMode);
  const selectedId = useSceneStore((s) => s.selectedBodyId);
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const flyYaw = useRef(0);
  const flyPitch = useRef(0.25);
  const dragging = useRef(false);
  const lastPointer = useRef({ x: 0, y: 0 });
  const inspectAngle = useRef(0);
  const initialPos = useRef<THREE.Vector3 | null>(null);

  useEffect(() => {
    const canvas = gl.domElement;
    const onDown = (e: PointerEvent) => {
      if (mode === "fly") {
        dragging.current = true;
        lastPointer.current = { x: e.clientX, y: e.clientY };
      }
    };
    const onMove = (e: PointerEvent) => {
      if (dragging.current && mode === "fly") {
        const dx = e.clientX - lastPointer.current.x;
        const dy = e.clientY - lastPointer.current.y;
        lastPointer.current = { x: e.clientX, y: e.clientY };
        flyYaw.current -= dx * FLY_ROTATION_SPEED;
        flyPitch.current = THREE.MathUtils.clamp(
          flyPitch.current - dy * FLY_ROTATION_SPEED,
          -1.1,
          1.1,
        );
      }
    };
    const onUp = () => {
      dragging.current = false;
    };
    canvas.addEventListener("pointerdown", onDown);
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerup", onUp);
    canvas.addEventListener("pointercancel", onUp);
    return () => {
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerup", onUp);
      canvas.removeEventListener("pointercancel", onUp);
    };
  }, [gl, mode]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    if (!initialPos.current) {
      initialPos.current = camera.position.clone();
    }
    inspectAngle.current += dt * CAMERA_PRESETS.inspect.autoOrbitSpeed;

    if (mode === "map") {
      return;
    }

    const probe = SIM.probe;
    if (mode === "fly" && probe) {
      const yaw = flyYaw.current;
      const pitch = flyPitch.current;
      const base = new THREE.Vector3(...CAMERA_PRESETS.fly.chaseOffset);
      const offset = base
        .clone()
        .applyAxisAngle(new THREE.Vector3(0, 1, 0), yaw)
        .applyAxisAngle(new THREE.Vector3(1, 0, 0), pitch);
      const target = probe.position.clone().add(offset);
      camera.position.lerp(target, 1 - Math.exp(-LERP_FACTOR * dt));
      camera.lookAt(probe.position);
      return;
    }

    if (mode === "inspect" && selectedId && SIM.bodies.has(selectedId)) {
      const body = SIM.bodies.get(selectedId)!;
      const radius = Math.max(body.radius, 0.02);
      const dist = radius * CAMERA_PRESETS.inspect.minDistanceFactor;
      const theta = inspectAngle.current;
      const phi = 1.15;
      const target = new THREE.Vector3(
        body.position.x + dist * Math.sin(phi) * Math.cos(theta),
        body.position.y + dist * Math.cos(phi),
        body.position.z + dist * Math.sin(phi) * Math.sin(theta),
      );
      camera.position.lerp(target, 1 - Math.exp(-LERP_FACTOR * dt));
      camera.lookAt(body.position);
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      enabled={mode === "map"}
      target={CAMERA_PRESETS.map.target}
      minDistance={CAMERA_PRESETS.map.minDistance}
      maxDistance={CAMERA_PRESETS.map.maxDistance}
      enableDamping
      dampingFactor={0.08}
      rotateSpeed={0.6}
      zoomSpeed={0.8}
      maxPolarAngle={Math.PI / 2 + 0.15}
    />
  );
}
