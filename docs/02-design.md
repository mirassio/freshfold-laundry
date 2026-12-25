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
| `site/index.html` | Home page with all sections |
| `site/privacy.html` | Privacy notice |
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
| ADR-6 | Demo safeguards enforced by CI (banner, noindex, no contact links) | A public, realistic-looking site for a fictional business must not mislead real people |

## Visual design
- Palette: teal `#0b5d6b` (primary), mint `#e6f4f1`, amber `#f2b84b` (accent). All text pairs meet 4.5:1 contrast.
- Responsive breakpoints at 820 px and 560 px. Mobile-first touch targets are 44 px or larger.
