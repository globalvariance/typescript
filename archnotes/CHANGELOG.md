# Changelog

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added
- Decision matrix for real-time transport selection (WebSocket vs. SSE vs. long-polling).

## [0.1.0] - 2026-08-03

### Added
- Four interview-ready case studies with Mermaid diagrams and capacity math:
  real-time chat, payments ledger, distributed search, multi-tenant SaaS.
- Capacity planning worksheet and cross-cutting decision matrices
  (consistency models, caching strategies, data partitioning).
- Architecture Decision Records covering documentation practice and
  case-study structure.
- Next.js (TypeScript, Tailwind) docs site rendering the Markdown case
  studies with syntax highlighting and Mermaid support.
- GitHub Actions CI for markdown/mermaid linting and site build; separate
  docs-deploy workflow publishing to GitHub Pages.

### Notes
- This is the initial public scaffold release. See `ROADMAP.md` for what's next.
