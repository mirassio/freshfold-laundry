# Changelog

All notable changes are recorded here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and versions follow [Semantic Versioning](https://semver.org/).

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
