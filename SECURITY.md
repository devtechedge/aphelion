# Security

Aphelion is a client-side, fully procedural 3D experience. It has no backend, no accounts, no cookies, no persistence, and no server-side data. This page states the threat model honestly.

## Threat model

- Data: there is no user data. The app stores one preference locally: the light or dark theme, kept in localStorage.
- Authentication: none. There is no login, no session, and no privileged surface.
- Injection: the app renders no user-supplied HTML. All 3D content is generated from checked-in code and shaders.
- XSS: the app uses no dangerouslySetInnerHTML. React escapes all static text.
- CORS: there are no cross-origin requests. The page loads its own bundles from the same origin.
- Secrets: the repository contains no secrets. No API keys or tokens are configured or required.
- Dependencies: production dependencies are pinned through package-lock.json. Dependabot opens weekly update PRs; majors are ignored until a deliberate decision, and updates are never auto-merged.
- Network: the page performs no runtime network requests. Loading a shader or planet never fetches external assets.

## Browser security posture

- Headers: X-Content-Type-Options nosniff, Referrer-Policy strict-origin-when-cross-origin, Permissions-Policy camera/microphone/geolocation disabled, Strict-Transport-Security, and a content security policy are served on all routes.
- Execution: scripts are same-origin with WebGL shader compilation as the only runtime code generation.
- The 3D canvas runs in the user's browser; the app requires WebGL2 and degrades to a styled error screen.

## Reporting

If you find a vulnerability in this repository, open a private security advisory on GitHub or report it to the repository owner directly. Do not disclose in a public issue.
