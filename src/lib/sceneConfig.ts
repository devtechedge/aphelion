import type { KeplerElements } from "./kepler";

export type PlanetStyle =
  | "rocky"
  | "desert"
  | "cloudGiant"
  | "ringedGiant"
  | "ice"
  | "molten";

export interface PlanetConfig {
  id: string;
  name: string;
  /** Radius in AU (scaled for visual readability). */
  radius: number;
  style: PlanetStyle;
  elements: KeplerElements;
  /** Seed for all procedural variation of this body. */
  seed: string;
  /** Base albedo color shown before shader variation. */
  baseColor: string;
  /** Short one-line description for the inspection panel. */
  description: string;
  /** Display order in lists. */
  order: number;
}

export const SUN_ID = "sun";

export const SUN_CONFIG = {
  id: SUN_ID,
  name: "Helios",
  radius: 0.42,
  baseColor: "#ffb36b",
  seed: "aphelion-sun",
  description: "G-type star. The system's single gravitational anchor.",
};

export const PLANETS: PlanetConfig[] = [
  {
    id: "meridian",
    name: "Meridian",
    radius: 0.055,
    style: "rocky",
    elements: { sma: 0.35, ecc: 0.12, inc: 0.06, raan: 0.4, argp: 0.9, m0: 0.2 },
    seed: "aphelion-meridian",
    baseColor: "#9a8f86",
    description: "Cratered inner rock. Probes start here.",
    order: 1,
  },
  {
    id: "calyx",
    name: "Calyx",
    radius: 0.07,
    style: "desert",
    elements: { sma: 0.62, ecc: 0.05, inc: 0.02, raan: 2.1, argp: 0.3, m0: 3.1 },
    seed: "aphelion-calyx",
    baseColor: "#c9a26b",
    description: "Dune world with silicate haze bands.",
    order: 2,
  },
  {
    id: "vireo",
    name: "Vireo",
    radius: 0.12,
    style: "cloudGiant",
    elements: { sma: 1.0, ecc: 0.03, inc: 0.0, raan: 0.0, argp: 0.0, m0: 0.0 },
    seed: "aphelion-vireo",
    baseColor: "#b9c4d4",
    description: "Banded gas giant. First deep transfer target.",
    order: 3,
  },
  {
    id: "ringmar",
    name: "Ringmar",
    radius: 0.16,
    style: "ringedGiant",
    elements: { sma: 1.7, ecc: 0.06, inc: 0.05, raan: 1.2, argp: 2.4, m0: 4.4 },
    seed: "aphelion-ringmar",
    baseColor: "#d8bf9f",
    description: "Ringed giant used for gravity-assist routes.",
    order: 4,
  },
  {
    id: "glaciel",
    name: "Glaciel",
    radius: 0.09,
    style: "ice",
    elements: { sma: 2.6, ecc: 0.09, inc: 0.1, raan: 3.0, argp: 1.1, m0: 1.8 },
    seed: "aphelion-glaciel",
    baseColor: "#a8c8e8",
    description: "Cracked ice world at the outer fringe.",
    order: 5,
  },
  {
    id: "pyre",
    name: "Pyre",
    radius: 0.1,
    style: "molten",
    elements: { sma: 3.8, ecc: 0.15, inc: 0.08, raan: 4.2, argp: 2.0, m0: 5.2 },
    seed: "aphelion-pyre",
    baseColor: "#d96a3a",
    description: "Molten tectonics world on a wild orbit.",
    order: 6,
  },
];

export const PLANET_BY_ID: Record<string, PlanetConfig> = Object.fromEntries(
  PLANETS.map((p) => [p.id, p]),
);

/** Asteroid belt between these radii (AU). */
export const BELT = {
  innerRadius: 1.15,
  outerRadius: 1.55,
  count: 400,
};

export const PROBE_CONFIG = {
  id: "probe",
  name: "Kestrel",
  radius: 0.018,
  startBodyId: "meridian",
  dvBudget: 0.1,
  maxDrift: 0.035,
};

export type CameraMode = "map" | "inspect" | "fly";

export const CAMERA_PRESETS = {
  map: {
    position: [0, 7.5, 11] as [number, number, number],
    target: [0, 0, 0] as [number, number, number],
    minDistance: 1.4,
    maxDistance: 16,
  },
  inspect: {
    minDistanceFactor: 2.6,
    autoOrbitSpeed: 0.12,
  },
  fly: {
    chaseOffset: [0, 0.35, 0.6] as [number, number, number],
    rotationSpeed: 0.45,
  },
};

export const TIME_SCALES = [
  { label: "0.1x", value: 0.1 },
  { label: "1x", value: 1 },
  { label: "10x", value: 10 },
  { label: "100x", value: 100 },
  { label: "1000x", value: 1000 },
] as const;

export const TIME_SCALE_DEFAULT = 10;

export const MISSION_TRANSLATIONS: Record<string, string> = {
  meridian: "Meridian",
  calyx: "Calyx",
  vireo: "Vireo",
  ringmar: "Ringmar",
  glaciel: "Glaciel",
  pyre: "Pyre",
};

export const MIN_TOUCH_TARGET = 44;
