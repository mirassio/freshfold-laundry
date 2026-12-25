# Security policy

## Supported versions
Only the latest deployment of `main` is supported.

## Reporting a vulnerability
Please **do not open a public issue**. Report it privately through GitHub: **Security → Report a vulnerability** on this repository. We aim to reply within 5 working days.

## Security measures
- A static site with no backend, database or stored personal data
- HTTPS enforced by GitHub Pages
- A Content-Security-Policy on every page, with no inline scripts and no third-party code
- Protected `main` branch: changes only through pull requests that pass CI

## Supply chain and code scanning
- **GitHub Actions are pinned to full commit SHAs** (with a version comment Dependabot keeps up to date), run with least-privilege `permissions`, and check out code with `persist-credentials: false`. A test fails if any Action is unpinned
- **CodeQL** (`security-extended` queries) scans the JavaScript and the workflow files on every PR and weekly
- **OpenSSF Scorecard** rates repository and CI practices weekly. Results stay in this repo's Security tab (not published)
- **Dependency audit** in CI (`npm run audit`): fails on any advisory of moderate severity or higher unless it is listed in [`security/audit-allowlist.json`](security/audit-allowlist.json) with the only dependency allowed to pull it in, the reason, and a review date. Expired entries fail CI
- **Dependabot** version updates (weekly), security alerts and automatic security fixes are enabled
- **Secret scanning with push protection** blocks commits that contain credentials
- All npm packages are dev-only (build, lint and test tools). None of them is shipped to visitors

## Accepted risks
| Advisories | Package | Why accepted | Review by |
|---|---|---|---|
| 10 (domutils, parse5, css-what; DoS and selector-parsing bugs) | via `pa11y-ci` → `cheerio` | Dev-only. cheerio is used only to read a sitemap, which this project doesn't use, and CI parses only our own pages. Patched major versions break cheerio 1.2.0 (tested), and npm's suggested fix downgrades pa11y-ci | 2027-03-31 |
