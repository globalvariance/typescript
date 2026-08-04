# GitHub Projects Board

This repository tracks work on a GitHub Projects (v2) board named
**NexusWorks UI — Roadmap**. It is intentionally lightweight: four columns,
label-driven automation, no custom fields beyond what's listed below.

## Columns

| Column | Meaning |
| --- | --- |
| Backlog | Triaged, not yet scheduled |
| Ready | Scoped, acceptance criteria written, unblocked |
| In Progress | Actively being worked (linked PR required) |
| Done | Merged and released (or shipped in an unreleased changeset) |

## Automation rules

- Issues labeled `status: ready` are auto-added to **Ready**.
- Opening a PR that references an issue (`Closes #123`) moves the linked
  issue to **In Progress**.
- Merging that PR moves it to **Done**.

## Labels used for triage

| Label | Purpose |
| --- | --- |
| `package: react` | Scoped to `@nexusworks/react` |
| `package: angular` | Scoped to `@nexusworks/angular` |
| `package: tokens` | Scoped to `@nexusworks/tokens` |
| `a11y` | Accessibility defect or enhancement |
| `parity` | React/Angular behavior or API drifted |
| `good first issue` | Small, well-scoped, mentoring available |

## Seed issues (create these first)

1. **[package: react] Add `Select` primitive with combobox a11y pattern**
   Native-feeling multi/single select with WAI-ARIA combobox pattern,
   keyboard type-ahead, and Storybook + Playwright a11y coverage.
2. **[package: angular] Add `Select` primitive (parity with React)**
   Mirror the React `Select` API and CSS class names once the React version
   lands; add Karma unit tests and a Storybook parity note.
3. **[a11y][parity] Automate visual + a11y parity checks between frameworks**
   Explore a script that renders the same story config in both React and
   Angular test harnesses and diffs computed ARIA trees.
4. **[package: tokens] Publish a Figma tokens plugin using `tokens.json`**
   Turn `packages/tokens/src/tokens.json` into a Figma Variables sync so
   design and code stay in lockstep.
5. **[good first issue] Add `Tooltip` primitive**
   Radix-style anchored tooltip, dismissible on Escape, `aria-describedby`
   wired automatically.

## Milestones

Milestones mirror [ROADMAP.md](../ROADMAP.md) phases (`v0.2 — Data-Dense
Primitives`, `v0.3 — Theming & Motion`, `v0.4 — Distribution & DX`) so a
milestone's percentage complete is a reasonable proxy for phase completion.
