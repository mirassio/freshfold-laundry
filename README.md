# FreshFold — Dry Cleaning & Laundry website

[![CI](https://github.com/mirassio/freshfold-laundry/actions/workflows/ci.yml/badge.svg)](https://github.com/mirassio/freshfold-laundry/actions/workflows/ci.yml)
[![Deploy](https://github.com/mirassio/freshfold-laundry/actions/workflows/deploy.yml/badge.svg)](https://github.com/mirassio/freshfold-laundry/actions/workflows/deploy.yml)

**Live site:** https://mirassio.github.io/freshfold-laundry/

An **educational project**: a fast, accessible static website for a **fictional** dry cleaning and laundry business, built with a full SDLC (requirements, design, tests, CI/CD). It has services, a price list in tenge, a pickup form (demo preview only), an FAQ and opening hours. It is hosted for free on GitHub Pages.

> ⚠️ **FreshFold is not a real business.** Every page says it is a fictional business, is excluded from search engines, and has no working contact channels. CI enforces this. See [docs/04](docs/04-deployment-and-operations.md) for how a real business could adapt it.

**Languages:** Russian (default) · [Қазақша](https://mirassio.github.io/freshfold-laundry/kk/) · [English](https://mirassio.github.io/freshfold-laundry/en/)

## Quick start
```bash
npm ci
npm run build        # regenerate site/ from src/ (templates + translations)
npm run serve        # http://localhost:8080
npm test             # HTML validation + requirement tests
npm run test:a11y    # WCAG 2 AA scan (with the server running)
```

## Project documentation (SDLC)
| Phase | Document |
|---|---|
| Requirements | [docs/01-requirements.md](docs/01-requirements.md) |
| Design | [docs/02-design.md](docs/02-design.md) |
| Testing | [docs/03-test-plan.md](docs/03-test-plan.md) |
| Deployment & operations | [docs/04-deployment-and-operations.md](docs/04-deployment-and-operations.md) |
| Backlog | [docs/05-backlog.md](docs/05-backlog.md) |
| Change history | [CHANGELOG.md](CHANGELOG.md) |
| Contributing / workflow | [CONTRIBUTING.md](CONTRIBUTING.md) |
| Security policy | [SECURITY.md](SECURITY.md) |

## Tech
Plain HTML, CSS and JavaScript with no external requests. The three language versions are generated from shared templates by a zero-dependency Node script (`scripts/build.mjs`), and the output is committed. Edit `src/`, never the generated pages. CI runs on GitHub Actions: html-validate, `node:test` and pa11y-ci (axe + HTML_CodeSniffer).

## License
Code: MIT (see [LICENSE](LICENSE)). Business content and branding belong to the business owner.
