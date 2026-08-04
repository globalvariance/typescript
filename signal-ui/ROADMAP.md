# Roadmap

`signal-ui` aims to be a genuinely reusable, enterprise-grade design system —
inspired by the data-density and polish of Linear/Stripe/Vercel/Notion, not
another generic admin template.

## v0.1 — Foundation (current)
- [x] Design tokens package (color, spacing, typography, motion; light/dark)
- [x] React `Button` and `DataTable` primitives
- [x] Angular parity `Button` and `DataTable` components
- [x] Storybook for React with accessibility addon
- [x] Playwright + axe-core a11y test suite
- [x] Changesets-based independent package versioning

## v0.2 — Data-Dense Primitives
- [ ] `DataTable`: column resizing, sticky headers, row virtualization (react-window/CDK virtual scroll)
- [ ] `Combobox` / command palette primitive (Linear/Vercel-style ⌘K)
- [ ] `Charts` primitives (sparkline, bar, line) built on a headless charting core shared by React and Angular wrappers
- [ ] `Toast` / notification system with motion-respecting animations

## v0.3 — Theming & Motion
- [ ] Runtime theme switching (light/dark/system) with no flash-of-wrong-theme
- [ ] Documented motion guidelines page (durations, easing curves) enforced via a lint rule
- [ ] Brand theming support (consumers override token values without forking components)

## v0.4 — Distribution & DX
- [ ] Publish to npm under `@nexusworks/*` with provenance attestation
- [ ] Figma token sync (design tokens as the bridge between Figma and code)
- [ ] Angular Storybook parity alongside the existing React Storybook

## v1.0 — GA
- [ ] Full WCAG 2.1 AA audit sign-off across all components
- [ ] Visual regression testing (Chromatic or Playwright screenshot diffing) in CI
- [ ] Adopted by at least one other `forge-*` product repo as its UI layer

## Under Consideration
- Web Components wrapper for framework-agnostic consumption
- Vue adapter package

Have an idea? Open a [feature request](.github/ISSUE_TEMPLATE/feature_request.md) — see `docs/github-projects.md`.
