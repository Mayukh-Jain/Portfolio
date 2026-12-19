# Deployment Guide — Vercel

The monorepo deploys as a **single Vercel project** serving both editions from `https://mayukhjain.vercel.app`:

| Route | Edition |
| --- | --- |
| `/` | Cinematic Edition (default) |
| `/classic/` | Classic Edition |
| `/previews/*` | Shared edition selector media |
| `/api/leetcode` | Serverless proxy for Classic LeetCode stats |
| `/MayukhJain.pdf` | Shared downloadable résumé |

## Required Vercel Dashboard Settings

If the previous Vercel project had `Root Directory` set to `my-portfolio`, update it to the **repository root**:

| Setting | Value |
| --- | --- |
| Framework Preset | `Other` (configured via `vercel.json`) |
| Root Directory | `.` (repository root — leave empty) |
| Install Command | `npm ci` |
| Build Command | `npm run build` |
| Output Directory | `dist` |

## Routing Notes

- `vercel.json` intentionally avoids catch-all SPA rewrites (`"source": "/(.*)" -> "/index.html"`), so static files and `/classic/index.html` always take precedence.
- A permanent redirect maps `/classic` → `/classic/`.
- All internal edition navigation uses origin-relative paths (`/` and `/classic/`), so Vercel preview deployment URLs work identically to production.
- `robots.txt` allows `/` and `/classic/`, disallows `/*?preview=1`, and points to `sitemap.xml` listing both editions.

## Environment Variables

| Variable | Default | Purpose |
| --- | --- | --- |
| `VITE_SITE_URL` | `https://mayukhjain.vercel.app` | Canonical origin for Cinematic Open Graph tags |

## Regenerating Previews

After visual updates to either edition:

```sh
npm run build
npm run generate:previews
npm run build
```

Commit the updated files inside `shared/previews/`.

## Rollback

The pre-migration classic repository remains preserved on the `backup/pre-directors-cut` branch (and untouched `main` until you merge `feature/directors-cut`). To roll back in Vercel, redeploy the previous production commit or switch the production branch back to `main`.
