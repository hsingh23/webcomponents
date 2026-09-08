# ADR 003 — Client-rendered static PWA on GitHub Pages

- **Date:** 2025-05-29
- **Status:** accepted
- **Commits:** b218c4c (manifest + cache-first SW), 96bdc6e (SWR + update
  prompts)

## Context

The hub is a gallery people revisit to grab code. Requirements that emerged:
free hosting, offline availability (it is a reference site), and freshness
(the demo list changes via CI). GitHub Pages gives free static hosting; the
rest had to be built into the page itself.

## Decision

Ship a completely static site — no bundler, no framework — and make it a PWA:

- `manifest.json` for installability (name, theme, icons, standalone display).
- `service-worker.js` with **two caches and two strategies**:
  - core assets (`/`, `index.html`, `style.css`, `script.js`, manifest,
    CDN font/Prism resources) — **cache-first**, falling back to network and
    back-filling the cache for same-origin GETs;
  - `/public/data/demos.json` — **stale-while-revalidate**: serve the cached
    copy immediately, fetch in the background, compare texts, `cache.put` the
    new version and `postMessage` all window clients
    (`NEW_CONTENT_AVAILABLE`) when it differs.
- `index.html` listens for that message and `confirm()`s a reload, so an
  installed PWA learns about CI-pushed content on its next visit.
- Updates activate immediately (`skipWaiting` on install, `clients.claim()` on
  activate); old caches are evicted against a whitelist, so **any cached-asset
  change requires bumping the cache version constants** (currently `-v2`).

## Consequences

- The site works fully offline after first visit; demos.json changes surface
  to the user without a forced silent reload (user consents via confirm).
- Complexity lives in one hand-written service worker — no Workbox, nothing
  generated. It must be maintained by hand (cache versioning, asset list).
- All SW paths are root-absolute, binding the site to root-path hosting
  (GitHub Pages project/user root). Subpath hosting would need path rework.
- The referenced `icons/` files were never committed, so installability is
  incomplete in practice (see diary "known debt").
