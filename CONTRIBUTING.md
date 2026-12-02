# Contributing

Thanks for your interest in Aphelion.

## Getting started

```bash
npm ci
npm run dev
```

The app runs at http://localhost:3000.

## Checks

Run all checks before pushing:

```bash
npm run verify      # lint, typecheck, unit tests, production build
npm run test:e2e   # Playwright smoke suite (Chromium)
```

## Rules

- One concern per commit, with a subject that describes the product change.
- Keep the simulation core pure: Kepler math in `src/lib/kepler.ts` is framework-free and unit tested.
- Do not add external 3D assets. The project is fully procedural by design.
- Do not add runtime network requests; the app must work offline after load.
- Do not introduce em dashes in public-facing text; use plain hyphens.
- Every new interactive control must have a real function and an accessible name.
- Ship a test for new core math and keep the Playwright smoke green.

## Deploy

Merges to main deploy to Vercel automatically. The production alias is https://aphelion-alpha.vercel.app.
