# APHELION — Implementation Prompt

You are building a flagship interactive 3D web experience called **Aphelion** (working title): an orbital-mechanics observation deck set in a fictional, procedurally generated star system. This prompt is the complete creative and technical specification. Execute it in order, inspect your work in a real browser at every milestone, and iterate until every acceptance criterion passes.

## 1. Concept and intended experience

Aphelion lets a visitor explore and manipulate a small, believable planetary system: one sun, six procedurally generated worlds, a ringed gas giant, and an asteroid belt. The visitor arrives in an observatory-style "star map" overview, zooms down to any planet, inspects its orbit and composition, and flies a small probe between worlds using realistic orbital maneuvers: prograde and retrograde burns, transfers, and a gravity assist around the gas giant. A mission layer gives the experience a goal: deliver the probe to a specified target planet within a delta-v budget.

The product is part science sandbox, part flight sim, part spectacle. It must feel deliberately art-directed: a brass-and-glass antique observatory meets a crisp modern HUD, over a deep indigo cosmos. Every control does something real; nothing is decorative.

## 2. Visual direction

Palette: deep space blue-black background (#05070f), warm amber (#ffb36b) for UI accents and light sources, cool cyan (#7fd8ff) for the probe and holographic overlays. Typography: a clean station sans (system stack or Inter via next/font), uppercase letter-spaced HUD labels; no display font. UI chrome: thin vector lines, subtle panel glow, monochrome icons drawn inline (no icon library). The 3D content stays the hero; UI is minimal and fades after 4 seconds idle.

Camera feel: smooth, damped (lerp) motion, slight parallax on overlays. Post-processing: bloom (threshold ~1.0, low intensity), vignette, optional grain, no chromatic aberration; depth of field only in inspect mode.

## 3. Scene composition and objects

All geometry is procedural; zero external 3D assets, textures, or models. A bundled font is the only external asset allowed.

- Sun: emissive sphere with an animated procedural surface shader (granulation cells, limb darkening). It is the scene's only real light source.
- Planets: six worlds with distinct shader personalities: a rocky cratered world, a banded cloud giant, the ringed gas giant, an ice world with crack lines, a desert world with dune bands, and a molten tectonic world. Each surface is generated in a fragment shader with value noise/FBM; the two rocky worlds get modest vertex displacement for terrain.
- Rings: instanced geometry with a radial-gradient shader and a soft shadow band on the ring plane.
- Asteroid belt: 400 instanced low-poly rocks (icosahedron displacement), slowly rotating at slightly different rates.
- Nebula backdrop: one large inverted sphere with layered gradient plus a two-depth-layer starfield shader with subtle twinkle. No external skybox texture.
- Probe: small procedural vessel (cone, cylinder, fins), a thruster flame particle sprite, and a point light.


## 4. Materials, lighting, atmosphere

- One key light: the sun's directional component with a 2048 shadow map applied only to near objects; plus a hemisphere ambient fill.
- Planet atmospheres: fresnel rim-glow shader, including an "atmospheric phase" effect when a planet passes behind another.
- Contact shadow: a simple blob shadow beneath the probe for grounding without cost.
- Tone mapping: ACESFilmic, exposure 1.1.

## 5. Animation, simulation, physics

- Orbital mechanics: fixed-timestep (120 Hz) integration of Keplerian elements using a universal variable formulation. Support circular, eccentric, and inclined orbits; recompute path previews analytically on demand.
- Time control: rates 0.1x, 1x, 10x, 100x, 1000x; pause; reset view.
- Perturbation: a "mass" slider on a selected planet updates its trajectory live.
- Probe dynamics: thrust along velocity and anti-velocity (prograde/retrograde), attitude control via pitch/yaw/roll, finite thrust with a simple propellant mass, and a delta-v HUD. Collision with a planet or the sun shows a "crash" toast and restores the last checkpoint.
- Gravity assist: two-body approximation around the gas giant (switch to the single dominant attractor).
- Eclipses: when a planet lines up in front of the sun, it dims the light reaching the scene (cheap dot-product check between light direction and planet positions).

## 6. Interaction design and cameras

Three camera modes, each reachable from a persistent top-right switcher:

1. System Map: default; perspective overview; drag to rotate, wheel or pinch to zoom, click a planet to select it.
2. Fly Mode: WASD or arrow keys translate, pointer drag rotates, Shift speeds up. Reachable only when a probe is selected; auto-transition when starting a transfer.
3. Inspect: close-up of a selected planet with gentle auto-orbit; camera clamped to a sensible minimum distance based on planet radius.

Markers: orbit lines drawn as curved line geometry with a subtle dash animation on the active body, a selection ring, and a target reticle. HUD: top-left objective, bottom-left telemetry (altitude, speed, fuel), bottom-right time controls, left legend. Every clickable target is at least 44 px.

## 7. Architecture and stack

- Next.js 15 (App Router), React 19, TypeScript strict mode.
- Three.js with React Three Fiber v9 and drei helpers (custom OrbitControls wrapper, Html, PerformanceMonitor).
- State: Zustand with serializer-friendly slices (selection, camera mode, time scale, body configuration) and reducer-style actions.
- Math core: a pure TypeScript module (kepler.ts) with unit tests; no framework dependency.
- Styling: CSS Modules plus CSS variables for theme tokens.
- Audio: optional synthesized Web Audio ambient pad (no external files), toggled off by default.
- Icons: inline SVG.

## 8. Responsiveness and performance

- Target 60 fps on desktop (typical integrated GPU) and 30+ fps on mid-range mobile.
- Budgets: fewer than 150 draw calls, under 256 MB GPU memory, planet map resolution at most 2048 (generated at runtime), no shadow map above 2048.
- DPR clamp: maxPixelRatio 1.75 on mobile, 2 on desktop.
- Adaptive quality: a frame-rate governor reduces DPR and disables bloom after sustained performance below 40 fps.
- Mobile: touch rotate/zoom, tap to select; no hover-only affordances; probe flight works single-thumb (left half steers, right half controls camera).
- Graceful degradation: if WebGL2 is unavailable, show a styled notice plus a static poster rendered on a 2D canvas.

## 9. Loading, error handling, robustness

- App shell renders instantly; the scene bootstraps with a progress bar (shader compile is the main reported cost).
- WebGL context-loss handler attempts graceful restore.
- Error boundary around the three.js canvas; fallback UI, never a white screen.
- Handle resize and orientation changes; pause heavy animation when the tab is hidden.

## 10. Testing

- Unit (Vitest): Kepler propagation round-trip, transfer delta-v estimation, slider perturbation invariants, HUD formatting.
- e2e (Playwright, Chromium only): page loads to a non-blank canvas; selecting a body opens the HUD; toggling time scale changes positions; the sample mission reaches its success toast; no console errors.
- Manual QA checklist is in section 14.

## 11. Repository and deployment

- New public repository under github.com/devtechedge. BEFORE creating it, confirm no existing repo of the same name exists there; if `aphelion` is taken, use `aphelion-3d`.
- Clean structure: src/components, src/scene, src/core, src/ui, tests/, docs/screenshots/.
- README: pitch, Live Demo badge pointing at the production alias, an honest note about procedural assets and browser requirements, quick start that actually runs, MIT license.
- Commit granularity: 55+ logical commits recommended; one concern per commit, no one-commit dump.
- Deploy on Vercel through the connected account. Confirm the production alias is READY and returns HTTP 200; set the homepage to that alias; ensure the project framework preset is nextjs, production branch is main, and turn off SSO protection if a login wall appears.
- No secrets in the repository; `.env*.local` gitignored.

## 12. Development sequence (milestones)

- M1 Scaffold: Next app, R3F canvas, starfield and sun, performance monitor; deploy an early placeholder to Vercel.
- M2 Planets: shader bodies, orbit lines, selection markers.
- M3 Simulation: integrator, time controls, trajectory previews.
- M4 Controls: three camera modes, HUD shell.
- M5 Probe: flight model, delta-v, mission target flow.
- M6 Atmosphere: post-processing, shadow polish, optional audio.
- M7 Harden: budgets, mobile pass, error boundaries, fallbacks.
- M8 Publish: tests, CI green, 3-5 screenshots from the live alias, release tag v1.0.0, final self-review.

## 13. Acceptance criteria (all must hold)

1. Loads offline; first frame within 5 seconds on broadband; never a blank screen.
2. Six planets, the belt, and the sun are visible; each planet is visually distinct.
3. Selecting any planet shows live data that matches its computed orbital elements.
4. Time warp visibly changes motion across all rates.
5. The sample mission (probe delivery) is completable within the stated delta-v using only the interface.
6. Touch gestures work on a mobile viewport; no element smaller than 44 px.
7. No console errors on latest Chrome, Safari, and Firefox desktop.
8. Performance: 60 fps on the desktop demo scene; the adaptive governor engages when hot.
9. Production URL returns 200 with SEO metadata set (title, description, og tags).

## 14. Final QA checklist (run in a browser, tick each item)

- First paint is fast; the loader communicates state.
- Star map: drag, zoom, select, deselect all feel smooth.
- Inspect mode shows correct ring and shadow behavior.
- Fly mode: controls are intuitive; crash and restore works.
- Time: pause and all warp rates behave correctly.
- Missions: the target flow completes; failure paths give clear feedback.
- Post FX toggle works; the performance governor triggers.
- Mobile emulation: rotate, pinch, tap select, thumb flight all work.
- Lighthouse mobile performance >= 70 on the demo build.
- README badges are truthful; screenshots are captured from the production alias.

Truth rules: never claim any benchmark score or ranking. The Artificial Analysis AA-3D benchmark is a quality reference only, not a certification. Work iteratively: after each milestone, run the app, look at it, and fix what looks wrong before continuing.
