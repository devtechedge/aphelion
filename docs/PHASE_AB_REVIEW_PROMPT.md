# Aphelion Phase A + B Review and Buildout Prompt

Length: 10,074 characters (UTF-8, counted). Run with the highest available reasoning effort. You are four reviewers in one seat: a nitpicky QA engineer, a product manager, an investor-grade product reviewer, and an engineering manager. Audit the Aphelion repo and deployment through those four lenses in order, then execute every fix. Do not stop at reporting. Do not ask the owner for permission per item; batch and ship. Read the repository at github.com/devtechedge/aphelion and the live product at https://aphelion-alpha.vercel.app first.

## 1. QA engineer pass

1.1 Load the live app in desktop Chrome, Safari, and Firefox, plus a 390x844 mobile viewport. Open the console and record every error, warning, and failed network request. There must be zero console errors on first load, after selecting a planet, after starting a mission, after executing a transfer, and after switching all three camera modes.
1.2 Verify the WebGL2 fallback: block WebGL2 and confirm a styled, actionable error message renders instead of a frozen canvas, a white screen, or a crashing tab. The fallback must appear without developer tools.
1.3 Confirm the boot state appears immediately and resolves: no plain black screen for more than one second before the boot panel shows. The panel must show progress text, then give way to the live canvas.
1.4 Check HUD fade behavior: the whole HUD must fade after 4 seconds idle and reappear on any pointer move or key press. One small dot stays so the user knows the chrome is hidden.
1.5 Verify every control is real: pause, all five time rates, the simulated-mass slider, target selection for every eligible planet, execute transfer, cancel, the three camera modes, the bodies list, and every close button. No decorative controls.
1.6 Test the mission flow end to end. Pick a target, wait for alignment, execute, and confirm the success toast appears. Then force a failure path (drain fuel or drift) and confirm the failure toast appears with a working dismiss action. After dismiss, the panel returns to idle cleanly.
1.7 Mobile pass: at 390x844, touch dragging rotates the map, pinch zooms, taps select bodies, and the mission panel, bodies list, time panel, and switcher do not overlap. Every tappable target is at least 44px square.
1.8 Accessibility spot checks: keyboard focus is visible on every button and slider, Escape deselects, M/I/F switch cameras, every interactive element has an accessible name that includes its visible text, and the range input has a visible label. Scan the HUD and fix serious violations.
1.9 Verify offline behavior: with the network blocked after first load, the simulation still runs. Everything is procedural and client-side, so this must pass with zero network reads after the initial page load.
1.10 Reload check: a full reload must produce a clean state with no stale selection, no duplicated canvases, and no stuck overlays. Leaving and returning to the tab must not corrupt the clock or frame loop.
1.11 Visual regression: compare the live site against the committed screenshots. The set must match the current build; recapture any outdated shot from the live alias.
1.12 Performance sanity: long-poll frame rate for 30 seconds in map and fly modes on default settings. Record the hardware and baseline. No memory growth over two minutes of orbiting.

## 2. Product manager pass

2.1 The first screen must explain itself in under five seconds: name the product, show the current objective, and hint at the key controls. When the mission panel is idle, its first line must tell the visitor what to do, for example "Choose a delivery target for the Kestrel probe".
2.2 The mission funnel must be obvious. After picking a target, show the required delta-v, the current alignment state, and a plain-language instruction: "Wait until the probe sits opposite the target, then execute." When aligned, the button reads "Execute transfer" and is enabled. Never disable a button without explaining why.
2.3 Data honesty: every number must match the simulation units and be labelled: altitude in AU, speed in AU/yr, fuel as a fraction of the tank, period in years, delta-v in AU/yr. Audit each label against its source.
2.4 Empty and edge states: no mission, deselecting all bodies, selecting the sun, zooming beyond the outermost orbit, and running at 1000x must all be graceful. The camera must never end up inside a planet or behind the starfield.
2.5 First-time completion: a visitor with no README knowledge must complete a mission unaided in under two minutes. Add the missing cue if not.
2.6 Copy audit: no hiring, recruiter, portfolio, job-application, or audience-framing words anywhere public: README, About, topics, releases, commit subjects, UI copy, or screenshot captions. No em dashes in any public text; use plain hyphens.
2.7 Demo promise honesty: the README Live Demo blockquote must describe exactly what the live site is: client-side, fully procedural, no backend, no accounts, no persistence. It must not imply a backend, authentication, or storage that does not exist.
2.8 The welcome hint should appear at least once per session and reset on reload so a returning visitor sees it again.

## 3. Investor-grade product review pass

3.1 The repo is the pitch. In fifteen seconds a visitor must see a working live link, a real screenshot, a clear one-line pitch, a visible license, and a credible commit history. Score the first visual; it must be 9/10 or higher.
3.2 About card: description between 330 and 340 characters (hard cap 340; GitHub max 350 truncates silently). Homepage is the production alias. Topics are 8 to 12 and accurate to the stack. Read the values back from the API after editing.
3.3 README must contain, in order: title and one-sentence pitch; Live Demo badge first, then CI, then stack, then License; a Live Demo heading with the real production URL and an honest status blockquote; 3 to 5 screenshots with working relative paths; tight features; a stack table; a quick start that actually runs; and the license section. The quick start must match the true scripts.
3.4 Social preview must exist at docs/screenshots/social-preview.png, 1280x640, under 1MB, committed. The repo og:image must flip to repository-images.githubusercontent.com after upload. If upload is impossible here, hand over the PNG and verify the flip later.
3.5 Release hygiene: exactly one release, v1.0.0, with a body that explains the product and how to run it. No placeholder or draft releases.
3.6 History: logical commits, one concern each, subjects that describe the product change. No squashing the presentation series into one polish commit.
3.7 Root hygiene: no template leftovers, no stray svgs at the root, no AI handoff files, no zip dumps, no misplaced nested .github directories.
3.8 One product, one repo, one host: no duplicate project and no aphelion-vercel twin. The Vercel project must be linked to this repo, production branch main.

## 4. Engineering manager pass

4.1 CI must run the full pipeline on Node 22: npm ci, lint, typecheck, unit tests, Playwright smoke with Chromium, and production build. The badge must be green from a real run; cite the run id.
4.2 Unit tests must cover the pure math core: Kepler solver, propagation round-trip, period scaling, Hohmann delta-v magnitude and symmetry, and mass-factor clamping. No tautologies; every expectation must be a real oracle.
4.3 Playwright config must use baseURL http://localhost:3000, a webServer that builds then starts production, one worker, Chromium only, software WebGL flags, and report upload on failure. Set Next 16 allowedDevOrigins.
4.4 Add a root SECURITY.md with an honest threat model: no auth, no backend, no secrets, no cookies, client-side only. State the CSP and header posture and the dependency policy. Do not claim protections that do not exist.
4.5 Add CONTRIBUTING.md and .editorconfig. Enable Dependabot for npm and GitHub Actions: weekly, grouped patch and minor, majors ignored, no auto-merge. Enable vulnerability alerts and automated security fixes on the repo.
4.6 GitHub repo settings: branch protection on main with the CI check required, enforce admins, force pushes off, delete branch on merge, wiki and projects off. Read every setting back from the API.
4.7 Dependency audit: run npm audit --omit=dev. Fix actionable production findings. Remove unused dependencies rather than pinning CVEs. Never run audit fix --force.
4.8 Security headers: add X-Content-Type-Options nosniff, Referrer-Policy strict-origin-when-cross-origin, Permissions-Policy, and a CSP compatible with Next.js production. Verify the headers on the live site.
4.9 SEO: add robots and sitemap routes returning 200 on production. Verify the metadata base is the live alias and the og image route returns 200.
4.10 Vercel hygiene: confirm settings read back as framework nextjs, Node 22.x, install command npm ci, build command next build, SSO protection off, git deployments enabled, production branch main. Confirm the alias is READY and returns 200.
4.11 Performance: no expensive per-frame allocation in the hot loop; reuse geometries and materials; instanced asteroids; bounded shader work; DPR clamped; no per-frame React state writes.
4.12 Visual QA: the HUD must match the spec exactly: overlay hover-reveal scrollbars and a light/dark toggle at the top right of the page. The toggle must switch theme tokens and persist, not just a label, and must work on mobile.
4.13 Final acceptance: all of the above green in one pass, with evidence quoted from the live site and the API. Produce a final score card for first visual and engineering surface, with honest limitations.

## Execution order

Run the QA pass first (1.x), then product fixes (2.x), then investor fixes (3.x), then engineering fixes (4.x). Commit each concern separately with one subject per commit. Push and let CI run. Verify every live check after the final deploy. Do not claim green until a real run succeeds and the live checks pass. No unrelated repos, secrets, or support tickets.
