/**
 * Pure orbital mechanics for the Aphelion simulation.
 *
 * Units: distances in AU, time in years, mu in AU^3 / year^2.
 * The host star uses mu = 4 * PI^2 (a solar-mass star in these units).
 *
 * All functions are pure and framework-free so they can be unit tested
 * without a DOM or WebGL context.
 */

export interface KeplerElements {
  /** Semi-major axis in AU. */
  sma: number;
  /** Eccentricity, 0 <= e < 1. */
  ecc: number;
  /** Inclination in radians. */
  inc: number;
  /** Longitude of the ascending node in radians. */
  raan: number;
  /** Argument of periapsis in radians. */
  argp: number;
  /** Mean anomaly at epoch in radians. */
  m0: number;
}

export interface Vec3 {
  x: number;
  y: number;
  z: number;
}

export const MU_SOL = 4 * Math.PI * Math.PI;

export function meanMotion(mu: number, sma: number): number {
  return Math.sqrt(mu / (sma * sma * sma));
}

export function orbitalPeriod(mu: number, sma: number): number {
  return (2 * Math.PI) / meanMotion(mu, sma);
}

/** Solve Kepler's equation M = E - e * sin(E) for the eccentric anomaly. */
export function solveKepler(M: number, e: number, tolerance = 1e-9): number {
  let E = e < 0.8 ? M : Math.PI;
  for (let i = 0; i < 32; i += 1) {
    const f = E - e * Math.sin(E) - M;
    const fp = 1 - e * Math.cos(E);
    const dE = f / fp;
    E -= dE;
    if (Math.abs(dE) < tolerance) {
      break;
    }
  }
  return E;
}

/** Position on an orbit at time t (years after epoch) in the orbital plane. */
export function positionInPlane(
  el: KeplerElements,
  mu: number,
  t: number,
): Vec3 {
  const M = el.m0 + meanMotion(mu, el.sma) * t;
  const E = solveKepler(M, el.ecc);
  const a = el.sma;
  const x = a * (Math.cos(E) - el.ecc);
  const y = a * Math.sqrt(1 - el.ecc * el.ecc) * Math.sin(E);
  return { x, y, z: 0 };
}

/** Rotate an in-plane position into 3D space using the orbital orientation. */
export function applyOrientation(el: KeplerElements, p: Vec3): Vec3 {
  const { inc, raan, argp } = el;
  const cw = Math.cos(raan);
  const sw = Math.sin(raan);
  const ci = Math.cos(inc);
  const si = Math.sin(inc);
  const cg = Math.cos(argp);
  const sg = Math.sin(argp);

  // Rotate by argp about Z, then by inc about X, then by raan about Z.
  const x1 = p.x * cg - p.y * sg;
  const y1 = p.x * sg + p.y * cg;
  const z1 = 0;

  const x2 = x1;
  const y2 = y1 * ci - z1 * si;
  const z2 = y1 * si + z1 * ci;

  const x3 = x2 * cw - y2 * sw;
  const y3 = x2 * sw + y2 * cw;
  return { x: x3, y: y3, z: z2 };
}

/** State vector (position + velocity) at time t. */
export function stateAt(el: KeplerElements, mu: number, t: number): {
  position: Vec3;
  velocity: Vec3;
} {
  const M = el.m0 + meanMotion(mu, el.sma) * t;
  const E = solveKepler(M, el.ecc);
  const a = el.sma;
  const e = el.ecc;

  const xE = a * (Math.cos(E) - e);
  const yE = a * Math.sqrt(1 - e * e) * Math.sin(E);

  const n = meanMotion(mu, a);
  const r = a * (1 - e * Math.cos(E));
  const vx = (-a * n * Math.sin(E)) / r;
  const vy = (a * n * Math.sqrt(1 - e * e) * Math.cos(E)) / r;

  const position = applyOrientation(el, { x: xE, y: yE, z: 0 });
  const velocity = applyOrientation(el, { x: vx, y: vy, z: 0 });
  return { position, velocity };
}

/** Sample the full orbit ellipse as N points for drawing the orbit line. */
export function sampleOrbit(el: KeplerElements, mu: number, points = 128): Vec3[] {
  const out: Vec3[] = [];
  const period = orbitalPeriod(mu, el.sma);
  for (let i = 0; i < points; i += 1) {
    const t = (i / points) * period;
    out.push(applyOrientation(el, positionInPlane(el, mu, t)));
  }
  return out;
}

/** Distance between two positions. */
export function distance(a: Vec3, b: Vec3): number {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  const dz = a.z - b.z;
  return Math.sqrt(dx * dx + dy * dy + dz * dz);
}

/**
 * Hohmann transfer delta-v between two circular coplanar orbits.
 * Returns the total delta-v magnitude (two burns) in AU / year.
 */
export function hohmannDeltaV(mu: number, r1: number, r2: number): number {
  const v1 = Math.sqrt(mu / r1);
  const v2 = Math.sqrt(mu / r2);
  const dv1 = v1 * (Math.sqrt((2 * r2) / (r1 + r2)) - 1);
  const dv2 = v2 * (1 - Math.sqrt((2 * r1) / (r1 + r2)));
  return Math.abs(dv1) + Math.abs(dv2);
}

/** True anomaly from mean anomaly (for phase angle logic). */
export function trueAnomaly(el: KeplerElements, mu: number, t: number): number {
  const M = el.m0 + meanMotion(mu, el.sma) * t;
  const E = solveKepler(M, el.ecc);
  return 2 * Math.atan2(Math.sqrt(1 + el.ecc) * Math.sin(E / 2), Math.sqrt(1 - el.ecc) * Math.cos(E / 2));
}

/**
 * Simulated orbital period after scaling the body's effective mass.
 * A larger mass factor tightens the orbit's period (faster motion).
 */
export function periodWithMassFactor(basePeriod: number, massFactor: number): number {
  const clamped = Math.max(0.25, Math.min(4, massFactor));
  return basePeriod / Math.sqrt(clamped);
}
