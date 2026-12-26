# 01 — Requirements (SRS)

| Field | Value |
|---|---|
| Project | FreshFold dry cleaning & laundry website |
| Version | 1.7.0 |
| Status | Approved for release as a **student / educational demo** (fictional business) |
| Date | 2026-12-25 |

## 1. Purpose
An educational project: a marketing website for a **fictional** dry cleaning and laundry business, built with a full SDLC. It shows services and prices and has a pickup request form. Because the business is not real, the published site must never be mistaken for a real one (see NFR-DEMO-1/2).

## 2. Stakeholders
| Role | Interest |
|---|---|
| Business owner | Gets more orders, needs low running costs (free hosting) |
| Customers | Find prices quickly and book a pickup from a phone |
| Developer / maintainer | A simple, testable codebase that is easy to deploy |

## 3. Scope
**In scope:** a one-page site (services, prices, how it works, order form, FAQ, contact and hours), a privacy notice, a 404 page, SEO basics and CI/CD to GitHub Pages.
**Out of scope:** online payment, user accounts, order tracking, a backend or database.

## 4. Functional requirements
| ID | Requirement | Verified by |
|---|---|---|
| FR-1 | The home page shows the Services, Prices, How it works, Order, FAQ and Contact sections | `tests/site.test.mjs` FR-1 |
| FR-2 | The price list shows at least 10 items priced in tenge (₸), grouped into categories, plus a list of surcharges and discounts | FR-2 test |
| FR-9 | The site is available in Russian (default, at the root), Kazakh (`/kk/`) and English (`/en/`). Every page has a language switcher (order: Kazakh, Russian, English) that opens the same page in the other language | I18N-1 test, manual test TC-12 |
| FR-8 | Price categories are tabs that work with mouse and keyboard (arrow keys, Home, End). Without JavaScript, every category is shown | FR-8 test, manual test TC-11 |
| FR-3 | The order form collects name, phone, address and service, and requires consent | FR-3 test, manual test TC-03 |
| FR-4 | Every form control has a visible label | FR-4 test, pa11y |
| FR-5 | Submitting a valid form shows an on-page preview of the order message and sends nothing (demo mode). Required fields are marked with *. Each invalid field shows its own message, linked with `aria-describedby`, which clears as soon as the field is corrected. The phone format is actually enforced | Manual test TC-04, FR-5 test, NFR-DEMO-2 test |
| FR-6 | Submitting an invalid form highlights the bad fields and shows an error message that is announced to screen readers | Manual test TC-05 |
| FR-7 | Navigation collapses into a menu button on screens narrower than 820 px | Manual test TC-06 |

## 5. Non-functional requirements
| ID | Category | Requirement | Verified by |
|---|---|---|---|
| NFR-A11Y-1 | Accessibility | Meets WCAG 2.1 AA (contrast, labels, landmarks, keyboard use, skip link, reduced motion). Touch targets are at least 44 × 44 px (menu button, language switcher, FAQ questions), and the checkbox is 24 px with its whole label clickable | pa11y-ci (axe + HTML_CodeSniffer) in CI |
| NFR-A11Y-2 | Accessibility | Text on the rotated hero ticket meets 4.5:1 contrast. Scanners can't sample a rotated background, so this is checked from the CSS colour tokens | NFR-A11Y-2 test |
| NFR-SEC-1 | Security | A Content-Security-Policy on every page, no third-party scripts or styles, no inline JS | Unit test, html-validate |
| NFR-SEC-2 | Security | HTTPS only (GitHub Pages enforces it). Dependencies are watched by Dependabot | Repo settings |
| NFR-PRIV-1 | Privacy | No cookies, analytics, storage or network calls. Personal data never leaves the browser | Unit test, code review |
| NFR-COMP-1 | Compliance | A privacy notice that covers the Kazakhstan Law "On Personal Data and Its Protection", with explicit consent | Unit test, legal review (owner) |
| NFR-A11Y-3 | Accessibility | Focus indicators have at least 3:1 contrast against their surroundings (ink on light surfaces, orange on the dark footer). No horizontal scrolling down to 320 px wide | NFR-A11Y-3 test, manual check at 320 px |
| NFR-PERF-1 | Performance | No frameworks. Fonts are self-hosted, one file per weight. Page weight under 300 KB | Lighthouse CI budget, checked on every PR (1.3.0: 270–272 KB home pages, 200 KB privacy) |
| NFR-I18N-1 | Localisation | Each language page sets the right `lang`, links its alternates with `hreflang`, and has the same structure and prices as the others | I18N-1, I18N-2 tests |
| NFR-I18N-2 | Localisation | Russian and Kazakh contain no untranslated English. All languages share the same set of text keys (the build fails otherwise) | I18N-3 test, build script |
| NFR-PORT-1 | Hosting | A static site that runs on any free static host (GitHub Pages) | Deployment |
| NFR-DEMO-1 | Honesty | Every page says the business is fictional and the site is a student project (footer line; a note on the 404 page), has `noindex, nofollow`, and `robots.txt` disallows all crawling | NFR-DEMO-1 test |
| NFR-DEMO-2 | Honesty / privacy | No real contact channels: no WhatsApp, `tel:` or `mailto:` links. Contact details are marked fictional | NFR-DEMO-2 test |
| NFR-I18N-3 | Localisation | Kazakh text renders in one typeface with correct spacing: fonts are not split by character set, the fallback fonts cover Kazakh, and CSS/JS URLs carry a content hash so pages never pair with an outdated stylesheet | NFR-I18N-3 test, `scripts/subset_fonts.py` coverage check |
| NFR-QUAL-1 | Quality | Every PR passes CSS lint (Stylelint), Lighthouse (performance ≥ 90, accessibility ≥ 95, best practices ≥ 95, core SEO audits, zero third-party requests) and a link check covering internal links, anchors and external URLs | CI steps "CSS lint", "Lighthouse", "Links" |
| NFR-SEC-2 | Security | Supply chain: Actions pinned to commit SHAs, no persisted checkout credentials, CodeQL and Scorecard scanning, and a dependency audit with documented, time-limited exceptions | NFR-SEC-2 test, CI "Dependency audit", CodeQL and Scorecard workflows |
| NFR-MAINT-1 | Maintainability | Plain HTML, CSS and JS. Pages are generated from one template per page by a zero-dependency Node script (`npm run build`), and the output is committed so GitHub Pages serves it as-is. CI fails if the committed pages are out of date. Every change goes through a pull request with CI | `check:build` in CI, branch protection |
