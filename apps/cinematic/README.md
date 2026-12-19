# Mayukh Jain — cinematic portfolio

A React and Vite portfolio with six scroll-linked scenes, an SVG opening sequence and end credits.

## Local development

Use Node.js 22.19 or a compatible newer release and npm.

```sh
npm ci
npm run dev
```

Run `npm test` to validate the content and `npm run format:check` to check formatting. Run `npm run build` for production, then `npm run preview` to inspect the output locally. Publish the contents of `dist/`.

## Where to edit

| Path | Responsibility |
| --- | --- |
| `index.html` | Search metadata, social cards, structured data and static introduction |
| `src/main.jsx` | React entry point |
| `src/App.jsx` | Scene order, replay, navigation state and project selection |
| `src/components/` | Navigation, preloader, shared portrait and résumé link |
| `src/hooks/useSceneNavigation.js` | ScrollTrigger and background loading |
| `src/sections/` | Home, About, Skills, Projects, Experience and Contact, each with its own styles |
| `src/data/profile.json` | Biography, skills, projects, experience and supporting links |
| `src/data/elements.js` | Technology symbols and categories in the periodic table |
| `src/styles/global.css` | Shared layout, typography, navigation and motion preferences |
| `src/assets/` | Bundled artwork, fonts and font licenses |
| `public/` | Résumé, social poster, icons and project screenshots served at stable URLs |
| `artwork/` | Original artwork and screenshots for future edits, excluded from Vite output |
| `tests/` | Content consistency tests using Node’s built-in test runner |

## Changing content

- Add a project in `src/data/profile.json`. Use the exact image basename and element symbols from `src/data/elements.js`. The gallery and skill filter read the same project list.
- Supply three WebP files in `public/shots/` for each project. For a basename of `example`, use `example-thumb.webp` (320 px wide), `example-card.webp` (1120 px) and `example.webp` (full resolution). Preserve the 16:10 ratio and filename casing.
- The three experience entries correspond to the top, lower-right and lower-left timeline nodes in display order. Update the geometry in `src/sections/Experience/Forest.jsx` if changing the number of nodes.
- Replace `public/MayukhJain.pdf` to update all résumé downloads. Social previews use `public/mayukh-jain.jpg` at 1200 × 630.
- Set `VITE_SITE_URL` in the build environment or `.env.local` to override the default origin `https://mayukhjain.vercel.app`. Rebuild after changing it.
- The contact form posts to Formspree in `src/sections/Contact/Contact.jsx`. Mock the request when testing locally to avoid sending mail.

Earlier prototypes are preserved locally under `archive/experiments/`. This ignored folder is optional and its dependencies are outside the active application.
