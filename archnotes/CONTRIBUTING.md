# Contributing to archnotes

Thanks for investing time in this project. This guide keeps contributions reviewable and production-minded.

## Code of Conduct

Be respectful, assume good intent, and prioritize clarity over cleverness.

## What belongs here

This is a **documentation-first** repository. Contributions should read like
something you'd hand a candidate before a system design interview, or a
staff engineer's design doc — not a code tutorial. Prefer:

- Concrete numbers (QPS, data size, latency budgets) over hand-waving
- Explicit trade-offs with a decision, not just a list of options
- Mermaid diagrams over prose descriptions of architecture
- Worked capacity math over "it depends"

## Development Workflow

1. Fork and create a branch: `docs/<short-name>` or `feat/<short-name>` (site changes)
2. Use [Conventional Commits](https://www.conventionalcommits.org/)
3. Keep PRs focused — one case study or one site feature per PR
4. Run `npm run lint` and `npm run build` inside `site/` for site changes
5. Validate Mermaid diagrams render (the docs-deploy CI job does this automatically)

## Commit Messages

```
docs(case-studies): add multi-tenant SaaS isolation case study
docs(adr): record decision on real-time chat fan-out strategy
feat(site): add case study search
fix(site): correct broken anchor links in payments case study
chore(ci): pin markdownlint version
```

## Case Study Structure

Every case study under `docs/case-studies/` should include:

1. **Problem statement** with explicit scale requirements (QPS, data volume, SLAs)
2. **Requirements** split into functional / non-functional
3. **Capacity estimate** (back-of-envelope math, shown not just stated)
4. **High-level architecture** (Mermaid diagram)
5. **Deep dive** on the 2-3 hardest sub-problems
6. **Trade-offs & alternatives considered** (decision matrix where useful)
7. **Failure modes & mitigations**
8. **Interview follow-up questions**

## Pull Requests

- Link related issues
- For site changes, include a screenshot or Vercel/Netlify preview link
- Note if a change affects the docs-deploy pipeline

## Security

Report vulnerabilities privately — see `SECURITY.md`.

## License

By contributing, you agree that your contributions are licensed under the Apache License 2.0.
