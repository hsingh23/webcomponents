# ADR 001 — Self-contained single-file demos

- **Date:** 2025-05-29
- **Status:** accepted (foundational)
- **Commits:** 475dbb9, 8781eb7, 686bac7, a94689f

## Context

The project's purpose is to showcase animated UI patterns (word-reveal
testimonials, particle typography, aurora backgrounds, shimmer text) as
reusable components. Such patterns normally live inside framework ecosystems
(React/Vue component libraries), which makes them awkward to reuse elsewhere
and impossible to preview without a toolchain.

## Decision

Each demo is exactly one HTML file containing everything — markup, styles,
component class, demo data, and usage examples — and it registers a real
custom element via `customElements.define()` using Shadow DOM for style
isolation. Demos must open correctly when loaded directly in a browser with
no server or build step.

## Consequences

- **Portability:** a user can copy one file (or just its `<script>` block)
  into any project, framework or not, and the component works.
- **Trivially discoverable gallery:** because each file renders standalone,
  the hub can simply point an `<iframe>` at the file to get a live preview —
  no per-demo build or entry-point registration.
- **Cost:** component code is duplicated in every demo (no shared utilities),
  and cross-cutting changes mean editing every file. Accepted because demos
  are deliberately small and independent.
- Demo HTML pages may include their own demo-only markup around the element,
  so the file doubles as usage documentation.
