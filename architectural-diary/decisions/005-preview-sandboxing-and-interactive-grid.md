# ADR 005 — Preview sandboxing and interactive grid

- **Date:** 2025-05-29
- **Status:** accepted
- **Commits:** 9c75d8a (interactive previews + responsive grid)

## Context

Every gallery card embeds a demo in an `<iframe>` as a live preview, and
clicking a card opens the demo in a modal. The first iteration sandboxed the
card iframes (`allow-scripts`) and disabled pointer events, with short fixed
rows. Two problems appeared: sandboxed demos that need same-origin or richer
permissions rendered broken, and 150px-tall non-interactive previews were
both cramped and misleading (demos like particle typography are defined by
their pointer interaction).

## Decision

Differentiate the two viewing contexts:

- **Card previews:** no `sandbox` attribute at all, pointer events enabled,
  lazily loaded. Previews are fully interactive; the trade-off (untrusted
  demo code runs unsandboxed) is accepted because every demo in the repo is
  first-party.
- **Modal demo tab:** keep `sandbox="allow-scripts allow-same-origin"` — the
  focused viewing context stays constrained.

Accompanying layout changes: `clamp()`-based grid column sizing with ~350px
rows, iframe area extended to `calc(100% - 50px)`, a fixed-height centered
title overlay, updated featured-card spans, wider breakpoints, and a 1600px
grid max-width.

## Consequences

- Demos show their real behavior (hover, drag, click) right in the grid,
  which is the point of a component gallery.
- The sandbox inconsistency (strict modal, open cards) is intentional and
  documented here; if third-party demos are ever accepted, card previews
  need a sandbox policy review.
- The layout is responsive without media-query gymnastics for the core
  sizing, though the CSS now hand-maintains several breakpoints.
