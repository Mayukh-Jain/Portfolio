# Architecture — The Director's Cut

This repository combines two independent React + Vite applications inside a single npm workspaces monorepo with a shared, zero-dependency edition-switching package.

## Repository Layout

- **`apps/cinematic`** (`@portfolio/cinematic`) — Default edition served at `/`. Built with React 19, Vite 7, GSAP, Canvas, SVG, and CSS. Contains the Mentalist-inspired intro, Rorschach inkblot homepage, Sherlock evidence board, Breaking Bad Alchemist's Table, Vertigo gallery, Dark Timekeeper's Blackboard (with the brass compass Easter egg), Stranger Things contact wall, and rolling credits.
- **`apps/classic`** (`@portfolio/classic`) — Traditional developer portfolio served at `/classic/`. Built with React 19, Vite 7, Tailwind CSS v4, Framer Motion, Three.js / React Three Fiber, and Lucide icons. Preserves its original visual identity, bottom dock, sections, and Formspree contact form.
- **`packages/edition-switcher`** (`@portfolio/edition-switcher`) — Shared UI and state package consumed by both editions:
  - `EditionButton` — Outlined SVG filmstrip trigger with subtle rotation, perforation animation, and tooltip.
  - `EditionSelector` — Full-screen accessible modal overlay (`role="dialog"`, focus trapping, Escape dismissal, scroll lock without layout jump).
  - `EditionCard` — 16:9 cinema preview card that displays a WebP poster immediately and streams the WebM recording only while open, releasing decoder resources on close.
  - `FilmBurn` — Organic SVG fractal-displacement film-burn transition overlay with warm amber, ember, and ivory exposure layers.
  - `useEditionSwitch` — Manages selector state, focus restoration, bfcache recovery, duplicate-click prevention, fail-safe timeouts, and `sessionStorage` transition markers.
- **`shared/previews/`** — Real animated 16:9 WebM recordings and WebP posters generated from the live builds via Playwright.
- **`api/leetcode.js`** — Vercel serverless proxy for the Classic Edition's LeetCode stats section (`/api/leetcode`).
- **`scripts/`** — Build orchestration (`build.mjs`), verification (`verify-build.mjs`), local single-origin dev proxy (`dev.mjs`), production preview server with HTTP Range support (`preview.mjs`), and preview recorder (`generate-previews.mjs`).

## Cross-Edition Transition Flow

Both editions are separate React applications, so switching uses a coordinated film-burn handoff without losing visual continuity:

1. Selecting the opposite edition writes a short-lived marker (`mj_directors_cut_transition`, 10s TTL) to `sessionStorage`.
2. The outgoing film-burn overlay plays (~640ms, or 260ms under reduced motion).
3. The browser navigates to the destination edition using an origin-relative path (`/` or `/classic/`).
4. A tiny synchronous inline script in the destination `index.html` checks `sessionStorage` before first paint and sets the dark canvas background to prevent any white flash.
5. The destination app mounts `FilmBurn` in incoming mode (`phase="in"`), skips its full preloader (`Titles` or `Preloader`), and reveals the homepage directly under the receding embers (~680ms).
6. The marker is cleared on completion (and guarded by a fail-safe timeout so the transition layer can never block the page).

## Scoped Styling & Bundle Isolation

- All selectors in `packages/edition-switcher/src/edition.css` are prefixed with `.dc-` so they neither leak into nor get overridden by Tailwind v4 or Cinematic global styles.
- `EditionSelector` is lazy-loaded via `React.lazy` in both apps so the initial Cinematic payload stays lean (~2.3 KB gzipped lazy chunk).
- Preview videos are never preloaded on initial page load; poster images render immediately when the selector opens.
