# 03 — Test plan

## Test levels
| Level | Tool | When it runs | Gate |
|---|---|---|---|
| HTML validation | html-validate (recommended ruleset) | Every PR and push to `main` | Must pass |
| Requirement checks | `node --test tests/` | Every PR and push to `main` | Must pass |
| Accessibility (WCAG 2 AA) | pa11y-ci with axe + HTML_CodeSniffer | Every PR and push to `main` | Must pass |
| Manual / exploratory | Checklist below | Before each release | Signed off in the release PR |

Run locally:
```bash
npm ci
npm test                      # html-validate + unit tests
npm run serve & npm run test:a11y   # accessibility (needs Chrome)
```

## Manual test cases
| ID | Steps | Expected |
|---|---|---|
| TC-01 | Open the site on desktop and mobile (Chrome, Safari, Firefox) | Layout is correct, nothing overflows horizontally |
| TC-02 | Click each nav link | Page scrolls to the right section. The mobile menu closes |
| TC-03 | Submit the form empty | Required fields are highlighted, the error is announced, focus moves to the first bad field |
| TC-04 | Fill in valid data, tick consent, submit | An on-page preview shows every field. No network request, nothing opens |
| TC-05 | Enter a phone number with letters | The phone field is marked invalid |
| TC-06 | Narrow the window below 820 px, use the menu button | The menu opens and closes, `aria-expanded` updates |
| TC-07 | Use the keyboard only (Tab / Shift+Tab / Enter) | All controls can be reached, the focus ring is visible, the skip link works |
| TC-08 | Visit `/does-not-exist` | The styled 404 page appears |
| TC-09 | DevTools → Application | No cookies or storage are set. Network shows only same-origin requests |
| TC-12 | On each page, use the language switcher (Рус / Қаз / Eng), on the home page and the privacy notice | The same page opens in the chosen language. The current language is highlighted. The form errors and preview appear in that language |
| TC-11 | Prices: click each tab, then use the arrow keys, Home and End. Reload with JavaScript off | The right table shows and focus follows. With JS off, all six tables show and the tabs are hidden |
| TC-10 | Open every page | The footer (or, on the 404 page, a note) says FreshFold is fictional and a student project |

## Results, release 1.6.0 (UI audit with Hallmark and unslop)
- Hallmark `sloplint --render` (run from a reviewed clone, on a copy of the site): **77 FAIL → 10**. Fixed: focus rings at 1.2–2.3:1 (43 findings, missed by axe), sideways scroll at 320 px (menu button pushed off-screen, privacy heading with an unbreakable word, select box sized by its longest option), layout shift on invalid fields, colour literals outside tokens, Kazakh tab label wrapping at 1280 px, skip link hidden 999 px off-screen
- Remaining FAILs reviewed and dismissed: dashes in Russian and Kazakh copy (correct punctuation there), a heading misread as an "eyebrow", word count of the booking form, Hallmark's own stamp comment
- unslop signs checklist: "light slop", so polish only. Decorative green dots in the benefits list became check marks, and buttons got a pressed state
- Unit tests 19/19, pa11y 6/6, no overflow at 320 px on any page

## Results, release 1.5.0 (security hardening)
- `npm run audit`: passes with 10 allowlisted advisories (all through pa11y-ci → cheerio, dev-only). Shown to fail on an unlisted advisory, an expired review date and a new dependency path
- Forcing patched versions with npm overrides was tested and rejected: cheerio failed with `adapter.isTag is not a function`
- NFR-SEC-2 test: shown to fail when an Action uses a tag instead of a SHA
- Unit tests 18/18

## Results, release 1.4.0 (UI/UX review)
- Audit at 375 px: tap targets measured. Menu button 45×29, language links 42×36 and FAQ questions 27 px tall were raised to 44 px. No text under 14 px, inputs 17 px (no iOS zoom on focus), visible focus on every element, no horizontal scroll
- Form: submitting "12" as the phone number is now rejected. The old pattern was invalid under the regex `v` flag that browsers use, so it was silently ignored. Field errors appear and clear as the user types. Covered by the FR-5 test
- Unit tests 17/17, pa11y 6/6, Stylelint clean

## Results, release 1.3.0
- Stylelint: 0 problems (auto-fixed to modern colour notation; classic media queries kept for Safari before 16.4)
- Lighthouse in CI (Linux, median of 3 runs, 4 pages): performance 100, accessibility 100, best practices 100, CLS 0 (was 0.19–0.35 before the fallback fix); 0 third-party requests. Overall SEO score is lower by design (noindex), so the individual SEO audits are asserted instead
- lychee: 0 errors in CI. It was shown to fail on a missing page and on a missing anchor
- Unit tests 16/16, pa11y 6/6

## Results, release 1.2.1
- Unit tests: 16/16 passed (new NFR-I18N-3: no split fonts, cache-busted assets)
- pa11y-ci: 6/6 URLs, 0 errors
- Chrome DevTools protocol: every text element on the Kazakh home page is drawn in Fira with no fallback font. `subset_fonts.py` confirms all Kazakh letters are in every font file (the tenge sign ₸ is not in Fira and comes from the system font)
- Kazakh word widths, split vs merged fonts at 100 px: "Үтіктеу" −5.1 px, "Сәрсенбіде" −2.0 px, "өңдеу" +1.6 px (kerning restored)
- New language switcher checked at 1440 px and 390 px. No horizontal overflow

## Results, release 1.2.0
- Build: all three dictionaries have the same keys, and the generated pages match the committed ones
- html-validate: 0 errors on 7 pages
- Unit tests: 15/15 passed (including I18N-1 to I18N-3)
- pa11y-ci: 6/6 URLs (home and privacy in ru, kk, en), 0 errors
- Manual (headless Chrome): TC-12 passed (ru → kk → ru on the home page, en → kk on the privacy page). Kazakh error message and Russian order preview checked. No horizontal overflow at 1440, 1180 and 390 px in ru and kk
- Translations: Russian and Kazakh written by the developer. **The Kazakh text should be reviewed by a native speaker before any real use**

## Results, release 1.1.0
- html-validate: 0 errors
- Unit tests: 13/13 passed
- pa11y-ci: 2/2 URLs, 0 errors. The rotated hero ticket is excluded from the scan (`hideElements`), because axe cannot sample a rotated background. Its contrast (ink on orange, 5.7:1) is checked by unit test NFR-A11Y-2 instead
- Manual (headless Chrome): TC-01 at 1440 px and 390 px with no horizontal overflow, TC-03, TC-04 (preview shows, no network requests), TC-06, TC-10 and TC-11 passed

## Results, release 1.0.0
- html-validate: 0 errors
- Unit tests: 11/11 passed (including the demo safeguards)
- pa11y-ci: 2/2 URLs, 0 errors
- Manual: TC-01 (desktop Chrome, 390 px mobile viewport), TC-03, TC-06 and TC-10 checked locally with headless Chrome. Deployed-site checks (TC-08) are to be run after the first deploy
