# Roadmap

`archnotes` aims to be the reference a candidate (or a
staff engineer writing a design doc) actually reaches for — not a code dump.

## v0.1 — Foundation (current)
- [x] Four full case studies (chat, payments, search, multi-tenant SaaS)
- [x] Capacity planning worksheet + decision matrices
- [x] ADRs on documentation structure
- [x] Next.js docs site with Mermaid rendering
- [x] CI: markdown/mermaid lint + site build; docs-deploy to GitHub Pages

## v0.2 — Breadth
- [ ] Case study: rate limiter design (token bucket vs. sliding window, distributed enforcement)
- [ ] Case study: URL shortener / ID generation at scale (Snowflake-style IDs)
- [ ] Case study: news feed / ranking system
- [ ] Decision matrix: message queue selection (Kafka vs. SQS vs. RabbitMQ vs. Pulsar)

## v0.3 — Interactivity
- [ ] Interactive capacity calculator (client-side, no backend) on the site
- [ ] Searchable/filterable case study index by topic tag
- [ ] Printable one-page "cheat sheet" per case study

## v0.4 — Community
- [ ] Accept community-contributed case studies via a documented template + review bar
- [ ] "Compare my design" — structured self-assessment checklist per case study

## v1.0 — GA
- [ ] 10+ case studies across categories (real-time, storage, search, ML systems, payments)
- [ ] Full capacity-estimation reference tables (network, disk, memory, common QPS benchmarks)
- [ ] Cross-links from `forge-*` product repos to the relevant case study

## Under Consideration
- Video walkthroughs embedded per case study
- A companion mock-interview mode (timed, guided prompts) on the site

Have an idea? Open a [feature request](.github/ISSUE_TEMPLATE/feature_request.md) — see `docs/github-projects.md`.
