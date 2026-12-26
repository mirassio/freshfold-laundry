# Changelog

All notable changes are recorded here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and versions follow [Semantic Versioning](https://semver.org/).

## [1.7.0] - 2026-12-27
### Removed
- The yellow demo banner at the top of every page. Every page still says the business is fictional: in the footer, and in a note on the 404 page. CI checks this

### Changed
- Small gap between the language buttons (4 px)

## [1.6.1] - 2026-12-25
### Changed
- Language switcher order is now Қаз, Рус, Eng (Kazakh first). Russian is still the default at the site root

## [1.6.0] - 2026-12-25
### Fixed
- Keyboard focus rings were hard to see (orange or sky at 1.2–2.3:1). They are now ink, or orange on the dark footer
- The page scrolled sideways on 320 px screens (header, privacy heading, booking form select)
- Invalid form fields no longer shift the layout when highlighted
- Kazakh price tab label no longer wraps at 1280 px
- Skip link hidden above the page instead of 999 px to the left

### Changed
- All colours go through tokens
- Headings balance their lines
- Benefit list uses check marks instead of dots
- Buttons and tabs have a pressed state
- One column gap across multi-column sections

Audit tooling: [Hallmark](https://github.com/nutlope/hallmark) (MIT) sloplint and [unslop](https://github.com/heydamir/unslop) by Damir Sokolovsky (CC BY 4.0) signs checklist.

## [1.5.0] - 2026-12-25
### Security
- GitHub Actions pinned to full commit SHAs, and checkout no longer keeps the CI token on disk. A test enforces both
- CodeQL code scanning (JavaScript and workflow files) and OpenSSF Scorecard added
- Dependency audit gate in CI, with documented, time-limited exceptions (`security/audit-allowlist.json`, accepted risks in `SECURITY.md`)
- Repository settings: Dependabot alerts and automatic security fixes enabled. Private vulnerability reporting enabled, so the channel described in SECURITY.md now works

## [1.4.0] - 2026-12-25
### Added
- Booking form: required fields are marked with *, with a note at the top. Each invalid field shows its own message (linked for screen readers), which disappears as soon as the field is fixed. The summary near the button no longer repeats the consent message

### Fixed
- The phone format was never checked: browsers compile `pattern` with the regex `v` flag, where the old pattern was invalid and therefore ignored
- The earliest pickup date was computed in UTC, so in Kazakhstan it allowed yesterday until 05:00
- Touch targets raised to 44 px: menu button (was 29 px tall), language links (42×36), FAQ questions (27 px). Consent checkbox enlarged to 24 px

## [1.3.0] - 2026-12-25
### Added
- CI quality gates: Stylelint for CSS, Lighthouse CI (score thresholds, 300 KB page budget, no third-party requests; reports kept as a build artifact, not uploaded anywhere) and a lychee link check with anchor checking, run against the site served at its production path
- `CLAUDE.md` with the project rules for AI-assisted work

### Fixed
- Page content jumped while fonts loaded (layout shift up to 0.35 on Linux, also visible on slow connections). The fallback fonts (Segoe UI, Roboto, DejaVu Sans) are now size-adjusted to Fira's width on the site's own text, so nothing re-wraps when Fira arrives. Body fonts are preloaded as well
- Asset hashes no longer depend on line endings (CRLF on Windows vs LF in CI)

### Changed
- CSS normalised by Stylelint (colour notation, shorthand); the visually-hidden helper uses `clip-path` instead of the deprecated `clip`

## [1.2.1] - 2026-12-25
### Fixed
- Kazakh text looked uneven. Three causes: (1) fonts were split by character set, so kerning was lost around ә ү ө and similar letters; (2) the heading fallback "Arial Narrow" lacks ә ү ң, so those letters appeared in wider Arial while fonts loaded; (3) right after a deploy, browsers could keep the old cached stylesheet. Now one font file per weight covers Latin and all Cyrillic, fallbacks are system fonts with Kazakh support, the heading font is preloaded, and CSS/JS URLs carry a content hash

### Changed
- Language switcher redesigned as a segmented control with a globe icon. The current language is shown in dark ink

## [1.2.0] - 2026-12-25
### Added
- Russian (default, at the site root) and Kazakh (`/kk/`) versions. English moves to `/en/`
- Language switcher on every page, always visible on mobile, with `hreflang` alternates
- Pages generated from shared templates and per-language dictionaries (`scripts/build.mjs`, zero dependencies). CI checks that committed pages match the sources
- Tests I18N-1 to I18N-3 (language setup, identical structure across languages, no leftover English)
- Accessibility scan now covers all six pages

### Changed
- Fonts switched from Barlow to Fira Sans and Fira Sans Condensed for Russian and Kazakh Cyrillic support, split by character set
- Prices are formatted per language (`1 150 ₸` in Russian and Kazakh, `1,150 ₸` in English)
- 404 page in all three languages

## [1.1.0] - 2026-12-25
### Changed
- New "claim ticket" visual design: sky-cyan hero with an orange turnaround ticket, Barlow and Barlow Condensed (self-hosted), and care-label icons for services
- Colour family and information structure follow the client's reference dry-cleaning site. All copy and prices are FreshFold's own
- Price list expanded to six categories (about 50 items) with a list of surcharges and discounts
- Order form gains a turnaround choice (standard, express, urgent)
- Smooth scrolling removed

### Added
- Accessible price tabs (keyboard support, full list without JavaScript)
- FR-8 requirement and test

## [1.0.0] - 2026-12-25
### Added
- Home page with services, a price list in tenge, how it works, a pickup form (demo preview), an FAQ, contact details and hours
- Privacy notice (Kazakhstan personal data law) and a 404 page
- Content-Security-Policy and an accessible responsive layout (WCAG 2.1 AA)
- CI (html-validate, requirement tests, pa11y-ci) and automated GitHub Pages deployment
- SDLC documentation: requirements, design, test plan, deployment and operations, backlog
- Demo safeguards (NFR-DEMO-1/2): student-project banner, `noindex` and `robots.txt` disallow, fictional contact details, and an order form that only previews the message. All enforced by tests
