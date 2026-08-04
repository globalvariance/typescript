# @nexusworks/tokens

Framework-agnostic design tokens for the NexusWorks UI system — the single
source of truth consumed by both [`@nexusworks/react`](../react) and
[`@nexusworks/angular`](../angular).

## Usage

```css
@import '@nexusworks/tokens/dist/tokens.css';
```

```ts
import { tokens, cssVar } from '@nexusworks/tokens';

tokens.color.brand.teal[700]; // '#0f766e'
cssVar('color-primary');      // 'var(--forge-color-primary)'
```

## What's inside

- `tokens.json` — raw token values, useful for tooling (Figma sync, theming
  editors, snapshot tests).
- `tokens.css` — the same values as CSS custom properties, plus light/dark
  theme mapping via `[data-theme="dark"]`.

See [`docs/architecture/overview.md`](../../docs/architecture/overview.md) at
the repo root for the full theming and parity rationale.
