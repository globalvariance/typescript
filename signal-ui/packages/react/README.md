# @nexusworks/react

React primitives for the NexusWorks UI system — Next.js-ready, WCAG 2.1 AA
targeted, styled with [`@nexusworks/tokens`](../tokens).

## Install

```bash
npm install @nexusworks/react @nexusworks/tokens
```

```tsx
import '@nexusworks/tokens/dist/tokens.css';
import { Button, DataTable } from '@nexusworks/react';
```

## Components

| Component | Notes |
|-----------|-------|
| `Button` | 4 variants × 3 sizes, loading state, start/end icon slots |
| `DataTable` | Semantic `<table>`, client-side 3-state column sorting, loading/empty states |

Full interactive documentation lives in the root Storybook — run
`npm run storybook` from the repo root.

## Development

```bash
npm run build       # vite build -> dist/
npm run test        # vitest run --coverage
npm run typecheck
npm run lint
```
