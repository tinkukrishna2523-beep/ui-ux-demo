# NOCTURNE — UI/UX Demo

A premium, cinematic portfolio website for **NOCTURNE**, an independent film & motion studio (Paris / New York). The site pairs editorial typography and full-bleed photography with smooth, scroll-driven motion.

> *Stories that linger after the lights go out.*

![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)
![GSAP](https://img.shields.io/badge/GSAP-3.15-88CE02?logo=greensock&logoColor=white)
![Lenis](https://img.shields.io/badge/Lenis-1.3-111111)
![License](https://img.shields.io/badge/license-MIT-blue)

---

## Quick start

### Prerequisites

- **Node.js 20.19+ or 22.12+** (required by Vite 8)
- **npm** (bundled with Node.js)

### Run locally

```bash
# 1. Install dependencies
npm install

# 2. Start the development server
npm run dev
```

Open **http://127.0.0.1:5173/** in your browser.

### Production build

```bash
# Build the static site into dist/
npm run build

# Preview the production build locally
npm run preview
```

Open **http://127.0.0.1:4173/** to preview the production build.

### Available scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Regenerates the static HTML pages, then starts Vite on `http://127.0.0.1:5173/` |
| `npm run build` | Regenerates the static HTML pages, then builds the production site into `dist/` |
| `npm run preview` | Serves the built `dist/` folder on `http://127.0.0.1:4173/` |
| `npm run generate` | Regenerates all static HTML pages from the templates and content data |

> **Note:** `index.html`, `work/`, `studio/`, `contact/` and `404.html` are generated from `src/templates.js`, `src/pages.js`, `src/data.js` and `src/styles/*.css` by `scripts/generate-pages.mjs`. They are committed so the site also works as plain static HTML. After editing templates, page markup or content data, run `npm run generate` (or use `npm run dev` / `npm run build`, which run it automatically).

---

## Routes

| Route | Page |
| --- | --- |
| `/` | Home — hero, manifesto, pinned horizontal work gallery, interlude, pinned process, services, CTA, footer |
| `/work/` | Selected work index |
| `/work/the-quiet-hours/` | Case study — Maison Élan |
| `/work/salt-and-silence/` | Case study — Aurelia |
| `/work/afterglow/` | Case study — KIN |
| `/work/chrome-meridian/` | Case study — Aether Motors |
| `/work/north-of-nowhere/` | Case study — Fjord & Co |
| `/work/weight-of-light/` | Case study — Atelier 9 |
| `/studio/` | The studio — manifesto, team, process, awards |
| `/contact/` | Project enquiry — validated contact form with success state |
| `/404.html` | Custom not-found page |

---

## Features

- **Smooth scroll + motion** — Lenis synced to the GSAP ticker, with GSAP ScrollTrigger driving every reveal, pin and scrub.
- **Cinematic home page**
  - Intro preloader with counter (once per session)
  - Masked hero with staggered line/word reveals
  - Manifesto, stats and client ticker
  - Pinned horizontal work gallery with live counter, progress rail and hover zooms
  - Pinned three-step process scene
  - Services list with cursor-following image previews
  - Magnetic buttons and footer CTA
- **Case studies** — image clip reveals, parallax media, next-project cards and animated stat counters.
- **Seamless page transitions** — custom PJAX router swaps `#app` under a four-panel GSAP curtain, updates the document title/meta, announces the new page to assistive technology, restores scroll on back/forward and supports cross-page hash links (e.g. `/#method`).
- **Contact form** — client-side validation with inline errors, `aria-invalid`, focus management, sending state, success panel and reset.
- **Responsive by design**
  - Desktop: pinned horizontal gallery and pinned process scene.
  - Tablet: three-column process stack and native horizontal snap gallery.
  - Mobile/coarse pointers: native horizontal scroll-snap gallery, stacked process story, dismissible full-screen menu with focus trap and `Escape` support; no custom cursor, hover previews, magnetics or mouse parallax.
- **Accessibility**
  - Semantic landmarks, one `<h1>` per page, skip link, visible focus states
  - Mobile menu dialog with `inert`, `aria-expanded`, focus trap and focus return
  - Live route announcements and form status messages
  - Full `prefers-reduced-motion` support: no Lenis, preloader, pins, cursor, magnetics or parallax; content is immediately visible and route changes are instant
  - Content remains fully visible without JavaScript

---

## Tech stack

| Tool | Purpose |
| --- | --- |
| [Vite 8](https://vite.dev/) | Multi-page dev server and production bundler |
| [GSAP 3](https://gsap.com/) + ScrollTrigger | Reveals, pinning, scrubbing, page transitions, cursor and magnetics |
| [Lenis](https://lenis.darkroom.engineering/) | Smooth scrolling synced with the GSAP ticker |
| Vanilla JavaScript (ES modules) | Router, menu, gallery/process controllers, form validation |
| Modern CSS | Custom properties, grid/flex layouts, `clamp()` fluid type, container-relative breakpoints |
| Self-hosted fonts via Fontsource | Manrope Variable, Instrument Serif, DM Mono |

No UI framework or CSS framework is used.

---

## Project structure

```text
.
├── index.html                  # Generated home page
├── work/                       # Generated work index + six case-study pages
├── studio/                     # Generated studio page
├── contact/                    # Generated contact page
├── 404.html                    # Generated not-found page
├── public/
│   ├── favicon.svg
│   └── images/                 # Optimized WebP photography
├── scripts/
│   └── generate-pages.mjs      # Writes the static HTML pages
├── src/
│   ├── data.js                 # Site copy: projects, services, process, team, awards, clients
│   ├── templates.js            # Shared chrome: header, menu, footer, overlays, home sections
│   ├── pages.js                # Inner page renderers + document shell/preload logic
│   ├── main.js                 # Lenis/GSAP setup, reveals, gallery, process, router, menu, form
│   ├── style.css               # CSS entry (imports base, home, pages, responsive, Lenis CSS)
│   └── styles/
│       ├── base.css            # Tokens, reset, typography, buttons, chrome, overlays
│       ├── home.css            # Home scenes and pinned states
│       ├── pages.css           # Inner pages and case studies
│       └── responsive.css      # Breakpoints, coarse-pointer and reduced-motion rules
├── package.json
└── vite.config.js              # Multi-page inputs, local host/ports
```

---

## Editing content

- **Projects, services, process, team, awards, clients and site details:** edit `src/data.js`.
- **Home page layout and shared navigation/footer/overlays:** edit `src/templates.js`.
- **Inner page layouts and contact form fields:** edit `src/pages.js`.
- **Styling:** edit files in `src/styles/`.
- **Motion, router and interactions:** edit `src/main.js`.

After editing `data.js`, `templates.js`, `pages.js` or the inline critical script, regenerate the static HTML:

```bash
npm run generate
```

Vite hot-reloads CSS and `src/main.js` during `npm run dev`, but the committed HTML shells are only rewritten by the generate step.

---

## Deployment

`npm run build` outputs a fully static site to `dist/` that can be hosted on any static host (Netlify, Vercel, Cloudflare Pages, GitHub Pages, S3, etc.).

- Publish the contents of `dist/`.
- Configure the host to serve `404.html` for unknown paths.
- The router expects clean URLs with trailing slashes (for example `/work/the-quiet-hours/`), which match the generated folder structure.

### Deploying to GitHub Pages

```bash
npm run build
# Publish the dist/ folder to a gh-pages branch using your preferred tool, e.g.:
# npx gh-pages -d dist
```

If hosting under a repository subpath, set Vite's `base` option in `vite.config.js` to `/<repo-name>/` and update the absolute asset paths accordingly.

---

## Notes

- The site is a front-end demo: the contact form validates and simulates sending on the client only. Connect it to your form endpoint or backend to receive enquiries.
- All imagery lives in `public/images/` as local WebP assets; fonts are bundled via Fontsource so no third-party font requests are required.
- Reduced-motion, no-JS, mobile, tablet and desktop behaviors were QA-tested with Playwright.

---

## License

This project is provided as a portfolio / UI-UX demo. Feel free to fork and adapt it; replace the placeholder brand, copy and imagery before commercial use.
