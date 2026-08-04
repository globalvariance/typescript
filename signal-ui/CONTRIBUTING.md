# Contributing to signal-ui

Thanks for investing time in this project. This guide keeps contributions reviewable and production-minded.

## Code of Conduct

Be respectful, assume good intent, and prioritize clarity over cleverness.

## Development Workflow

1. Fork and create a branch: `feat/<short-name>`, `fix/<short-name>`, or `docs/<short-name>`
2. Use [Conventional Commits](https://www.conventionalcommits.org/)
3. Keep PRs focused — one component or one cross-cutting concern per PR
4. Add a [changeset](https://github.com/changesets/changesets) for any user-facing change: `npx changeset`
5. Ensure CI is green (lint, typecheck, unit tests, Storybook build, a11y tests)

## Commit Messages

```
feat(react): add DataTable column sorting
fix(angular): correct Button focus ring in dark mode
docs(tokens): document spacing scale rationale
test(a11y): add Playwright axe scan for DataTable
chore(ci): cache turbo remote cache artifacts
```

## Component Parity Rule

Every primitive ships **both** a React and an Angular implementation sharing
the same design tokens and the same documented API surface (props/inputs,
events/outputs, slots/children) wherever the frameworks allow. If you add a
component to one framework, open a tracking issue for the other — don't
silently ship framework-asymmetric primitives.

## Accessibility Bar (non-negotiable)

- WCAG 2.1 AA minimum for every shipped component
- Full keyboard operability (tab order, arrow-key navigation where
  applicable, Escape to dismiss overlays)
- Visible focus indicators that meet 3:1 contrast against adjacent colors
- Correct ARIA roles/states — verified by automated `axe-core` scans
  (Playwright) **and** manual screen reader spot-checks for interactive
  components (documented in the PR description)
- Respects `prefers-reduced-motion` for all animations

## Testing Expectations

| Layer | Tool | Expectation |
|-------|------|-------------|
| Unit/component | Vitest (React), Jasmine/Karma or Jest (Angular) | Every prop/input variant covered |
| Visual | Storybook stories | Every documented state has a story |
| Accessibility | Playwright + `@axe-core/playwright` | Zero serious/critical violations |
| Cross-framework parity | Manual checklist in PR template | React and Angular APIs documented as equivalent |

## Design Tokens

Tokens live in `packages/tokens` and are the **single source of truth** for
color, spacing, typography, and motion. Never hardcode a hex value or pixel
size in a component — reference a token. Adding a new token requires
justifying why an existing one doesn't fit (see `docs/architecture/overview.md`).

## Releasing

We use [changesets](https://github.com/changesets/changesets) for versioning
and CHANGELOG generation across the independently-versioned packages
(`@nexusworks/tokens`, `@nexusworks/react`, `@nexusworks/angular`).

## Security

Report vulnerabilities privately — see `SECURITY.md`.

## License

By contributing, you agree that your contributions are licensed under the Apache License 2.0.
