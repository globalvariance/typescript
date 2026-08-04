# Architecture Overview

`signal-ui` is a Turborepo-orchestrated monorepo that ships **one set of design
tokens** consumed by **two parallel component libraries** — React and Angular
— so product teams standardized on either framework get the same visual
language, motion, and accessibility guarantees.

## Goals

- **Framework parity, not framework lock-in.** Every primitive (`Button`,
  `DataTable`, ...) exists in both `@nexusworks/react` and `@nexusworks/angular`
  with matching props/inputs, matching CSS class names, and matching
  behavior under test.
- **Tokens as the single source of truth.** Colors, spacing, typography,
  motion, elevation, and z-index live once in `@nexusworks/tokens` as JSON
  (for JS/TS consumption, e.g. building a Figma plugin or theming engine)
  and CSS custom properties (for runtime theming, light/dark, and consumption
  by either framework without a build step).
- **Accessibility is a build gate, not a checklist.** Storybook's a11y addon
  catches issues at author-time; Playwright + axe-core catches regressions
  in CI against real rendered DOM.

## Package graph

```mermaid
graph TD
    Tokens["@nexusworks/tokens<br/>(JSON + CSS custom properties)"]
    React["@nexusworks/react<br/>(Vite + Vitest)"]
    Angular["@nexusworks/angular<br/>(ng-packagr + Karma)"]
    Storybook["Storybook<br/>(root .storybook/)"]
    Playwright["Playwright + axe-core<br/>(tests/a11y/)"]

    Tokens --> React
    Tokens --> Angular
    React --> Storybook
    Storybook --> Playwright
```

## Why a semantic `<table>`, not a div-grid, for `DataTable`

Data-dense admin UIs (Linear, Stripe Dashboard, Vercel, Notion databases)
are frequently rebuilt as `<div>` grids for layout flexibility (virtualization,
sticky columns), which silently breaks screen-reader table navigation
(`Ctrl+Alt+Arrow` in NVDA/JAWS, row/column announcements). `signal-ui`'s
`DataTable` renders a real `<table>` with `<caption>`, `scope="col"`, and
`aria-sort`, and only reaches for ARIA grid patterns if/when virtualization
is added — tracked in the [roadmap](../../ROADMAP.md).

## Sorting model

Both implementations use identical **three-state client-side sort** cycling:
unsorted → ascending → descending → unsorted, toggled via a `<button>` inside
the `<th>` (so the whole header cell stays keyboard/AT-focusable as a single
stop) and mirrored to `aria-sort` on the `<th>` itself.

## Theming

Dark mode is a `data-theme="dark"` attribute on any ancestor element (typically
`<html>`), not a class-per-component convention — this lets consuming apps
flip themes at the document root and have every NexusWorks primitive (React or
Angular, mounted anywhere in the tree) repaint via CSS custom property
cascade, with zero JS re-render cost.

## Release model

Changesets manages independently-versioned packages (`@nexusworks/tokens`,
`@nexusworks/react`, `@nexusworks/angular`) from one repo, publishing only the
packages that changed since the last release. See
[CONTRIBUTING.md](../../CONTRIBUTING.md) for the day-to-day contributor flow.
