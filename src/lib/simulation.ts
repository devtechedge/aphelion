import * as THREE from "three";
import {
  MU_SOL,
  hohmannDeltaV,
  orbitalPeriod,
  stateAt,
  trueAnomaly,
} from "./kepler";
import type { KeplerElements, Vec3 } from "./kepler";
import { PROBE_CONFIG, PLANETS, SUN_CONFIG } from "./sceneConfig";
import { useSceneStore } from "@/store/sceneStore";

/**
 * Mutable simulation state shared between the frame loop and scene
 * components. Reads happen inside useFrame callbacks, so this stays out of
 * React's render path.
 */

export interface BodyState {
  id: string;
  name: string;
  radius: number;
  elements: KeplerElements;
  position: THREE.Vector3;
  periodYears: number;
}

export interface ProbeState {
  elements: KeplerElements;
  position: THREE.Vector3;
  velocity: THREE.Vector3;
  fuel: number;
  thrusting: boolean;
}

export const SIM = {
  tYears: 0,
  mu: MU_SOL,
  bodies: new Map<string, BodyState>(),
  probe: null as ProbeState | null,
  probeSpawned: false,
  lastTelemetryAt: 0,
};

const PROBE_FUEL_MAX = 0.12;
const BURN_DV = 0.004;
const ALIGNMENT_TOLERANCE = 0.18;
const SUCCESS_DISTANCE = 0.055;
const ESCAPE_SMA = 8;

function deepCopyElements(el: KeplerElements): KeplerElements {
  return { ...el };
}

function spawnProbe(): void {
  const start = PLANETS.find((p) => p.id === PROBE_CONFIG.startBodyId);
  if (!start) {
    return;
  }
  // Probe begins on a near-circular orbit just outside its home world.
  const elements: KeplerElements = {
    sma: start.elements.sma + 0.04,
    ecc: 0.02,
    inc: start.elements.inc,
    raan: start.elements.raan,
    argp: start.elements.argp,
    m0: start.elements.m0 + 0.15,
  };
  const s = stateAt(elements, SIM.mu, SIM.tYears);
  SIM.probe = {
    elements,
    position: new THREE.Vector3(s.position.x, s.position.y, s.position.z),
    velocity: new THREE.Vector3(s.velocity.x, s.velocity.y, s.velocity.z),
    fuel: PROBE_FUEL_MAX,
    thrusting: false,
  };
  SIM.probeSpawned = true;
}

export function initSimulation(): void {
  SIM.tYears = 0;
  SIM.mu = MU_SOL;
  SIM.bodies.clear();
  for (const p of PLANETS) {
    const s = stateAt(p.elements, SIM.mu, SIM.tYears);
    SIM.bodies.set(p.id, {
      id: p.id,
      name: p.name,
      radius: p.radius,
      elements: deepCopyElements(p.elements),
      position: new THREE.Vector3(s.position.x, s.position.y, s.position.z),
      periodYears: orbitalPeriod(SIM.mu, p.elements.sma),
    });
  }
  SIM.probeSpawned = false;
  SIM.probe = null;
  spawnProbe();
}

function angularSeparation(a: Vec3, b: Vec3): number {
  const la = Math.sqrt(a.x * a.x + a.y * a.y + a.z * a.z);
  const lb = Math.sqrt(b.x * b.x + b.y * b.y + b.z * b.z);
  if (la < 1e-9 || lb < 1e-9) {
    return 0;
  }
  const dot = (a.x * b.x + a.y * b.y + a.z * b.z) / (la * lb);
  return Math.acos(THREE.MathUtils.clamp(dot, -1, 1));
}

/** Rebuild orbital elements from a position and a purely tangential velocity. */
function elementsFromTangentialVelocity(
  pos: Vec3,
  speed: number,
  prev: KeplerElements,
  t: number,
): KeplerElements {
  const r = Math.sqrt(pos.x * pos.x + pos.y * pos.y + pos.z * pos.z);
  const mu = SIM.mu;
  const vEsc2 = (2 * mu) / r;
  const vSafe = Math.min(speed, Math.sqrt(vEsc2) * 0.98);
  const a = 1 / (2 / r - (vSafe * vSafe) / mu);
  const h = r * vSafe;
  const eSq = Math.max(0, 1 - (h * h) / (mu * a));
  const e = Math.sqrt(eSq);

  // Current longitude in the orbital plane (using the previous argument of
  // periapsis as a reference frame for the true anomaly).
  const n = Math.sqrt(mu / (a * a * a));
  const theta = trueAnomaly(prev, mu, t);
  const E = Math.atan2(
    Math.sin(theta) * Math.sqrt(1 - e * e),
    e + Math.cos(theta),
  );
  const M = E - e * Math.sin(E);
  const m0 = M - n * t;
  return { sma: a, ecc: e, inc: prev.inc, raan: prev.raan, argp: prev.argp, m0 };
}

function applyBurn(prograde: boolean): void {
  const probe = SIM.probe;
  if (!probe || probe.fuel <= 0) {
    return;
  }
  const dv = prograde ? BURN_DV : -BURN_DV;
  const currentSpeed = probe.velocity.length();
  const nextSpeed = Math.max(0.02, currentSpeed + dv);
  probe.elements = elementsFromTangentialVelocity(
    probe.position,
    nextSpeed,
    probe.elements,
    SIM.tYears,
  );
  probe.fuel = Math.max(0, probe.fuel - Math.abs(dv));
  probe.thrusting = true;
}

function executeTransfer(): boolean {
  const probe = SIM.probe;
  const store = useSceneStore.getState();
  const targetId = store.missionTargetId;
  if (!probe || !targetId) {
    return false;
  }
  const target = SIM.bodies.get(targetId);
  if (!target) {
    return false;
  }
  const r1 = probe.elements.sma;
  const r2 = target.elements.sma;
  const needed = hohmannDeltaV(SIM.mu, r1, r2);
  if (probe.fuel < needed) {
    return false;
  }
  // Transfer ellipse: periapsis at r1, apoapsis at r2.
  const smaT = (r1 + r2) / 2;
  const eccT = Math.abs(r2 - r1) / (r1 + r2);
  const nT = Math.sqrt(SIM.mu / (smaT * smaT * smaT));
  const elements: KeplerElements = {
    sma: smaT,
    ecc: eccT,
    inc: target.elements.inc,
    raan: target.elements.raan,
    argp: target.elements.argp,
    m0: -nT * SIM.tYears,
  };
  probe.elements = elements;
  probe.fuel = Math.max(0, probe.fuel - needed);
  probe.thrusting = true;
  store.setMissionStatus("inTransit");
  return true;
}

export interface TransferStatus {
  needed: number;
  ready: boolean;
  separation: number;
  targetId: string | null;
}

export function transferStatus(): TransferStatus {
  const store = useSceneStore.getState();
  const probe = SIM.probe;
  const tid = store.missionTargetId;
  if (!probe || !tid) {
    return { needed: 0, ready: false, separation: 0, targetId: tid };
  }
  const target = SIM.bodies.get(tid);
  if (!target) {
    return { needed: 0, ready: false, separation: 0, targetId: tid };
  }
  const r1 = probe.elements.sma;
  const r2 = target.elements.sma;
  const needed = hohmannDeltaV(SIM.mu, r1, r2);
  const sep = angularSeparation(probe.position, target.position);
  return {
    needed,
    ready: Math.abs(sep - Math.PI) < ALIGNMENT_TOLERANCE && probe.fuel >= needed,
    separation: sep,
    targetId: tid,
  };
}

export const PROBE_FUEL_MAX_VALUE = PROBE_FUEL_MAX;

export function advanceSimulation(dtReal: number): void {
  const store = useSceneStore.getState();
  if (store.paused) {
    return;
  }
  const dt = Math.min(dtReal, 0.05) * store.timeScale;
  SIM.tYears += dt;
  SIM.mu = MU_SOL * store.massFactor;

  for (const body of SIM.bodies.values()) {
    const s = stateAt(body.elements, SIM.mu, SIM.tYears);
    body.position.set(s.position.x, s.position.y, s.position.z);
  }

  const probe = SIM.probe;
  if (probe) {
    const s = stateAt(probe.elements, SIM.mu, SIM.tYears);
    probe.position.set(s.position.x, s.position.y, s.position.z);
    probe.velocity.set(s.velocity.x, s.velocity.y, s.velocity.z);
    probe.thrusting = false;

    // Mission logic.
    if (store.missionStatus === "inTransit" && store.missionTargetId) {
      const target = SIM.bodies.get(store.missionTargetId);
      if (target) {
        const d = probe.position.distanceTo(target.position);
        if (d < SUCCESS_DISTANCE) {
          store.setMissionStatus("success");
        } else if (probe.fuel <= 0 || probe.elements.sma > ESCAPE_SMA) {
          store.setMissionStatus("failed");
        }
      }
    }
  }

  // Throttled telemetry updates.
  if (probe && SIM.tYears - SIM.lastTelemetryAt > 0.02) {
    SIM.lastTelemetryAt = SIM.tYears;
    const target = store.missionTargetId ? SIM.bodies.get(store.missionTargetId) : null;
    const altitude = probe.position.length();
    store.setTelemetry({
      altitude,
      speed: probe.velocity.length(),
      fuel: probe.fuel,
      targetName: target ? target.name : "",
    });
  }
}

export const simActions = {
  applyBurn,
  executeTransfer,
  initSimulation,
};

/** Sun visual shading support (exposed for the scene component). */
export const SUN_RADIUS = SUN_CONFIG.radius;
