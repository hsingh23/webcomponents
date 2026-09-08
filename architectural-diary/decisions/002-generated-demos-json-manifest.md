# ADR 002 — Generated demos.json manifest with filename conventions

- **Date:** 2025-05-29
- **Status:** accepted (supersedes the original baked-index approach)
- **Commits:** 21795b1 (original index.html generator), b218c4c (switch to
  demos.json)

## Context

The hub must reflect the contents of `demos/` without anyone maintaining a
listing by hand. Originally `generate-index.js` rendered the entire
`index.html` — cards included — at build time. That made every content change
a full-page regeneration and forced the page structure to live inside a JS
template string.

## Decision

The generator was narrowed to a pure data step: scan `demos/*.html`, extract
metadata, and write `public/data/demos.json`. The front-end fetches the JSON
at runtime and renders cards itself. Metadata is derived from two filename
conventions and one comment convention:

- `file` — path to the demo HTML (used as the iframe `src` and fetch target)
- `title` — filename minus `.html`, with any `!` stripped
- `featured` — `true` when the filename ends with `!.html`
- `docs` — HTML-escaped content of a `<!--docs ... -->` comment inside the
  file (empty string when absent; the modal hides the Docs tab for empty docs)

## Consequences

- Adding a demo = adding one file + regenerating one JSON file; no template
  churn.
- The index page became a stable, hand-written document; only data changes.
- Docs live next to the code they describe, and are escaped by the generator
  before ever reaching the DOM (XSS hygiene at generation time).
- The manifest is committed to the repo (by CI) so the deployed site needs no
  runtime generator — a static host can serve it verbatim.
- Renaming a file is a content change like any other: CI notices and
  regenerates.
