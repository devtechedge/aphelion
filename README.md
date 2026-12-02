# Aphelion

An interactive, fully procedural 3D solar system where you plan transfers, ride gravity assists, and fly a probe between worlds using real orbital mechanics.

[![Live Demo](https://img.shields.io/badge/Live%20Demo-aphelion--alpha.vercel.app-ffb36b)](https://aphelion-alpha.vercel.app)
[![CI](https://github.com/devtechedge/aphelion/actions/workflows/ci.yml/badge.svg)](https://github.com/devtechedge/aphelion/actions/workflows/ci.yml)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-7fd8ff)
![Next.js 16](https://img.shields.io/badge/Next.js-16-ffffff)
![License](https://img.shields.io/badge/License-MIT-brightgreen)

## Live Demo

Visit [aphelion-alpha.vercel.app](https://aphelion-alpha.vercel.app) directly in a desktop or mobile browser.

> Everything is generated at runtime in your browser. There are no external 3D assets, models, or textures; the planets, rings, starfield, and nebula are produced by procedural shaders. The simulation is a two-body approximation with Hohmann transfer calculations.

## The experience

- Six procedurally generated worlds with distinct surface shaders: a cratered rock, a dune world, a banded gas giant, a ringed giant, an ice world, and a molten world.
- A sun with animated granulation, a parallax starfield with twinkle, and a 400-rock asteroid belt.
- Real orbital mechanics: Keplerian elements, an eccentric-anomaly solver, and live path previews.
- A probe with fuel, delta-v budgets, prograde and retrograde burns, and Hohmann transfer missions.
- Mission mode: pick a target planet, wait for the right alignment, execute the transfer, and arrive inside the budget.
- Three camera modes: system map, body inspection, and probe fly-along.
- Time control from pause to 1000x, plus a simulated-mass slider that changes every orbit live.

## Tech stack

| Layer | Choice |
| --- | --- |
| Framework | Next.js 16 (App Router) |
| UI | React 19, TypeScript strict |
| 3D | Three.js, React Three Fiber, drei |
| State | Zustand |
| Math core | Pure TypeScript Kepler module with unit tests |
| Tests | Vitest, Playwright (Chromium smoke) |
| Hosting | Vercel |

## Quick start

```bash
npm ci
npm run dev
```

Open http://localhost:3000.

Production build:

```bash
npm run build
npm run start
```

Checks:

```bash
npm run verify      # lint + typecheck + unit tests + build
npm run test:e2e   # Playwright smoke suite
```

## How it works

The simulation core in `src/lib/kepler.ts` solves Kepler's equation, propagates orbital state, samples orbit paths, and computes Hohmann transfer delta-v. `src/lib/simulation.ts` owns the live world: bodies advance by their elements, and the probe applies tangential burns that rebuild its orbit from the current radius and velocity. The scene renders everything from shaders generated in `src/lib/planetShaders.ts`; nothing is downloaded at runtime.

## License

MIT. See [LICENSE](LICENSE).
