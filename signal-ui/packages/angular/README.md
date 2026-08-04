# @nexusworks/angular

Angular primitives for the NexusWorks UI system — standalone components with
API parity to [`@nexusworks/react`](../react), styled with
[`@nexusworks/tokens`](../tokens).

## Install

```bash
npm install @nexusworks/angular @nexusworks/tokens
```

```ts
import { ButtonComponent, DataTableComponent } from '@nexusworks/angular';
```

## Components

| Component | Selector | Notes |
|-----------|----------|-------|
| `ButtonComponent` | `forge-button` | Same variants/sizes/loading semantics as the React `Button` |
| `DataTableComponent` | `forge-data-table` | Same sorting model and semantic `<table>` markup as the React `DataTable` |

## Development

```bash
npm run build       # ng-packagr -> dist/
npm run test        # karma start karma.conf.cjs --single-run
npm run typecheck
npm run lint
```

Parity with `@nexusworks/react` is a project-level requirement — see the root
[CONTRIBUTING.md](../../CONTRIBUTING.md#component-parity-rule).
