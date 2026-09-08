# Changelog

All notable changes to this project are documented here, newest first.

> **History note (2026-09-08):** commit messages for the 2025-05-29 history were
> improved via a messages-only `git filter-branch` rewrite (file contents and tree
> are byte-identical; only commit messages and their hashes changed). Entries below
> reference the post-rewrite commit hashes.

## 2025-05-29

- **44295ef** `docs: auto-generate demos.json from demos` (github-actions[bot])
  - CI-regenerated `public/data/demos.json` to register the new Aurora Background demo as a non-featured entry.
- **96bdc6e** `feat: add stale-while-revalidate caching and update prompts to SW`
  - Split the service worker into a core-assets cache plus a dedicated data cache for `demos.json` (both v2) with `skipWaiting`/`clients.claim()`.
  - Serve `demos.json` stale-while-revalidate: return the cached copy, revalidate in the background, and `postMessage` clients when content changes.
  - `index.html` listens for `NEW_CONTENT_AVAILABLE` and prompts the user to refresh.
- **686bac7** `feat: add Aurora Background demo web component`
  - Added `demos/Aurora Background.html` defining `<aurora-background>` (Shadow DOM) with `show-radial-gradient`, `height`, and `dark-mode` attributes.
  - Supports `--aurora-duration`, `--aurora-blur`, `--aurora-opacity` CSS custom properties, layered gradient animations, four usage examples, and click-to-toggle animation speed.
- **1ee57c5** `docs: auto-generate demos.json from demos` (github-actions[bot])
  - CI-regenerated `public/data/demos.json` to pick up the Text Shimmer demo and the featured rename of Animated Testimonials.
- **a94689f** `feat: add Text Shimmer demo and feature Animated Testimonials`
  - Added `demos/Text Shimmer.html` defining `<text-shimmer>` with `duration`/`spread`/`tag` attributes, CSS custom property theming, and dark-mode support.
  - Renamed `Animated Testimonials.html` to `Animated Testimonials!.html` to mark it featured per the `!` filename convention.
- **b7ae90f** `fix: bind Pages deployment to github-pages environment`
  - Added the `environment` block (github-pages + deployment URL) to the build-and-deploy job; trimmed the site header subtitle.
- **9c75d8a** `fix: make demo card previews interactive and responsive`
  - Disabled the sandbox attribute on card preview iframes and removed `pointer-events:none` so previews are interactive.
  - Reworked the grid with `clamp()`-based column sizing, taller rows, full-height iframe areas, and updated featured spans and breakpoints.
- **b218c4c** `feat: serve demos from generated JSON and deploy hub as a PWA`
  - Replaced build-time `index.html` generation with `public/data/demos.json` fetched and rendered client-side by `script.js`.
  - Added Prism syntax highlighting, a copy-code button, `manifest.json`, and a cache-first service worker for offline use.
  - Extended the CI workflow to build the JSON and deploy the repository to GitHub Pages; bumped version to 1.2.0.
- **709bf60** `fix: ensure proper closure of conditional in generate-index.yml`
  - Added the missing `fi` terminating the workflow's shell `if/else` block, restoring valid bash syntax.
- **64d4e15** `fix: reduce settle noise multipliers in particle-typography tiers`
  - Lowered `SETTLE_NOISE_MULTIPLIER` (0.7→0.2 short text, 0.8→0.05 long text) so settled particles jitter less.
- **d2a7733** `feat: make particle-typography text reactive with adaptive rendering`
  - Added the `text` attribute to `observedAttributes` with an `attributeChangedCallback` that reruns layout and particle init at runtime.
  - Tuned sampling density, font-size bounds, fill percentage, and settling physics per text-length tier; raised particle count bounds to 1200–12000 (default 5000).
- **81bf4f6** `feat: rebrand showcase as Webcomponent Hub and generate index`
  - Renamed the index header to "Webcomponent Hub" with a new tagline; dropped the generated footer.
  - Committed the first generated `index.html` and added `package-lock.json` so CI can run `npm ci`.
- **21795b1** `feat: add bento-grid index generator for demos showcase`
  - Added `generate-index.js` scanning `demos/*.html`, extracting `<!--docs-->` blocks, and emitting a bento-grid index (`*.!.html` files are featured).
  - Added `script.js` modal viewer with Demo/Source/Docs tabs, `style.css`, `package.json`, and a GitHub Actions workflow that regenerates and commits the index on push to main.
- **b2fa933** `chore: move demo HTML pages into demos/ directory`
  - Relocated both demo pages from the repo root into `demos/`; no content changes.
- **c29d08e** `chore: change demo text in Particle Typography page`
  - Replaced the demo `text` attribute value "21ST.DEV" with "Harsh is awesome!".
- **8781eb7** `feat: add particle-typography web component demo page`
  - Added a self-contained page defining `<particle-typography>` (Shadow DOM + canvas) rendering text as thousands of physics-driven particles.
  - Includes attraction/noise/friction physics with settling behavior, mouse and touch disperse interaction, trail rendering, and debounced `ResizeObserver` resize handling.
- **475dbb9** `feat: add animated-testimonials web component demo page`
  - Added a self-contained page defining `<animated-testimonials>` with a stacked image carousel, prev/next navigation, and word-by-word quote reveal animation.
  - Supports an `autoplay` attribute and a JSON `testimonials` attribute/property; includes demo data with Unsplash imagery.
- **1320d74** `chore: initialize repository with Node.js .gitignore`
  - Bootstrapped the repo with a standard Node.js `.gitignore` (logs, dependencies, build output, coverage, caches, dotenv, editor/OS files).
