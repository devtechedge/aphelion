/**
 * Deterministic seeded random helpers. All procedural variation in the scene
 * derives from these, so renders are stable across runs and frames.
 */

export function hashString(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** mulberry32 PRNG. Returns a function yielding floats in [0, 1). */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Seeded RNG instance with a few ergonomic helpers. */
export class SeededRng {
  private next: () => number;

  constructor(seed: string | number) {
    const s = typeof seed === "string" ? hashString(seed) : seed;
    this.next = mulberry32(s);
  }

  float(): number {
    return this.next();
  }

  range(min: number, max: number): number {
    return min + (max - min) * this.next();
  }

  int(min: number, max: number): number {
    return Math.floor(this.range(min, max + 1));
  }

  pick<T>(items: readonly T[]): T {
    return items[Math.floor(this.next() * items.length)];
  }

  /** Value noise in 1D with smooth interpolation. */
  value1D(x: number): number {
    const xi = Math.floor(x);
    const xf = x - xi;
    const s = xf * xf * (3 - 2 * xf);
    const a = this.hashUnit(xi);
    const b = this.hashUnit(xi + 1);
    return a + (b - a) * s;
  }

  private hashUnit(n: number): number {
    const t = Math.sin(n * 127.1 + 311.7) * 43758.5453;
    return t - Math.floor(t);
  }
}
