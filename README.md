# Webcomponent Hub

A zero-framework gallery for self-contained web components. Each demo is a single
HTML file that registers a real custom element — drop it in `demos/`, and the hub
discovers it, previews it live in the grid, and serves its source code and docs
through a modal viewer. The whole site is static, works offline, and deploys
itself to GitHub Pages on every push.

## Why

Modern animated UI patterns (word-reveal testimonials, particle typography,
aurora backgrounds, shimmer text) are usually locked inside framework-specific
libraries. This hub recreates them as dependency-free web components anyone can
copy into any project — no build step, no React/Vue, just a `<script>` tag. The
hub itself exists so the components are browsable, comparable, and installable
as a PWA rather than sitting in a folder nobody opens.

## Contents

| Demo | Element | Highlights |
| --- | --- | --- |
| [Animated Testimonials](demos/Animated%20Testimonials!.html) (featured) | `<animated-testimonials>` | Stacked image carousel, word-by-word quote reveal, autoplay, JSON `testimonials` attribute |
| [Aurora Background](demos/Aurora%20Background.html) | `<aurora-background>` | Layered gradient animations, `show-radial-gradient`/`height`/`dark-mode` attrs, CSS variable theming |
| [Particle Typography](demos/Particle%20Typography.html) | `<particle-typography>` | Text rasterized to canvas, thousands of physics-driven particles, mouse disperse, reactive `text` attribute |
| [Text Shimmer](demos/Text%20Shimmer.html) | `<text-shimmer>` | Gradient shimmer sweep, `duration`/`spread`/`tag` attrs, dark-mode aware |

Every demo page is fully standalone: open any of these files directly in a
browser to see the component and copy its source.

## Stack

- **Pure HTML/CSS/JavaScript** — no bundler, no framework; components use the
  native Custom Elements and Shadow DOM APIs.
- **Node.js >= 18** build script (`generate-index.js`) that scans `demos/` and
  emits `public/data/demos.json` (sole dependency: `fs-extra`).
- **Vanilla front-end** (`index.html` + `script.js` + `style.css`) with
  [Prism](https://prismjs.com/) from a CDN for syntax highlighting.
- **Service worker + web manifest** for offline caching and installability.
- **GitHub Actions** regenerates `demos.json` and deploys to GitHub Pages on
  push to `main`.

## Quickstart

```bash
npm install        # installs fs-extra for the generator
npm start          # runs: npm run generate, then tells you to open index.html
```

Then serve the repo root over HTTP (the site fetches JSON and registers a
service worker, so `file://` won't do):

```bash
npx serve .        # or: python3 -m http.server
```

Open the printed URL to browse the hub. Adding a demo requires nothing else:
create `demos/Your Component.html` (suffix the filename with `!` to mark it
featured), rerun the generator (or let CI do it), and the card appears.

## Project structure

```
├── demos/                  # one self-contained HTML file per component ("!" = featured)
├── public/data/demos.json  # generated demo manifest (committed by CI)
├── generate-index.js       # Node script: demos/*.html -> demos.json
├── index.html              # hub page: grid, modal, SW registration
├── script.js               # card rendering, modal viewer, code/docs tabs
├── style.css               # grid, modal, and responsive styling
├── service-worker.js       # cache-first core assets, SWR for demos.json
├── manifest.json           # PWA manifest
└── .github/workflows/      # generate-index.yml: build JSON + deploy Pages
```

## Environment variables

None. The project needs no configuration or secrets; the only external inputs
are CDN assets (Google Fonts, Prism) and demo imagery (Unsplash URLs inside the
demo files).

## Notes

- `public/data/demos.json` is generated output — never hand-edit it; run
  `node generate-index.js` or let CI regenerate it.
- Demo docs shown in the modal's Docs tab are extracted from `<!--docs ... -->`
  comments inside each demo HTML file.
- Architecture history and design decisions are recorded in
  [`architectural-diary/`](architectural-diary/main.md); `AGENTS.md` covers
  working conventions for this repo.
