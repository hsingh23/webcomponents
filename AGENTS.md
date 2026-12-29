# AGENTS.md — working guide for this repository

## What this is

Webcomponent Hub: a static gallery of dependency-free web components. One
self-contained HTML file per component under `demos/`; a Node script generates a
JSON manifest; a vanilla JS front-end renders a preview grid + modal viewer; CI
deploys to GitHub Pages and auto-commits regenerated manifests.

## Commands

```bash
npm run generate           # node generate-index.js -> public/data/demos.json
npm start                  # generate + hint to open index.html (alias)
npx serve .                # serve root over HTTP (required for fetch/SW; file:// breaks)
```

`npm test` (`node --test`, no packages needed) covers the generator, the service
worker and the modal. For anything visual: generate, serve, open, click each card.

## Architecture map

```
demos/*.html ──(generate-index.js, Node)──> public/data/demos.json
                                                     │
index.html + script.js + style.css <──fetch──────────┘
        │
        ├── grid of cards, each with a live iframe preview of demos/<file>.html
        ├── modal: Demo tab (iframe, sandbox allow-scripts allow-same-origin)
        │          Source tab (fetch raw HTML -> Prism highlight -> copy button)
        │          Docs tab (visible only when a <!--docs ... --> comment exists)
        └── registers service-worker.js

service-worker.js:
  - own files -> network-first, cached copy when offline; CDN assets -> cache-first
  - /public/data/demos.json -> stale-while-revalidate + postMessage
    NEW_CONTENT_AVAILABLE -> page confirm()s a reload

.github/workflows/generate-index.yml (on push to main):
  npm ci -> node generate-index.js -> commit demos.json if changed
  (github-actions[bot], message "docs: auto-generate demos.json from demos")
  -> upload whole repo -> deploy to GitHub Pages
```

Demo conventions:

- Each demo file defines exactly one custom element via
  `customElements.define(...)` and uses Shadow DOM; it must run standalone
  when opened directly in a browser.
- Filename suffix `!.html` marks a demo **featured** (bigger card in the grid;
  the `!` is stripped from the displayed title).
- Documentation is embedded as an HTML comment: `<!--docs ... -->` — its
  HTML-escaped content becomes the modal's Docs tab.
- Demo titles come from the filename; keep them human-readable.

## Conventions

- Commit messages: Conventional Commits (`feat:`, `fix:`, `chore:`, `docs:`).
  CI bot commits are exempt.
- No build step for the front-end; it ships exactly what is in the repo root.
- `public/data/demos.json` is generated — never edit by hand.
- Keep demos dependency-free (no imports beyond CDN fonts/libraries already in
  use) so they stay copy-paste reusable.

## Gotchas

- **Serve over HTTP**, not `file://` — `script.js` fetches `demos.json` and
  `index.html` registers the service worker; both fail on `file://`.
- **icons/ is referenced but absent**: `manifest.json` lists icons, but no icons
  directory is tracked, so a PWA install will lack icons. Don't add a missing
  file to the service worker's `CORE_ASSETS`: one 404 fails the whole install.
- **Keep service worker paths relative**: the site is served under
  `/webcomponents/`, so `/index.html` would point outside it.
- **Cache versions**: bump `CACHE_NAME` in `service-worker.js` when a CDN URL
  changes; own files need no bump.
- **Preview iframes are unsandboxed on cards** (deliberate — complex demos
  break under sandbox) but the modal iframe uses
  `sandbox="allow-scripts allow-same-origin"`.
- **`demos.json` regeneration is automated**: after adding/renaming a demo,
  either run `npm run generate && git add public/data/demos.json` or let CI
  commit it; expect a bot commit after every demo-changing push.
- Demo filenames contain spaces (and `!` for featured) — always quote paths in
  shell commands.

## Verifying changes

1. `npm run generate` — confirm `public/data/demos.json` reflects your
   `demos/` changes (diff it).
2. Serve and load the hub; check the new/changed card renders and its iframe
   preview works.
3. Open the modal: Demo tab interactive, Source tab shows highlighted code,
   Docs tab appears iff a `<!--docs-->` comment exists.
4. If you touched `service-worker.js`: hard-reload, and confirm offline mode
   still serves the hub (DevTools > Network > Offline).

## Pointers

- History and design rationale: `architectural-diary/main.md` and
  `architectural-diary/decisions/`.
- Full commit history with per-commit notes: `CHANGELOG.md`.
- One-shot recreation spec (goal, APIs, acceptance criteria): `prompt.md`.
