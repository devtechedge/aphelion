import * as THREE from "three";
import type { PlanetStyle } from "./sceneConfig";

/**
 * Procedural surface shaders for the Aphelion worlds.
 * Every planet uses one ShaderMaterial; style differences come from
 * branchable uniforms and shared noise functions in the fragment shader.
 */

const NOISE_GLSL = /* glsl */ `
float hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  float a = hash12(i);
  float b = hash12(i + vec2(1.0, 0.0));
  float c = hash12(i + vec2(0.0, 1.0));
  float d = hash12(i + vec2(1.0, 1.0));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 5; i++) {
    v += a * noise(p);
    p = p * 2.03 + vec2(17.3, 9.1);
    a *= 0.5;
  }
  return v;
}
`;

const VERTEX_GLSL = /* glsl */ `
varying vec2 vUv;
varying vec3 vNormal;
varying vec3 vPos;

void main() {
  vUv = uv;
  vNormal = normalize(normalMatrix * normal);
  vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
  vPos = mvPosition.xyz;
  gl_Position = projectionMatrix * mvPosition;
}
`;

const COMMON_FRAG = /* glsl */ `
varying vec2 vUv;
varying vec3 vNormal;
varying vec3 vPos;

uniform float uTime;
uniform vec3 uColorA;
uniform vec3 uColorB;
uniform vec3 uColorC;
uniform float uSeed;

${NOISE_GLSL}

float polarNoise(vec3 p) {
  float lat = asin(clamp(p.y, -1.0, 1.0));
  float lon = atan(p.z, p.x);
  return fbm(vec2(lon * 3.0 + uSeed, lat * 4.0 + uSeed * 0.7) + uTime * 0.02);
}
`;

function fragmentForStyle(style: PlanetStyle): string {
  const common = COMMON_FRAG;
  switch (style) {
    case "rocky":
      return `${common}
void main() {
  float n = polarNoise(vNormal);
  float crater = step(0.82, noise(vUv * 24.0 + uSeed));
  vec3 col = mix(uColorA, uColorB, n);
  col = mix(col, uColorC, crater * 0.6);
  vec3 lightDir = normalize(vec3(0.4, 0.7, 0.6));
  float d = max(dot(vNormal, lightDir), 0.0);
  col *= 0.35 + 0.65 * d;
  col = pow(col, vec3(1.0 / 2.2));
  gl_FragColor = vec4(col, 1.0);
}`;
    case "desert":
      return `${common}
void main() {
  float n = polarNoise(vNormal);
  float dunes = smoothstep(0.25, 0.85, fbm(vUv * 12.0 + uSeed));
  vec3 col = mix(uColorA, uColorB, n);
  col = mix(col, uColorC, dunes * 0.7);
  vec3 lightDir = normalize(vec3(0.4, 0.7, 0.6));
  float d = max(dot(vNormal, lightDir), 0.0);
  col *= 0.4 + 0.6 * d;
  col = pow(col, vec3(1.0 / 2.2));
  gl_FragColor = vec4(col, 1.0);
}`;
    case "cloudGiant":
      return `${common}
void main() {
  float n = polarNoise(vNormal * 2.0);
  float bands = sin(vUv.y * 40.0 + n * 6.0);
  bands = bands * 0.5 + 0.5;
  vec3 col = mix(uColorA, uColorB, n);
  col = mix(col, uColorC, bands * 0.8);
  vec3 lightDir = normalize(vec3(0.4, 0.7, 0.6));
  float d = max(dot(vNormal, lightDir), 0.0);
  col *= 0.45 + 0.55 * d;
  col = pow(col, vec3(1.0 / 2.2));
  gl_FragColor = vec4(col, 1.0);
}`;
    case "ringedGiant":
      return `${common}
void main() {
  float n = polarNoise(vNormal * 1.6);
  float rings = sin(vUv.y * 34.0 + n * 5.0);
  rings = rings * 0.5 + 0.5;
  vec3 col = mix(uColorA, uColorB, n);
  col = mix(col, uColorC, rings * 0.9);
  vec3 lightDir = normalize(vec3(0.4, 0.7, 0.6));
  float d = max(dot(vNormal, lightDir), 0.0);
  col *= 0.4 + 0.6 * d;
  col = pow(col, vec3(1.0 / 2.2));
  gl_FragColor = vec4(col, 1.0);
}`;
    case "ice":
      return `${common}
void main() {
  float n = polarNoise(vNormal);
  float cracks = smoothstep(0.75, 0.95, noise(vUv * 30.0 + uSeed));
  vec3 col = mix(uColorA, uColorB, n);
  col = mix(col, uColorC, cracks * 0.5);
  vec3 lightDir = normalize(vec3(0.4, 0.7, 0.6));
  float d = max(dot(vNormal, lightDir), 0.0);
  col *= 0.5 + 0.5 * d;
  col = pow(col, vec3(1.0 / 2.2));
  gl_FragColor = vec4(col, 1.0);
}`;
    case "molten":
      return `${common}
void main() {
  float n = polarNoise(vNormal * 1.4);
  float glow = smoothstep(0.7, 0.98, fbm(vUv * 10.0 + uSeed + uTime * 0.05));
  vec3 col = mix(uColorA, uColorB, n);
  col = mix(col, uColorC, glow * 0.9);
  vec3 lightDir = normalize(vec3(0.4, 0.7, 0.6));
  float d = max(dot(vNormal, lightDir), 0.0);
  col *= 0.35 + 0.65 * d;
  col = pow(col, vec3(1.0 / 2.2));
  gl_FragColor = vec4(col, 1.0);
}`;
    default:
      return COMMON_FRAG;
  }
}

export function makePlanetMaterial(
  style: PlanetStyle,
  colors: { a: string; b: string; c: string },
  seed: number,
): THREE.ShaderMaterial {
  const c = (hex: string) => new THREE.Color(hex);
  return new THREE.ShaderMaterial({
    vertexShader: VERTEX_GLSL,
    fragmentShader: fragmentForStyle(style),
    uniforms: {
      uTime: { value: 0 },
      uColorA: { value: c(colors.a) },
      uColorB: { value: c(colors.b) },
      uColorC: { value: c(colors.c) },
      uSeed: { value: seed },
    },
  });
}

export const SUN_FRAGMENT = /* glsl */ `
varying vec2 vUv;
varying vec3 vNormal;
uniform float uTime;
uniform vec3 uColorA;
uniform vec3 uColorB;

${NOISE_GLSL}

void main() {
  float field = fbm(vUv * 14.0 + uTime * 0.03);
  float cells = smoothstep(0.35, 0.9, noise(vUv * 28.0 + uTime * 0.05));
  vec3 col = mix(uColorA, uColorB, field * 0.5 + cells * 0.5);
  col *= 1.4;
  col = pow(col, vec3(1.0 / 2.2));
  gl_FragColor = vec4(col, 1.0);
}
`;

export function makeSunMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    vertexShader: VERTEX_GLSL,
    fragmentShader: SUN_FRAGMENT,
    uniforms: {
      uTime: { value: 0 },
      uColorA: { value: new THREE.Color("#ffd9a3") },
      uColorB: { value: new THREE.Color("#ff8a3d") },
    },
  });
}

export const RING_FRAGMENT = /* glsl */ `
varying vec2 vUv;
uniform vec3 uColorA;
uniform vec3 uColorB;

void main() {
  float bands = sin(vUv.x * 220.0) * 0.5 + 0.5;
  vec3 col = mix(uColorA, uColorB, bands);
  float edge = smoothstep(0.0, 0.06, vUv.x) * smoothstep(1.0, 0.94, vUv.x);
  col *= 0.4 + 0.6 * edge;
  // Fake shadow band: darken the far half.
  col *= mix(0.35, 1.0, smoothstep(0.45, 0.75, vUv.y));
  gl_FragColor = vec4(col, 1.0);
}
`;

export function makeRingMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    vertexShader: VERTEX_GLSL,
    fragmentShader: RING_FRAGMENT,
    side: THREE.DoubleSide,
    transparent: true,
    depthWrite: false,
    uniforms: {
      uColorA: { value: new THREE.Color("#c9b392") },
      uColorB: { value: new THREE.Color("#7c6a55") },
    },
  });
}

export const STARFIELD_FRAGMENT = /* glsl */ `
varying vec2 vUv;
uniform float uTime;
uniform vec3 uStarColor;

float hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

void main() {
  vec2 uv = vUv;
  vec2 cell = floor(uv * 180.0);
  vec2 f = fract(uv * 180.0);
  float h = hash12(cell);
  float star = step(0.995, h);
  float tw = 0.7 + 0.3 * sin(uTime * 1.5 + h * 40.0);
  float neb = hash12(floor(uv * 18.0)) * 0.06;
  vec3 col = uStarColor * star * tw + vec3(0.12, 0.16, 0.30) * neb;
  gl_FragColor = vec4(col, 1.0);
}
`;

export function makeStarfieldMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    vertexShader: VERTEX_GLSL,
    fragmentShader: STARFIELD_FRAGMENT,
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      uTime: { value: 0 },
      uStarColor: { value: new THREE.Color("#bcd4ff") },
    },
  });
}
