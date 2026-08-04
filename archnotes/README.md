# archnotes

**Modern System Design Playbook** — curated, interview-ready case studies with explicit capacity math, Mermaid architecture diagrams, and named trade-offs; not a code dump. Includes a light Next.js reading experience.

> Part of the [NexusWorks](https://github.com/nexusworks) portfolio — *Ship systems that scale.*

[![CI](https://img.shields.io/github/actions/workflow/status/nexusworks/archnotes/ci.yml?branch=main&label=CI&color=0F766E)](.github/workflows/ci.yml)
[![Docs Deploy](https://img.shields.io/github/actions/workflow/status/nexusworks/archnotes/docs-deploy.yml?branch=main&label=docs-deploy&color=F59E0B)](.github/workflows/docs-deploy.yml)
[![License: Apache-2.0](https://img.shields.io/badge/License-Apache_2.0-0F766E.svg)](LICENSE)
[![Next.js](https://img.shields.io/badge/Next.js-14-000000.svg)](site/package.json)

## Why this exists

Most "system design" repos are either a wall of unstructured prose or a pile
of unexplained boxes-and-arrows diagrams. Neither actually prepares you to
*defend a design under questioning* — which is the real skill being tested,
whether in an interview or a design review. This playbook forces every case
study through the same discipline: **show the capacity math, draw the
architecture, name the trade-off you rejected and why, and anticipate the
hard follow-up questions.**

## Recruiter pitch

This repo demonstrates:

- **Systems thinking, communicated clearly** — the rarest combination.
  Anyone can list "use a cache"; this playbook shows *why* that cache uses
  cache-aside vs. write-through, sized against real capacity numbers.
- **Documentation as an engineering artifact**, not an afterthought —
  structured ADRs even for a docs repo's own information architecture.
  See `docs/adr/0002-case-study-structure.md`.
- **Breadth across problem classes** — a strictly-consistent financial
  ledger, an eventually-consistent chat system, a sharded search engine, and
  a multi-tenant SaaS isolation model each require *fundamentally different*
  trade-offs, and the playbook makes those differences explicit rather than
  applying one template to everything.

## Architecture

```mermaid
flowchart LR
    A[docs/case-studies/*.md] --> B[Next.js build-time content loader]
    C[docs/frameworks/*.md] --> B
    B --> D[remark/rehype: GFM, syntax highlighting, Mermaid]
    D --> E[Static export]
    E --> F[GitHub Pages]
```

Full pipeline and repo layout in
[`docs/architecture/overview.md`](docs/architecture/overview.md).

## Tech stack

| Layer | Technology |
|-------|-----------|
| Content | Markdown + Mermaid, reviewed like code |
| Site | Next.js 14 (App Router), TypeScript, Tailwind CSS, static export |
| Diagram rendering | rehype-mermaid (server-rendered inline SVG) |
| CI | GitHub Actions — markdownlint, lychee link check, cspell, Next.js build |
| Deploy | GitHub Actions → GitHub Pages |

## Repository structure

```
archnotes/
├── docs/
│   ├── case-studies/
│   │   ├── real-time-chat-system.md
│   │   ├── payments-ledger-system.md
│   │   ├── distributed-search-system.md
│   │   └── multi-tenant-saas-platform.md
│   ├── frameworks/
│   │   ├── capacity-planning-worksheet.md
│   │   └── decision-matrices.md
│   ├── adr/                  # Decisions about this repo's own structure
│   ├── architecture/overview.md
│   └── github-projects.md
├── site/                     # Next.js docs reading experience
│   ├── app/
│   ├── lib/content.ts        # Reads docs/*.md at build time
│   └── styles/
└── docker-compose.yml        # Local preview of the built static site
```

## Case studies included

| Case study | Core tension |
|-------------|---------------|
| [Real-Time Chat System](docs/case-studies/real-time-chat-system.md) | Connection-scale (10M concurrent) vs. message durability & ordering |
| [Payments Ledger System](docs/case-studies/payments-ledger-system.md) | Strict correctness (double-entry, idempotency) over raw throughput |
| [Distributed Search System](docs/case-studies/distributed-search-system.md) | Scatter-gather tail latency across 100+ shards |
| [Multi-Tenant SaaS Platform](docs/case-studies/multi-tenant-saas-platform.md) | Data isolation guarantees vs. cost-efficient resource pooling |

## Quick start

### Read the content directly (zero setup)
Every case study is a self-contained, GitHub-renderable Markdown file — start
in [`docs/case-studies/`](docs/case-studies).

### Run the site locally

```bash
cd site
npm install
npm run dev
# http://localhost:3000
```

### Preview the production static build

```bash
docker compose up --build
# http://localhost:8081
```

## Testing

```bash
# Markdown/link/spell checks (matches CI)
npx markdownlint-cli2 "docs/**/*.md" "*.md"
npx lychee --offline "docs/**/*.md"

# Site
cd site
npm run lint
npm run typecheck
npm run build
```

## Deployment

`docs-deploy.yml` builds the Next.js static export and publishes it to
GitHub Pages on every merge to `main`. The Markdown content in `docs/`
remains fully readable on GitHub independent of the site build succeeding.

## Observability & security

This is a documentation + static-site repository with no runtime backend —
see [`SECURITY.md`](SECURITY.md) for the (deliberately narrow) applicable
security baseline: dependency scanning, minimal CI token permissions, and
maintainer-only content authorship (no untrusted user content is rendered).

## Portfolio ecosystem

| Repo | Relationship |
|------|--------------|
| [groundkit](https://github.com/nexusworks/groundkit) | A RAG reference architecture could be documented here as a future case study |
| [rolloutlab](https://github.com/nexusworks/rolloutlab) | Deployment architecture patterns cross-referenced from case studies |
| [signal-ui](https://github.com/nexusworks/signal-ui) | Shares design tokens (teal/amber) with the docs site |

## Roadmap

See [`ROADMAP.md`](ROADMAP.md) — highlights: rate limiter and URL shortener
case studies, an interactive client-side capacity calculator, and a
searchable/filterable case study index.

## Interview prompts this repo is built to answer

1. Pick any case study and defend why the chosen consistency model is
   correct for that specific problem (not "eventual consistency is always
   better for scale").
2. Given the capacity numbers in the search case study, what's the first
   thing that breaks if traffic grows 10x, and what changes first?
3. Compare the tenancy model in the SaaS case study to a hypothetical
   single-tenant-per-database design — what's the actual cost difference at
   10,000 tenants?

## Learning outcomes

Building/reading this repo exercises: structured technical writing,
back-of-envelope capacity estimation, trade-off articulation under
constraints, and a real (if minimal) Next.js static-site content pipeline.

## GitHub topics

`system-design` `architecture` `interview-preparation` `distributed-systems`
`mermaid` `nextjs` `documentation` `adr` `capacity-planning`

## Releases

See [`CHANGELOG.md`](CHANGELOG.md).

## Screenshots

> _Site homepage and case-study reading view screenshots go here once captured — placeholders:_
>
> `docs/screenshots/site-home.png` · `docs/screenshots/case-study-reading-view.png`

## Project board & future enhancements

Tracked via GitHub Projects — see [`docs/github-projects.md`](docs/github-projects.md).

## Contributing

See [`CONTRIBUTING.md`](CONTRIBUTING.md) — every case study follows a fixed
8-section structure (see `docs/adr/0002-case-study-structure.md`).

## License

Apache License 2.0 — see [`LICENSE`](LICENSE).
