# 01 — Requirements (SRS)

| Field | Value |
|---|---|
| Project | FreshFold dry cleaning & laundry website |
| Version | 1.1.0 |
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
**Out of scope for v1:** online payment, user accounts, order tracking, a backend or database, a Russian or Kazakh version (see the backlog).

## 4. Functional requirements
| ID | Requirement | Verified by |
|---|---|---|
| FR-1 | The home page shows the Services, Prices, How it works, Order, FAQ and Contact sections | `tests/site.test.mjs` FR-1 |
| FR-2 | The price list shows at least 10 items priced in tenge (₸), grouped into categories, plus a list of surcharges and discounts | FR-2 test |
| FR-8 | Price categories are tabs that work with mouse and keyboard (arrow keys, Home, End). Without JavaScript, every category is shown | FR-8 test, manual test TC-11 |
| FR-3 | The order form collects name, phone, address and service, and requires consent | FR-3 test, manual test TC-03 |
| FR-4 | Every form control has a visible label | FR-4 test, pa11y |
| FR-5 | Submitting a valid form shows an on-page preview of the order message and sends nothing (demo mode) | Manual test TC-04, NFR-DEMO-2 test |
| FR-6 | Submitting an invalid form highlights the bad fields and shows an error message that is announced to screen readers | Manual test TC-05 |
| FR-7 | Navigation collapses into a menu button on screens narrower than 820 px | Manual test TC-06 |

## 5. Non-functional requirements
| ID | Category | Requirement | Verified by |
|---|---|---|---|
| NFR-A11Y-1 | Accessibility | Meets WCAG 2.1 AA (contrast, labels, landmarks, keyboard use, skip link, reduced motion) | pa11y-ci (axe + HTML_CodeSniffer) in CI |
| NFR-A11Y-2 | Accessibility | Text on the rotated hero ticket meets 4.5:1 contrast. Scanners can't sample a rotated background, so this is checked from the CSS colour tokens | NFR-A11Y-2 test |
| NFR-SEC-1 | Security | A Content-Security-Policy on every page, no third-party scripts or styles, no inline JS | Unit test, html-validate |
| NFR-SEC-2 | Security | HTTPS only (GitHub Pages enforces it). Dependencies are watched by Dependabot | Repo settings |
| NFR-PRIV-1 | Privacy | No cookies, analytics, storage or network calls. Personal data never leaves the browser | Unit test, code review |
| NFR-COMP-1 | Compliance | A privacy notice that covers the Kazakhstan Law "On Personal Data and Its Protection", with explicit consent | Unit test, legal review (owner) |
| NFR-PERF-1 | Performance | No frameworks. Fonts are self-hosted (no third-party requests). Total page weight under 200 KB | Manual check (1.1.0: about 132 KB) |
| NFR-PORT-1 | Hosting | A static site that runs on any free static host (GitHub Pages) | Deployment |
| NFR-DEMO-1 | Honesty | Every page shows a "Student project, not a real business" banner, has `noindex, nofollow`, and `robots.txt` disallows all crawling | NFR-DEMO-1 test |
| NFR-DEMO-2 | Honesty / privacy | No real contact channels: no WhatsApp, `tel:` or `mailto:` links. Contact details are marked fictional | NFR-DEMO-2 test |
| NFR-MAINT-1 | Maintainability | Plain HTML, CSS and JS with no build step. Every change goes through a pull request with CI | Branch protection |
