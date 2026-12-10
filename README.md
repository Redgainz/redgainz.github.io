# redgainz.github.io

Personal site of **Reda Mikou**: CV, master's thesis and markets / quant projects.
Live at <https://redgainz.github.io/> once this repository is published as `Redgainz/redgainz.github.io`.

Static HTML and CSS, no build step, no JavaScript on the page, no trackers.

## Structure

| Path | Role |
|---|---|
| `index.html` | The whole site: hero + term sheet, thesis, projects, experience, skills, contact. JSON-LD (ProfilePage, Person, Thesis) in `<head>` |
| `assets/css/tokens.css` | Design tokens: palette (contrast ratios noted), type scale, spacing, self-hosted `@font-face` |
| `assets/css/site.css` | Layout and components, mobile-first breakpoints at 420 / 520 / 760 / 860 / 900 px |
| `assets/fonts/` | Newsreader (variable) and IBM Plex Mono, SIL OFL 1.1 — licences alongside |
| `assets/img/` | Figures (WebP), `og-card.png` (1200×630 social card), `apple-touch-icon.png` |
| `assets/docs/Reda_Mikou_CV.pdf` | Downloadable CV |
| `404.html`, `robots.txt`, `sitemap.xml`, `favicon.svg`, `.nojekyll` | GitHub Pages plumbing |
| `tools/` | Dev-only: `check.mjs` (QA), `og-card.html` (social card source), `touch-icon.mjs` |

## Preview and checks

```bash
npm run serve          # http://127.0.0.1:8765
npm install            # once: playwright-core + axe-core (uses the local Google Chrome, no browser download)
npm run check          # no horizontal overflow at 320–1920 px, axe-core WCAG 2.2 AA, images, anchors, key files
```

Screenshots from the check land in `tools/out/` (git-ignored).

## Updating content

- **New project**: add a row to the "Further work" table, or a `<article class="feature">` block with a figure (WebP, explicit `width`/`height`, descriptive `alt`).
- **New CV**: replace `assets/docs/Reda_Mikou_CV.pdf` (keep the file name, links point to it) and update the size in the hero button.
- **Social card**: edit `tools/og-card.html`, then
  `"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --window-size=1200,630 --screenshot="$PWD/assets/img/og-card.png" "file://$PWD/tools/og-card.html"`.
- Bump `<lastmod>` in `sitemap.xml` and `dateModified` in the JSON-LD.

## Publishing

1. Create the public repository `Redgainz/redgainz.github.io` and push `main`.
2. GitHub Pages serves it from `main` / root automatically.
3. Google Search Console: add the URL-prefix property, submit `sitemap.xml`.
