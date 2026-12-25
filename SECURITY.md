# Security policy

## Supported versions
Only the latest deployment of `main` is supported.

## Reporting a vulnerability
Please **do not open a public issue**. Report it privately through GitHub's private vulnerability reporting:

**https://github.com/mirassio/freshfold-laundry/security/advisories/new**

Include the affected page or file, steps to reproduce, and the impact you expect. Reports are only visible to the maintainer.

## Disclosure process
1. **Acknowledgement** within 5 working days.
2. **Assessment**: we confirm the issue and agree on severity with you within 10 working days.
3. **Fix**: a fix is released as soon as practical, normally within 30 days for high or critical issues.
4. **Disclosure**: we publish a GitHub security advisory once the fix is live, crediting you unless you prefer otherwise. Please keep the details private until then (coordinated disclosure, up to 90 days).

In scope: this repository and the site at https://mirassio.github.io/freshfold-laundry/. Out of scope: GitHub's own infrastructure, and the fictional business details shown on the site.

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
