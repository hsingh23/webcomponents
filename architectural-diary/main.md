# Architectural Diary — Webcomponent Hub

## Project in one paragraph

A static, framework-free gallery for reusable web components. Every demo is a
single self-contained HTML file in `demos/` that registers a real custom element
with the native Custom Elements + Shadow DOM APIs. A small Node generator turns
the directory listing into `public/data/demos.json`; a vanilla JS front-end
renders a live-preview card grid with a modal source/docs viewer; a service
worker makes it an installable, offline PWA; and a GitHub Actions workflow
regenerates the manifest and deploys the whole repository to GitHub Pages on
every push to `main`.

## Timeline

### 2025-05-29 — inception day

The entire functional history happened in a single day, in four phases:

1. **Components first** (1320d74 → 64d4e15). The repo began as a parking lot
   for standalone component pages: `animated-testimonials` and
   `particle-typography` were created as self-contained HTML files, moved under
   `demos/`, and particle typography was made attribute-reactive with
   text-length-adaptive physics tuning.
2. **Generator + showcase** (21795b1, 81bf4f6). `generate-index.js` arrived to
   auto-build an `index.html` bento-grid from the demos directory — the project
   stopped being a folder of files and became a browsable site ("Webcomponent
   Hub"), with CI regenerating the index on push.
3. **Data-driven overhaul + PWA** (709bf60 → 1ee57c5). The pipeline was
   reworked: the generator now emits `demos.json`, the front-end fetches and
   renders it client-side, and the site gained Prism highlighting, a copy-code
   button, a web manifest, and a cache-first service worker. Text Shimmer was
   added and Animated Testimonials became featured (`!` filename). A CI syntax
   bug (missing `fi`) and Pages environment binding were fixed along the way,
   and grid previews were made interactive and responsive.
4. **Freshness** (96bdc6e, 44295ef). Aurora Background joined the library, and
   the service worker was upgraded to stale-while-revalidate for `demos.json`
   with user-facing update prompts — closing the loop where CI updates content
   and installed PWAs learn about it.

Two `docs: auto-generate demos.json from demos` bot commits (1ee57c5, 44295ef)
punctuate the history: CI commits the regenerated manifest whenever the demos
directory changes, so the deployed site never drifts from the source of truth.

### 2026-09-08 — documentation pass

Commit messages across the 2025-05-29 history were improved via a
messages-only `git filter-branch` rewrite (tree unchanged, hashes changed), and
the documentation set (README, AGENTS.md, CHANGELOG, this diary, `prompt.md`)
was authored from a full archaeological pass over all 18 commits.

## How to read the decisions

Significant, still-load-bearing choices are recorded as ADRs in
`decisions/`, in chronological order:

- [001 — Self-contained single-file demos](decisions/001-self-contained-single-file-demos.md)
- [002 — Generated demos.json manifest with filename conventions](decisions/002-generated-demos-json-manifest.md)
- [003 — Client-rendered static PWA on GitHub Pages](decisions/003-client-rendered-static-pwa-on-github-pages.md)
- [004 — CI-regenerated manifest with bot commits](decisions/004-ci-regenerated-manifest-with-bot-commits.md)
- [005 — Preview sandboxing and interactive grid](decisions/005-preview-sandboxing-and-interactive-grid.md)

## Open issues / known debt

- `manifest.json` and the service worker reference an `icons/` directory that
  is not tracked in the repository — PWA installability is degraded until real
  icons are added.
- Service worker paths are root-absolute; the hub cannot be hosted under a
  subpath without rework.
- No tests, linters, or formatters; verification is manual.
- `fs-extra` is declared as a runtime dependency but the generator only uses
  built-in `fs`/`path` — the dependency (and its lockfile weight) could be
  dropped.
