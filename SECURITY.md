# Security policy

## Supported versions
Only the latest deployment of `main` is supported.

## Reporting a vulnerability
Please **do not open a public issue**. Report it privately through GitHub: **Security → Report a vulnerability** on this repository. We aim to reply within 5 working days.

## Security measures
- A static site with no backend, database or stored personal data
- HTTPS enforced by GitHub Pages
- A Content-Security-Policy on every page, with no inline scripts and no third-party code
- Dependabot updates for dev dependencies and GitHub Actions
- Actions pinned to major versions with least-privilege `permissions`
- Protected `main` branch: changes only through pull requests that pass CI
