# ADR 004 — CI-regenerated manifest with bot commits

- **Date:** 2025-05-29
- **Status:** accepted
- **Commits:** 21795b1 (workflow added), 709bf60 (missing `fi` fixed),
  b7ae90f (Pages environment bound), 1ee57c5 / 44295ef (resulting bot commits)

## Context

The demos manifest (`public/data/demos.json`) is generated output, but the
deployed static site needs it present in the repo. Relying on contributors to
regenerate and commit it locally invites drift: forget the step and the live
site shows stale demos.

## Decision

The GitHub Actions workflow `generate-index.yml` (trigger: push to `main`,
plus manual dispatch) runs the generator itself and commits any diff back to
`main` as `github-actions[bot]` with the message
`docs: auto-generate demos.json from demos`, then uploads the entire
repository (not a build artifact tree) and deploys it to GitHub Pages via the
official Pages actions, with the job bound to the `github-pages` environment
so the deployment URL is reported correctly.

## Consequences

- The repo is always deployment-ready: `main` == what is live.
- Contributors never run the generator locally unless they want to; demo-only
  pushes get a follow-up bot commit within the workflow run.
- History carries interleaved bot commits — a visible record of exactly when
  the deployed content changed (two such commits exist: 1ee57c5, 44295ef).
- The workflow needs `contents: write`, `pages: write`, and `id-token: write`
  permissions — a comparatively broad grant, accepted for a personal
  demos repo.
- Deploying the whole repository (including `.github/`, lockfile, etc.) is
  simple but publishes everything tracked; keep nothing private in-tree.
- Operational lesson baked into history: the workflow's shell conditional
  initially shipped without its closing `fi` and broke the job (fixed in
  709bf60) — YAML-embedded bash needs careful review.
