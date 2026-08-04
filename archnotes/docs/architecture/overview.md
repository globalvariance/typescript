# Architecture Overview — archnotes

This document describes the architecture of the **playbook repository
itself** — how content flows from Markdown source to the published site —
not a system design case study (those live in `docs/case-studies/`).

## Content pipeline

```mermaid
flowchart LR
    A[docs/case-studies/*.md] --> B[Next.js build-time content loader]
    C[docs/frameworks/*.md] --> B
    D[docs/adr/*.md] --> B
    B --> E[gray-matter frontmatter parsing]
    E --> F[remark/rehype pipeline - GFM, syntax highlighting, Mermaid]
    F --> G[Static pages - next export]
    G --> H[GitHub Pages]
```

Markdown files under `docs/` are the **single source of truth**. The
Next.js site (`site/`) reads them at build time — there is no separate CMS
or duplicated content. This keeps `git blame` meaningful for content changes
and means the repository is fully useful even if the site build breaks.

## Repository layout

```
archnotes/
├── docs/
│   ├── case-studies/         # The core deliverable: full case studies
│   ├── frameworks/           # Reusable worksheets & decision matrices
│   ├── adr/                  # Decisions about this repo's own structure
│   ├── architecture/         # This file
│   └── github-projects.md
├── site/                     # Next.js (TypeScript, Tailwind) reading experience
│   ├── app/                  # App router pages
│   ├── lib/content.ts        # Markdown loader (gray-matter + remark)
│   └── styles/               # Design tokens (teal/amber, matching NexusWorks brand)
└── .github/workflows/
    ├── ci.yml                # markdownlint, link check, spellcheck, site build
    └── docs-deploy.yml       # Static export -> GitHub Pages
```

## Why a static export, not a server

The content is fundamentally document-shaped: no per-request personalization,
no auth, no database. A statically exported Next.js site is the simplest
architecture that satisfies "fast, good Mermaid rendering, searchable" —
adding a server would add operational surface area for zero functional
benefit. See `docs/adr/0003-nextjs-docs-site.md`.

## Design tokens

The site shares NexusWorks' brand tokens (teal `#0F766E` primary, amber
`#F59E0B` accent) defined once in `site/styles/tokens.css` and consumed via
Tailwind's theme extension, so the reading experience is visually consistent
with other `forge-*` properties like `signal-ui` and `shipdeck`.

## Review bar for new content

New case studies and framework docs are reviewed against the structure
defined in `docs/adr/0002-case-study-structure.md` and `CONTRIBUTING.md` —
capacity math must be shown, not asserted; every case study needs at least
one Mermaid diagram; trade-offs must name a rejected alternative and why.
