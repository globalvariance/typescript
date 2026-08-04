# Security Policy

## Supported Versions

| Version | Supported |
|---------|-----------|
| main    | ✅ |
| latest release of each package | ✅ |

## Reporting a Vulnerability

Please **do not** open a public GitHub issue for security vulnerabilities.

Email: `security@nexusworks.dev` (portfolio placeholder)

Include reproduction steps, affected package/version, and impact assessment.
We aim to acknowledge within **72 hours**.

## Scope

`signal-ui` ships client-side UI component libraries with no backend or
data storage. Relevant risk surface:

- **Supply chain**: npm dependency vulnerabilities (Dependabot + `npm audit` in CI)
- **XSS via unsanitized `dangerouslySetInnerHTML`/`innerHTML` usage**:
  components that render user-provided content (e.g., `DataTable` cell
  renderers) document the caller's responsibility to sanitize untrusted
  HTML; the library itself never injects raw HTML from props by default
- **Build/publish pipeline**: npm publish tokens are scoped, stored as
  GitHub Environment secrets, and only used from the release workflow after
  required approvals

## General NexusWorks Baseline

- Dependency scanning in CI (Dependabot / `npm audit`)
- No secrets committed
- Signed, reproducible releases via changesets + GitHub Actions
