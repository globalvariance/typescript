# Security Policy

## Supported Versions

| Version | Supported |
|---------|-----------|
| main    | ✅ |
| latest release | ✅ |

## Reporting a Vulnerability

Please **do not** open a public GitHub issue for security vulnerabilities.

Email: `security@nexusworks.dev` (portfolio placeholder)

Include reproduction steps, impact assessment, and any suggested remediation.
We aim to acknowledge within **72 hours**.

## Scope

This repository is primarily documentation plus a static Next.js site with
no backend, database, or user authentication — the practical attack surface
is limited to:

- **Supply chain**: npm dependencies for the `site/` package (Dependabot enabled)
- **XSS via rendered Markdown/MDX**: content is authored by maintainers only;
  the site does not accept or render untrusted user-submitted content
- **Build/deploy pipeline**: GitHub Actions workflow permissions are scoped
  to the minimum required (`contents: read`, `pages: write` only on the
  deploy job)

## General NexusWorks Baseline

- Dependency scanning in CI (Dependabot / `npm audit`)
- No secrets committed; deployment tokens live in GitHub Environments
- Structured review required before merging to `main` (branch protection)
