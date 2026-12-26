# 04 — Deployment, release & operations

## Environments
| Environment | URL | Source |
|---|---|---|
| Local | http://localhost:8080 | `npm run serve` |
| Pull request (CI) | n/a (tests only) | PR branch |
| Production | https://mirassio.github.io/freshfold-laundry/ | `main`, via `.github/workflows/deploy.yml` |

## Editing content
Pages in `site/` (except `404.html`) are **generated**. Never edit them directly:
1. Change text in `src/i18n/ru.json`, `kk.json` and `en.json` (always all three), the layout in `src/templates/`, or prices in `src/prices.json`.
2. Run `npm run build`, then `npm test`.
3. Commit `src/` and the regenerated `site/` together. CI runs `npm run check:build` and fails if they don't match.

## Rebuilding the fonts
Only needed to change weights or character coverage. Download the Fira TTFs from google/fonts (`ofl/firasans`, `ofl/firasanscondensed`), then:
```bash
pip install fonttools brotli
python scripts/subset_fonts.py <folder with the TTFs> site/fonts
npm run build   # updates the content hash in page URLs
```
The script fails if any Kazakh letter is missing. If the text changes a lot, or fonts change, regenerate the fallback metrics with `python scripts/fallback_metrics.py <fonts dir>` (the docstring lists the fallback font files it needs) and paste the output into `styles.css`.

## Change & release process
1. Open an issue (bug or feature template).
2. Create a branch `feat/<short-name>` or `fix/<short-name>` from `main`.
3. Commit using [Conventional Commits](https://www.conventionalcommits.org/) (`feat:`, `fix:`, `docs:` …).
4. Open a PR. The template asks for requirement IDs, a test summary and screenshots.
5. CI (`ci.yml`) must pass, and the PR must be reviewed. `main` is protected and can't be pushed to directly.
6. When the PR merges, `deploy.yml` runs the same tests and then publishes `site/` to GitHub Pages.
7. For a release, bump `package.json`, update `CHANGELOG.md`, tag `vX.Y.Z` and create a GitHub Release.

## Rollback
Pick one:
- `git revert <bad-commit>` → PR → merge. The deploy runs again automatically.
- Actions → **Deploy to GitHub Pages** → pick the last good run → **Re-run all jobs**.

## Monitoring & maintenance
- Dependabot checks npm dev dependencies and GitHub Actions every week.
- Quarterly: re-run the manual test checklist and review the prices and privacy notice.
- Security issues: see `SECURITY.md`.

## Turning this into a real business site (checklist)
The site is in **demo mode**: it is for a fictional business, and CI (NFR-DEMO-1/2) stops anyone from removing the safeguards by accident. To adapt it for a real business that you own or represent:
- [ ] Replace the fictional name, address, phone and email with the real ones
- [ ] Re-enable the WhatsApp hand-off in `js/main.js` and restore `tel:` / `mailto:` links
- [ ] Remove the fictional-business notice and `noindex`, restore `robots.txt` and add a `sitemap.xml`
- [ ] Update NFR-DEMO-1/2 and their tests in a reviewed PR
- [ ] Get the privacy notice reviewed by a lawyer and add the legal entity name and BIN
- [ ] Confirm the prices
- [ ] Optional custom domain: add a `site/CNAME` file, set DNS, enable "Enforce HTTPS"
- [ ] Update the `canonical` URLs if the domain changes
