# Mayukh Jain — The Director's Cut

Two complete portfolio editions of the same developer — packaged in one npm workspaces monorepo with a shared cinematic edition switcher, real animated previews, an analogue film-burn transition, and a hidden Dark-inspired compass Easter egg.

> **"One developer. Multiple universes. Different editions."**

- **Cinematic Edition (Default):** [https://mayukhjain.vercel.app/](https://mayukhjain.vercel.app/)
- **Classic Edition:** [https://mayukhjain.vercel.app/classic/](https://mayukhjain.vercel.app/classic/)

## The Director's Cut

![The Director's Cut edition selector showing animated previews of both portfolios](docs/screenshots/directors-cut-cinematic.png)

| Edition | Route | Character |
| --- | --- | --- |
| **01 / Cinematic Edition** | `/` | Interactive storytelling: Mentalist preloader, Rorschach inkblot canvas, Sherlock evidence board, Breaking Bad Alchemist's Table, Vertigo gallery, Dark Timekeeper's Blackboard, Stranger Things contact wall, and rolling credits. |
| **02 / Classic Edition** | `/classic/` | Traditional professional developer overview with quick recruiter access, floating dock navigation, featured highlights, LeetCode stats, projects modal, experience timeline, certifications, and Formspree contact form. |

### Previews

| Cinematic Edition | Classic Edition |
| --- | --- |
| ![Cinematic Edition homepage](docs/screenshots/cinematic-home.png) | ![Classic Edition homepage](docs/screenshots/classic-home.png) |

### Key Interactions

- **Permanent Edition Switcher:** Minimal filmstrip trigger in the Cinematic header (next to Contact, and beside the hamburger menu on mobile) and reciprocally inside the Classic floating dock.
- **Real Animated Previews:** 16:9 VP9 WebM recordings (`cinematic.webm`, `classic.webm`) captured from both live apps with instant WebP posters. Videos stream only while the selector is open and release resources on close.
- **Analogue Film-Burn Transition:** Cross-edition handoff using SVG fractal-noise displacement, warm amber/ember leaks, brief ivory exposure, a short-lived `sessionStorage` marker, and a pre-paint guard to eliminate flashes. Returns skip the destination preloader.
- **Timeline Archive Easter Egg:** Hovering over the brass compass on the Dark-inspired blackboard tilts the needle and develops a handwritten *"An alternate timeline…"* annotation. Clicking rewinds the needle and opens the selector with Classic Edition emphasized.

![Dark blackboard compass Easter egg on hover](docs/screenshots/experience-compass-hover.png)

## Tech Stack

- **Cinematic Edition:** React 19, Vite 7, GSAP + ScrollTrigger, Canvas 2D, SVG, Lucide React
- **Classic Edition:** React 19, Vite 7, Tailwind CSS v4, Framer Motion, Three.js / React Three Fiber, Lucide React
- **Shared Package (`@portfolio/edition-switcher`):** React 19 peer dependency, zero extra runtime libraries, strictly `.dc-`-scoped CSS
- **Tooling & Deployment:** npm workspaces, Node.js test runner, Playwright (`playwright-core`), Vercel

## Repository Structure

```text
Portfolio/
├── api/
│   └── leetcode.js              # Vercel serverless proxy for Classic LeetCode stats
├── apps/
│   ├── cinematic/               # Default edition served at /
│   │   ├── public/              # Résumé PDF, OG image, favicons, robots.txt, sitemap.xml, shots/
│   │   ├── src/                 # Scenes, components, hooks, data, fonts, styles
│   │   ├── tests/               # Content consistency tests
│   │   └── vite.config.js
│   └── classic/                 # Classic edition served at /classic/
│       ├── public/              # Classic WebP assets and favicon
│       ├── src/                 # Classic components, sections, data
│       └── vite.config.js       # base: "/classic/"
├── packages/
│   └── edition-switcher/        # Shared Director's Cut UI, FilmBurn, and hooks
├── shared/
│   └── previews/                # Real WebM recordings + WebP posters
├── scripts/
│   ├── build.mjs                # Builds both apps and assembles dist/
│   ├── dev.mjs                  # Single-origin local dev proxy
│   ├── preview.mjs              # Production preview server with HTTP Range support
│   ├── generate-previews.mjs    # Playwright preview recorder
│   └── verify-build.mjs         # Output & path isolation validator
├── tests/
│   ├── edition-switcher.test.js # Unit tests for edition switcher helpers
│   └── edition-switching.spec.js# End-to-end Playwright suite + screenshot capture
├── docs/
│   ├── architecture.md
│   ├── deployment.md
│   └── screenshots/
├── vercel.json
└── package.json
```

## Local Development

Requires **Node.js 20.19+** (tested on Node 22.19) and npm.

```sh
npm ci
npm run dev
```

`npm run dev` starts both Vite servers behind a single-origin proxy so switching works identically to production:

- Cinematic Edition: `http://127.0.0.1:4170/`
- Classic Edition: `http://127.0.0.1:4170/classic/`

### Available Commands

| Command | Description |
| --- | --- |
| `npm run dev` | Run both editions behind a single-origin proxy |
| `npm run dev:cinematic` | Run Cinematic Edition standalone |
| `npm run dev:classic` | Run Classic Edition standalone |
| `npm run build` | Build both editions, copy previews, and run `verify` |
| `npm run preview` | Serve production `dist/` with HTTP Range support |
| `npm run test` | Run Cinematic content tests + edition switcher unit tests |
| `npm run test:e2e` | Run Playwright E2E checks across 9 viewports & capture screenshots |
| `npm run generate:previews` | Re-record real WebM previews & WebP posters from `dist/` |
| `npm run verify` | Validate required build output and base-path isolation |

## Updating Content

- **Cinematic data:** Edit `apps/cinematic/src/data/profile.json` and `apps/cinematic/src/data/elements.js`.
- **Classic data:** Edit `apps/classic/src/data/portfolioData.jsx` and `apps/classic/src/data/certificates.js`.
- **Résumé:** Replace `apps/cinematic/public/MayukhJain.pdf` (served at `/MayukhJain.pdf` and linked from both editions).
- **Previews:** After updating either website visually, run:
  ```sh
  npm run build
  npm run generate:previews
  npm run build
  ```

## Deployment (Vercel)

See [docs/deployment.md](docs/deployment.md) for full dashboard settings. Summary:

- **Framework Preset:** `Other` (configured in `vercel.json`)
- **Root Directory:** repository root (`.`)
- **Install Command:** `npm ci`
- **Build Command:** `npm run build`
- **Output Directory:** `dist`

## Architecture & Rollback

See [docs/architecture.md](docs/architecture.md) for the transition lifecycle and CSS scoping design. The pre-migration repository state is preserved untouched on branch `backup/pre-directors-cut` and `main` until `feature/directors-cut` is merged.

## License

MIT License — see [LICENSE](LICENSE). Bundled fonts preserve their original OFL licenses under `apps/cinematic/src/assets/fonts/`.
