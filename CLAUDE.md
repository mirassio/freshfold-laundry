# FreshFold Laundry: notes for Claude

A fictional dry-cleaning site built as a student SDLC project: static HTML, CSS and JS on GitHub Pages, in Russian (default, at the root), Kazakh (`/kk/`) and English (`/en/`).

## Editing content
- `site/index.html`, `site/privacy.html`, `site/kk/*` and `site/en/*` are **generated**. Never edit them. Change the sources, then run `npm run build`:
  - layout: `src/templates/*.html` (`{{key}}`, `{{price:item}}`, `{{asset:path}}` placeholders)
  - text: `src/i18n/ru.json`, `kk.json`, `en.json`. **Every key goes in all three**, or the build fails
  - prices: `src/prices.json`
- Commit `src/` and the regenerated `site/` together. CI's `check:build` fails if they differ.
- Changing the CSS or JS changes its content hash in the page URLs, so rebuild after editing `site/css` or `site/js` too.
- `site/404.html` is hand-written and trilingual. Its links are absolute (`/freshfold-laundry/...`).
- Kazakh text was written by the developer and still needs a native-speaker review (backlog BL-7). Don't present it as reviewed.

## Rules that must hold
- **Demo safeguards (NFR-DEMO-1/2):** a "fictional business, student project" notice on every page (the footer; a note on the 404 page); `noindex` plus `robots.txt` `Disallow: /`; no `tel:`, `mailto:` or `wa.me` links; fictional contacts only (+7 (000) 000-00-00, demo@example.com); the form shows an on-page preview and never sends anything.
- **CSP in a meta tag:** no inline scripts, styles or event handlers, and no third-party requests (fonts are self-hosted). No cookies, storage or network calls in JS.
- **Accessibility:** WCAG 2 AA, 4.5:1 text contrast, a `<label>` for every control, visible focus, reduced motion respected.
- **Fonts:** one WOFF2 per weight with Latin and all Cyrillic, built by `scripts/subset_fonts.py`. Don't split fonts by `unicode-range`: kerning breaks for the Kazakh letters ә ғ қ ң ө ұ ү һ і. Keep `font-display: swap` with the size-adjusted fallbacks from `scripts/fallback_metrics.py`. They keep layout shift at 0. `optional` was tried and rejected because slow first visits never got Fira.
- **CSS:** keep `max-width`/`min-width` media queries, not the `width <=` range syntax (it needs Safari 16.4+). Stylelint enforces this.

## Security
- Pin every Action to a full commit SHA with a `# vX.Y.Z` comment, and use `persist-credentials: false` on checkout. The NFR-SEC-2 test enforces both.
- `npm run audit` must pass. Don't silence a new advisory: fix it, or add a reviewed entry to `security/audit-allowlist.json` (one advisory, the allowed direct dependency, the reason, and a review date at most about 3 months out) and update the table in `SECURITY.md`.
- Run `/security-review` on changes before merging.

## Commands
- `npm run build` generates the pages; `npm run check:build` verifies them without writing.
- `npm test` runs html-validate, Stylelint and the requirement tests in `tests/`.
- `npm run audit` runs the dependency audit gate.
- `npm run serve`, then `npm run test:a11y` (pa11y on port 8080).
- `npm run test:lighthouse` runs Lighthouse CI: scores and a 300 KB page budget. Locally, set `CHROME_PATH`.
- CI also checks links with lychee (`lychee.toml`), against the site served under `/freshfold-laundry/`.

## Process
- `main` is protected: open a PR, and the "Lint, test & accessibility" check must pass. Merging deploys to Pages.
- Definition of done: a requirement ID traced in `docs/01-requirements.md`, tests updated, a CHANGELOG entry (Keep a Changelog, SemVer), and docs updated if behaviour changed. Tag and release after merging.
- Commit with the repo-local noreply identity. Never put personal emails in commits or files.
