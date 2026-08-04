# signal-ui

**Reusable Enterprise UI Component Library** — a monorepo shipping shared design tokens and two API-parity component libraries, React and Angular, for data-dense, accessible enterprise product UIs inspired by Linear, Stripe, Vercel, and Notion.

> Part of the [NexusWorks](https://github.com/nexusworks) portfolio — *Ship systems that scale.*

[![CI](https://img.shields.io/github/actions/workflow/status/nexusworks/signal-ui/ci.yml?branch=main&label=CI&color=0F766E)](.github/workflows/ci.yml)
[![License: Apache-2.0](https://img.shields.io/badge/License-Apache_2.0-0F766E.svg)](LICENSE)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.6-3178C6.svg)](tsconfig.base.json)
[![React](https://img.shields.io/badge/React-18-F59E0B.svg)](packages/react/package.json)
[![Angular](https://img.shields.io/badge/Angular-18-DD0031.svg)](packages/angular/package.json)
[![Release](https://img.shields.io/github/v/release/nexusworks/signal-ui?color=F59E0B)](CHANGELOG.md)

## Why this exists

Most component library portfolio projects pick one framework and stop there.
Real enterprises run React *and* Angular teams side by side and end up with
two design systems that drift apart pixel-by-pixel. `signal-ui` proves out a
different model: **one design token source, two thin framework bindings**,
so a `Button` looks, behaves, and passes accessibility audits identically
whether it's mounted in a React micro-frontend or a legacy Angular admin
console.

## Recruiter pitch

This repo demonstrates:

- **Design systems architecture** — a token-first pipeline (`@nexusworks/tokens`)
  consumed by independently-versioned React and Angular packages, orchestrated
  with Turborepo and released via Changesets.
- **Accessibility as an engineering discipline** — WCAG 2.1 AA is enforced by
  Storybook's a11y addon at author-time and by a Playwright + axe-core suite
  in CI, not just claimed in a README.
- **Framework-agnostic component design** — identical prop/input surfaces,
  identical CSS class contracts, and mirrored unit test suites (Vitest for
  React, Karma/Jasmine for Angular) prove the parity claim rather than assert it.
- **Data-dense UI craft** — a `DataTable` primitive built on a real semantic
  `<table>` with keyboard-sortable, screen-reader-correct headers, the kind of
  detail that separates admin-panel UI from consumer marketing sites.

## Architecture

```mermaid
graph TD
    Tokens["@nexusworks/tokens<br/>JSON + CSS custom properties"]
    React["@nexusworks/react<br/>Vite + Vitest"]
    Angular["@nexusworks/angular<br/>ng-packagr + Karma"]
    SB["Storybook<br/>(a11y addon)"]
    PW["Playwright + axe-core"]
    NPM[("npm registry<br/>@nexusworks/*")]

    Tokens --> React
    Tokens --> Angular
    React --> SB --> PW
    React --> NPM
    Angular --> NPM
    Tokens --> NPM
```

See [`docs/architecture/overview.md`](docs/architecture/overview.md) for the
package graph rationale, sorting model, and theming approach.

## Tech stack

| Layer | Technology |
|-------|-----------|
| Language | TypeScript 5.6 (strict) |
| React library | React 18, Vite (library mode), Vitest, Testing Library |
| Angular library | Angular 18 (standalone components), ng-packagr, Karma/Jasmine |
| Design tokens | JSON + CSS custom properties, framework-agnostic |
| Styling | Plain CSS consuming token custom properties (no runtime CSS-in-JS cost) |
| Documentation | Storybook 8 with `addon-a11y`, `addon-themes` |
| Accessibility testing | Playwright + `@axe-core/playwright` against built Storybook |
| Monorepo tooling | npm workspaces, Turborepo |
| Release | Changesets (independent semver per package) |
| CI/CD | GitHub Actions |

## Repository structure

```
signal-ui/
├── packages/
│   ├── tokens/            # @nexusworks/tokens — JSON + CSS custom properties
│   ├── react/              # @nexusworks/react — Button, DataTable (Vite + Vitest)
│   └── angular/            # @nexusworks/angular — parity components (ng-packagr + Karma)
├── .storybook/              # Root Storybook config, consumes packages/react stories
├── tests/a11y/               # Playwright + axe-core specs against built Storybook
├── docs/
│   ├── architecture/overview.md
│   └── github-projects.md
├── .changeset/               # Changesets config + pending release notes
└── .github/workflows/ci.yml
```

## Quick start

```bash
git clone https://github.com/nexusworks/signal-ui.git
cd signal-ui
npm install

# Run Storybook (React components, live-reload)
npm run storybook          # http://localhost:6006

# Build every package
npm run build

# Lint + typecheck + unit test everything
npm run lint && npm run typecheck && npm run test
```

### Using a component in a React app

```bash
npm install @nexusworks/react @nexusworks/tokens
```

```tsx
import '@nexusworks/tokens/dist/tokens.css';
import { Button, DataTable } from '@nexusworks/react';

<Button variant="primary" size="md" onClick={() => save()}>
  Save changes
</Button>;
```

### Using a component in an Angular app

```bash
npm install @nexusworks/angular @nexusworks/tokens
```

```ts
import { Component } from '@angular/core';
import { ButtonComponent } from '@nexusworks/angular';

@Component({
  standalone: true,
  imports: [ButtonComponent],
  template: `<forge-button variant="primary" (click)="save()">Save changes</forge-button>`,
})
export class ExampleComponent {}
```

## Testing

| Layer | Tool | What it covers |
|-------|------|-----------------|
| React unit tests | Vitest + Testing Library | Component behavior, states, prop contracts |
| Angular unit tests | Karma + Jasmine | Component behavior, states, input/output contracts |
| Accessibility | Playwright + axe-core | Rendered Storybook stories, zero serious/critical violations gate |
| Visual documentation | Storybook `addon-a11y` | Author-time accessibility feedback per story |

```bash
npm run test              # unit tests across all packages (Turborepo-orchestrated)
npm run build-storybook   # static Storybook build, required before a11y tests
npm run test:a11y         # Playwright a11y suite against the built Storybook
```

## Deployment / publishing

Packages publish to npm under the `@nexusworks` scope via
[Changesets](https://github.com/changesets/changesets):

1. Contributors run `npm run changeset` alongside their PR to describe the
   change and bump type (patch/minor/major).
2. Merging to `main` triggers the `release` CI job, which opens or updates a
   "Version Packages" PR.
3. Merging that PR publishes only the packages that actually changed, each
   at its own version.

Storybook itself is built as a static site (`storybook-static/`) suitable for
deployment to GitHub Pages, Chromatic, or any static host as living
documentation.

## Observability & security

- **Bundle size** is tracked implicitly via Vite's build output; a
  size-budget CI check is on the [roadmap](ROADMAP.md).
- **Supply chain** — `npm ci` with a committed lockfile in CI, Dependabot
  recommended for `package.json` updates (see [SECURITY.md](SECURITY.md)).
- **Client-side security baseline** — no `dangerouslySetInnerHTML` /
  `innerHTML` usage in primitives; see [SECURITY.md](SECURITY.md) for the
  full baseline and how to report a vulnerability.

## Ecosystem links

- [`archnotes`](https://github.com/nexusworks/archnotes) — the Next.js docs site could adopt `signal-ui` primitives for its interactive pages.
- [`rolloutlab`](https://github.com/nexusworks/rolloutlab) — the canary demo app's future status dashboard is a candidate `signal-ui` `DataTable` consumer.

## Roadmap

See [ROADMAP.md](ROADMAP.md) for the phased plan — data-dense primitives
(virtualized tables, command palette, charts), theming/motion polish, and
distribution/DX (npm provenance, Figma token sync).

## Interview-ready questions this repo can anchor

- "How do you keep a design system in sync across two different frontend
  frameworks without duplicating logic?" → tokens-as-CSS-custom-properties +
  mirrored test suites, see [`docs/architecture/overview.md`](docs/architecture/overview.md).
- "How do you make accessibility a CI gate instead of a best-effort review
  comment?" → Playwright + axe-core against real rendered DOM, failing the
  build on serious/critical violations.
- "Why a real `<table>` instead of a div-grid for a data table?" → screen
  reader row/column navigation semantics; see the architecture doc's
  rationale.
- "How does independent package versioning work in a monorepo?" → Changesets,
  one changeset per PR, automated "Version Packages" PR.

## Learning outcomes

Building this repo exercises: design token architecture, cross-framework
component API design, WCAG 2.1 AA practices in real markup (not just linting),
Storybook authoring, Playwright + axe-core accessibility testing, Turborepo
task orchestration, and Changesets-based multi-package release management.

## GitHub topics

`design-system` `component-library` `react` `angular` `typescript`
`accessibility` `wcag` `storybook` `monorepo` `turborepo` `design-tokens`

## Releases

See [CHANGELOG.md](CHANGELOG.md). Releases are automated per-package via
Changesets — check each package's own changelog under `packages/*/CHANGELOG.md`
once the first release ships.

## Screenshots

> _Storybook screenshots and a light/dark theme comparison GIF go here once
> the first Chromatic/visual-regression pass is captured — tracked in
> [`docs/github-projects.md`](docs/github-projects.md)._

## Project board & future enhancements

Planned work is tracked as GitHub issues against the board described in
[`docs/github-projects.md`](docs/github-projects.md), including a `Select`
primitive, row virtualization for `DataTable`, and a Figma tokens sync.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) — in short: one changeset per
user-facing PR, and any change to a React component's props/behavior needs a
matching Angular parity issue (or PR) filed in the same breath.

## License

[Apache License 2.0](LICENSE) © NexusWorks.
