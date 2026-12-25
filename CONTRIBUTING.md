# Contributing

1. **Open an issue first.** Use the Bug report or Feature request template.
2. **Branch from `main`:** `feat/<name>`, `fix/<name>` or `docs/<name>`.
3. **Commit messages** follow Conventional Commits, e.g. `feat: add Russian translation`.
4. **Before you push**, run `npm test` (HTML, CSS and requirement tests), and also `npm run test:a11y` and `npm run test:lighthouse` if you changed the UI. CI also checks every link.
5. **Open a pull request** and fill in the template. `main` is protected: CI must pass before merging.
6. **Definition of done:** requirements traced (an ID in `docs/01`), tests updated, CHANGELOG entry added, docs updated if behaviour changed.

## Coding rules
- No inline scripts, styles or event handlers (the CSP forbids them).
- No third-party scripts, fonts, trackers or embeds without updating the privacy notice and the CSP.
- Every form control needs a `<label>`. Text must meet 4.5:1 contrast.
- Don't edit generated pages in `site/`. Change `src/` and run `npm run build`.
- Every text change must be made in all three dictionaries (`ru`, `kk`, `en`). The build fails if keys differ.
