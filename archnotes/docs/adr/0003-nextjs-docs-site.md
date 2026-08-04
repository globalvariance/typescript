# ADR 0003: Next.js Static Site as an Optional Reading Experience

## Status
Accepted

## Context
The primary content (case studies, worksheets, ADRs) is Markdown, which is
perfectly readable directly on GitHub. A site adds value only if it
improves the reading/navigation experience (better Mermaid rendering, a
searchable case-study index, syntax highlighting) without becoming the
*required* way to consume the content — the Markdown must remain
first-class and self-sufficient.

## Decision
Build a Next.js (TypeScript, Tailwind, static export) site under `site/`
that renders the same Markdown files in `docs/` as the source of truth
(via a build-time content pipeline, not a content fork). Deploy via GitHub
Pages on merge to `main`. The site is additive, not a replacement for
reading the raw Markdown in the repo.

## Consequences
- Content authors write Markdown once; the site is a rendering layer, not a
  second place to maintain content.
- Static export (`next export`) keeps hosting trivial (GitHub Pages, no
  server runtime) and matches the "documentation site," not "web app,"
  nature of this repository.
- Mermaid diagrams render client-side via a lightweight Mermaid React
  wrapper, since GitHub's own Mermaid rendering has historically lagged
  behind newer diagram syntax features.
