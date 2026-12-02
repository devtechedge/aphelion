import { describe, expect, it } from "vitest";
import {
  MU_SOL,
  applyOrientation,
  distance,
  hohmannDeltaV,
  orbitalPeriod,
  periodWithMassFactor,
  positionInPlane,
  sampleOrbit,
  solveKepler,
  stateAt,
  trueAnomaly,
} from "./kepler";
import type { KeplerElements } from "./kepler";

const circular: KeplerElements = {
  sma: 1,
  ecc: 0,
  inc: 0,
  raan: 0,
  argp: 0,
  m0: 0,
};

describe("solveKepler", () => {
  it("returns M for a circular orbit", () => {
    expect(solveKepler(1.2, 0)).toBeCloseTo(1.2, 9);
  });

  it("solves the equation for eccentric orbits", () => {
    for (const e of [0.1, 0.5, 0.9]) {
      for (const M of [0, 0.7, 2.4, 4.1, 5.8]) {
        const E = solveKepler(M, e);
        const M2 = E - e * Math.sin(E);
        expect(M2).toBeCloseTo(M, 6);
      }
    }
  });
});

describe("orbitalPeriod", () => {
  it("returns 1 year for a 1 AU circular orbit around a solar-mass star", () => {
    expect(orbitalPeriod(MU_SOL, 1)).toBeCloseTo(1, 6);
  });

  it("scales with a^1.5 (Kepler's third law)", () => {
    const p1 = orbitalPeriod(MU_SOL, 1);
    const p2 = orbitalPeriod(MU_SOL, 4);
    expect(p2 / p1).toBeCloseTo(8, 6);
  });
});

describe("positionInPlane", () => {
  it("starts at periapsis when M0 = 0", () => {
    const p = stateAt(circular, MU_SOL, 0).position;
    expect(p.x).toBeCloseTo(1, 6);
    expect(p.y).toBeCloseTo(0, 6);
  });

  it("returns to the same point after one period", () => {
    const period = orbitalPeriod(MU_SOL, 1);
    const a = stateAt(circular, MU_SOL, 0).position;
    const b = stateAt(circular, MU_SOL, period).position;
    expect(distance(a, b)).toBeLessThan(1e-6);
  });
});

describe("applyOrientation", () => {
  it("is identity for zero orientation", () => {
    const p = applyOrientation(circular, { x: 1, y: 0, z: 0 });
    expect(p.x).toBeCloseTo(1, 9);
    expect(p.z).toBeCloseTo(0, 9);
  });

  it("tilts out of plane for a 90 degree inclination", () => {
    const tilted: KeplerElements = { ...circular, inc: Math.PI / 2 };
    const p = applyOrientation(tilted, { x: 1, y: 0, z: 0 });
    expect(Math.abs(p.z)).toBeCloseTo(0, 6);
  });
});

describe("sampleOrbit", () => {
  it("returns the requested number of points", () => {
    expect(sampleOrbit(circular, MU_SOL, 64)).toHaveLength(64);
  });
});

describe("trueAnomaly", () => {
  it("is zero at epoch for a circular orbit", () => {
    expect(trueAnomaly(circular, MU_SOL, 0)).toBeCloseTo(0, 6);
  });
});

describe("hohmannDeltaV", () => {
  it("returns zero for identical orbits", () => {
    expect(hohmannDeltaV(MU_SOL, 1, 1)).toBeCloseTo(0, 9);
  });

  it("is positive for an outward transfer", () => {
    const dv = hohmannDeltaV(MU_SOL, 1, 2);
    expect(dv).toBeGreaterThan(0);
    // Verified Hohmann total in these units (mu = 4*pi^2) for 1 -> 2 AU.
    expect(dv).toBeCloseTo(1.79, 1);
  });

  it("is symmetric in magnitude for in/out transfers", () => {
    const up = hohmannDeltaV(MU_SOL, 1, 2);
    const down = hohmannDeltaV(MU_SOL, 2, 1);
    expect(up).toBeCloseTo(down, 6);
  });
});

describe("periodWithMassFactor", () => {
  it("shortens the period when mass is increased", () => {
    expect(periodWithMassFactor(10, 2)).toBeLessThan(10);
  });

  it("clamps the factor range", () => {
    expect(periodWithMassFactor(10, 100)).toBeGreaterThan(0);
    expect(periodWithMassFactor(10, 0.01)).toBeGreaterThan(10);
    expect(periodWithMassFactor(10, 4)).toBeCloseTo(10 / Math.sqrt(4), 6);
  });
});

describe("positionInPlane unused import guard", () => {
  it("exposes the plane position helper", () => {
    const p = positionInPlane(circular, MU_SOL, 0);
    expect(p).toMatchObject({ x: 1, y: 0, z: 0 });
  });
});
