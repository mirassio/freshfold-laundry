# 02 — Architecture & design

## Architecture
```
Browser ──HTTPS──► GitHub Pages (static files from /site)
   │
   └── order form (JS, in browser only) ──► on-page preview of the message (demo: nothing is sent)
```
- **No backend.** That removes server-side attack surface, hosting costs and personal-data storage.
- **Order flow (demo mode).** The form is checked in the browser, then the order message is shown on the page. Nothing is transmitted. For a real business, this step would hand the message to WhatsApp (`https://wa.me/<number>?text=...`). That is deliberately disabled because the business is fictional.
- **Without JS**, the form submits to its own page and nothing is sent.

## File layout
| Path | Purpose |
|---|---|
| `src/templates/*.html` | Page templates with `{{placeholders}}` |
| `src/i18n/{ru,kk,en}.json` | Text for each language (same keys in all three) |
| `src/prices.json` | Price list data: item keys and prices in tenge |
| `scripts/build.mjs` | Generates the language pages (zero dependencies) |
| `site/index.html`, `site/privacy.html` | Russian pages (default), **generated** |
| `site/kk/`, `site/en/` | Kazakh and English pages, **generated** |
| `site/404.html` | Not-found page (absolute paths for GitHub Pages) |
| `site/css/styles.css` | All styles, with design tokens in `:root` |
| `site/js/main.js` | Mobile nav and the order form preview |
| `tests/` | Automated checks traced to requirements |

## Design decisions (ADR summary)
| # | Decision | Reason |
|---|---|---|
| ADR-1 | Static HTML, no framework or build step | Fewest moving parts, free hosting, easy to change for non-developers |
| ADR-2 | GitHub Pages deployed by GitHub Actions | Free, HTTPS, deploys only after tests pass, keeps an audit trail |
| ADR-3 | WhatsApp hand-off for orders (disabled in demo mode) | Customers in Kazakhstan already use WhatsApp, so no backend is needed. Disabled for the demo so visitors can't send personal data to a number nobody controls |
| ADR-4 | System font stack, inline SVG art | No external requests (privacy, CSP, speed) |
| ADR-5 | CSP in a `<meta>` tag | GitHub Pages can't set custom headers. Note that `frame-ancestors` can't be set this way |
| ADR-7 | Self-hosted Fira Sans and Fira Sans Condensed (OFL licence in `site/fonts/OFL.txt`), split into latin, cyrillic and cyrillic-ext files with `unicode-range` | Covers the Kazakh letters ә ғ қ ң ө ұ ү һ і (1.1.0 used Barlow, which has no Cyrillic). No calls to Google Fonts, which would break the CSP and leak visitor IPs |
| ADR-8 | Static pages per language, generated from shared templates | Real pages with the right `lang` work without JavaScript, can be linked to and are read correctly by screen readers. One template keeps the three languages identical in structure, and the build fails if a translation is missing |
| ADR-9 | Russian at the root, no automatic redirect by browser language | Russian is the client's default. Redirects based on browser language can trap users in the wrong language, and remembering a choice would need storage, which NFR-PRIV-1 rules out. The switcher is always visible instead |
| ADR-6 | Demo safeguards enforced by CI (banner, noindex, no contact links) | A public, realistic-looking site for a fictional business must not mislead real people |

## Visual design (1.1.0, "claim ticket")
- **Reference:** the colour family and information structure (categorised price list, surcharge list, turnaround tiers, reasons to choose) follow the dry-cleaning site the client gave as a reference. Its name, logo, imagery, copy, contact details and exact prices are **not** reused: all copy is original and prices are FreshFold's own.
- **Palette:** ink `#0e3440` (text), sky `#62cadf` (hero field), deep cyan `#0098b6` / `#006f87` (accents and cyan text), ticket orange `#ff8c11`, green `#00af53` (markers only), rinse `#eaf8fb` (alternate sections). Darker text shades (`#006f87`, `#b35a00`, `#00803c`) keep every text pair at WCAG AA.
- **Type:** Fira Sans Condensed for headings (echoes counter tickets and garment tags) and Fira Sans for body text, both with full Russian and Kazakh Cyrillic.
- **Signature element:** an orange claim ticket in the hero, with a punch hole and a perforated stub, showing the three turnaround tiers. It swings in once on load (skipped with reduced motion). The rest of the page is deliberately quiet: services as a list with care-label symbols, and a tabbed price board.
- **Responsive:** breakpoints at 1060, 900, 760 and 560 px. Touch targets are 44 px or larger.
