# prompt.md — one-shot recreation spec for Webcomponent Hub

Give this document to a competent agent (or developer) with an empty git
repository; following it end-to-end should reproduce this project's
architecture and behavior. It encodes every design decision the original
history arrived at.

## Goal

Build "Webcomponent Hub": a static, zero-framework, offline-capable gallery
that showcases reusable web components. Each component is a self-contained
HTML file registering a real custom element; the hub auto-discovers demos,
previews them live in a responsive grid, exposes source code and embedded
docs in a modal viewer, works as an installable PWA, and redeploys itself to
GitHub Pages on every push — with CI regenerating the demo manifest and
committing it back automatically.

## Stack

- Native Custom Elements + Shadow DOM (no framework, no bundler).
- Vanilla HTML/CSS/JS front-end; Prism 1.29.0 + Inter font from CDNs.
- Node.js >= 18 generator script; `fs-extra` as the (only) declared
  dependency (note: the script actually uses built-in `fs`/`path` only).
- GitHub Actions for generation + Pages deployment.

## Design decisions (all binding)

1. **Self-contained demos.** One HTML file per component under `demos/`,
   containing all markup, styles, the component class, demo data, and usage
   examples. Must render correctly when opened directly in a browser.
2. **Filename conventions.** `demos/Name.html` → title `Name`; trailing `!`
   before `.html` marks the demo **featured** (the `!` is stripped from the
   title). Embedded docs are an HTML comment `<!--docs ... -->` extracted by
   the generator and HTML-escaped into the manifest.
3. **Generator is data-only.** `generate-index.js` scans `demos/*.html` and
   writes `public/data/demos.json` as an array of
   `{ file, title, docs, featured }` (2-space indented JSON). It never
   generates the index page. If `demos/` is missing it creates it and writes
   an empty manifest; unreadable files are skipped with a warning.
4. **Client-rendered gallery.** `script.js` fetches `public/data/demos.json`
   on `DOMContentLoaded` and renders one card per demo: a `div.card`
   (`.featured` when featured) containing a lazily-loaded, **unsandboxed,
   pointer-interactive** iframe preview plus a title overlay. Clicking a card
   opens a modal with three tabs — Demo (iframe with
   `sandbox="allow-scripts allow-same-origin"`), Source Code (raw HTML
   fetched and Prism-highlighted, with a Copy Code button using
   `navigator.clipboard`, showing "Copied!" for 2s), and Docs (visible only
   when docs text is non-empty). Modal closes via × button, backdrop click,
   or Escape; closing resets the iframe to `about:blank` and restores body
   scroll. Empty/error states render friendly messages into the grid.
5. **Responsive bento grid.** CSS `clamp()`-based column sizing, ~350px rows,
   iframe area `calc(100% - 50px)`, fixed-height centered title overlay,
   featured cards span wider, grid max-width 1600px, mobile breakpoints.
   Dark header, Inter typography, okaidia Prism theme.
6. **PWA layer.** `manifest.json` (name "Webcomponent Hub", short name
   "WebDemos", standalone display, theme colors, icon entries) and
   `service-worker.js` with two caches: core assets cache-first (root
   document, index/style/script/manifest, CDN font + Prism resources;
   same-origin GETs are dynamically back-filled) and a data cache for
   `/public/data/demos.json` using **stale-while-revalidate** — return
   cached, compare network text with cached text, `cache.put` + postMessage
   `NEW_CONTENT_AVAILABLE` to all window clients when different. Install
   uses `skipWaiting`, activate uses `clients.claim()` and evicts caches not
   in the whitelist. The page listens for `NEW_CONTENT_AVAILABLE` and
   `confirm()`s a reload. **Bump both cache-name versions on any cached-asset
   change.** SW registers at scope `/` (root-absolute paths only).
7. **CI pipeline.** `.github/workflows/generate-index.yml` on push to
   `main` (and `workflow_dispatch`): checkout → setup Node 22 with npm cache
   → `npm ci` → `node generate-index.js` → if `public/data/demos.json`
   changed, commit it as `github-actions[bot]` with message
   `docs: auto-generate demos.json from demos` and push → configure/upload/
   deploy the entire repository to GitHub Pages, with the job bound to the
   `github-pages` environment (permissions: contents/pages/id-token write).
8. **Package metadata.** `package.json` name `bento-grid-generator`
   (historical), scripts: `start` = generate + open hint, `generate` =
   `node generate-index.js`.

## Component APIs to implement

- **`<animated-testimonials>`** (featured demo). Attributes: `testimonials`
  (JSON array of `{image, quote, name, designation}`-style objects; parsed on
  attribute change, re-render on success, console.error on invalid JSON) and
  `autoplay` (presence starts autoplay, absence stops). Behavior: stacked
  rotating testimonial images, prev/next buttons, word-by-word quote reveal
  with per-word blur/fade, image bounce on change.
- **`<particle-typography>`**. Attribute: `text` (default `"Harsh is
  awesome!"`, reactive via `observedAttributes`; change reruns layout and
  particle init). Behavior: Shadow DOM + canvas; text rasterized to an
  offscreen canvas and sampled to target points; particles with
  attraction/noise/friction physics and settle behavior; particle count
  adaptive 1200–12000 (default 5000) with density/font-size/fill/settle
  tuning per text-length tier (<=4, <=30, longer; settle-noise multipliers
  0.2 / 0.05 / 0.05); mouse and touch disperse; trail rendering;
  `document.fonts.ready` gating; debounced `ResizeObserver` resize.
- **`<aurora-background>`**. Attributes: `show-radial-gradient` (boolean),
  `height` (CSS length, default `100vh`), `dark-mode` (boolean). CSS custom
  properties: `--aurora-duration` (60s), `--aurora-blur` (10px),
  `--aurora-opacity` (0.5). Behavior: Shadow DOM; layered
  repeating-linear-gradient animations with `mix-blend-mode`; re-renders on
  attribute change; demo page toggles animation speed on click with toast
  feedback.
- **`<text-shimmer>`**. Attributes: `duration` (seconds, default 2),
  `spread` (default 2), `tag` (wrapper element, default `p`). Behavior:
  gradient shimmer sweep via `background-position` keyframes; CSS custom
  property theming; re-renders all instances on `prefers-color-scheme`
  changes.

Each demo file also embeds a `<!--docs ... -->` comment and several usage
examples below the live element.

## Phased build order

1. **Repo bootstrap:** Node `.gitignore`; `package.json` (deps + scripts);
   later `package-lock.json` for `npm ci`.
2. **Components as standalone pages:** implement
   `demos/Animated Testimonials.html` and
   `demos/Particle Typography.html` (moved from repo root into `demos/`);
   make particle-typography text-reactive with adaptive physics.
3. **Generator + initial showcase:** `generate-index.js` (first version
   bakes a bento-grid `index.html`), `script.js` modal with Demo/Source/Docs
   tabs, `style.css`, CI workflow regenerating on push; brand the header
   "Webcomponent Hub"; commit generated index + lockfile.
4. **Data-driven overhaul + PWA:** switch generator output to
   `public/data/demos.json`; client-side card rendering; Prism + copy
   button; `manifest.json`; cache-first service worker; extend CI to deploy
   Pages (bind `github-pages` environment; fix the workflow's shell `fi`);
   make card previews interactive and the grid responsive.
5. **Library growth + freshness:** add `demos/Text Shimmer.html`; rename
   testimonials file to `Animated Testimonials!.html` (featured); add
   `demos/Aurora Background.html`; upgrade the service worker to SWR for
   `demos.json` with client update prompts. Each of these pushes produces a
   CI bot commit regenerating the manifest.

## Acceptance criteria

1. `npm install && npm run generate` writes a valid
   `public/data/demos.json` listing all four demos; featured flag true only
   for Animated Testimonials; docs extracted and HTML-escaped.
2. Serving the repo root over HTTP and opening it shows the header
   "Webcomponent Hub", four cards (testimonials card visually featured),
   each with a working live iframe preview; `file://` is explicitly not
   supported.
3. Clicking a card opens the modal: Demo tab runs the component (sandboxed);
   Source Code tab shows Prism-highlighted HTML and Copy Code works; Docs
   tab appears exactly when the demo has a `<!--docs-->` comment; ×/Escape/
   backdrop all close and restore scrolling.
4. Each `demos/*.html` opened directly in a browser renders its component
   and usage examples with no server.
5. After first load, the site works offline (service worker caches core
   assets); editing `demos.json` behind the SW triggers a
   `NEW_CONTENT_AVAILABLE` confirm/reload flow on next load.
6. A push to `main` triggers the workflow: manifest regenerated and bot
   commit pushed if (and only if) it changed; site deployed to GitHub
   Pages at the project's root path.
7. Component attribute contracts behave as specified above (e.g. changing
   `text` on `<particle-typography>` re-layouts live; removing `autoplay`
  stops the carousel).

## Known gaps to carry forward

- `icons/` referenced by manifest and SW is not tracked — add real icons
  before promising installability.
- Root-absolute SW paths preclude subpath hosting.
- No tests/linters; manual verification only.
