# Project instructions — redgainz.github.io

## Stack
Static site: two pages — `index.html` (CV, thesis, projects, experience, contact) and `hobbies.html` (off-desk interests) — sharing one CSS file (`assets/css/desk.css`). Keep the header, ticker and footer identical on both pages; mark the current tab with `aria-current="page"`. New pages go in `sitemap.xml` and in `PAGES` of `tools/check.mjs`. No framework, no bundler. The only scripts are the ES modules `assets/js/hall.js`, `hall-art.js`, `hall-sprite.js`, `hall-bay.js`, `hall-space.js` (+ `assets/css/hall.css`): the walkable pixel-art hall on `hobbies.html`. Its art is original (not copied from any game; the space ending is inspired by exploration games, not a copy of one). It is progressive enhancement — the hall section stays `hidden` without JS, frames are generated from the `.interests .card` articles (hidden once the hall runs, visible without JS), keyboard controls act only while the hall has focus. No other page JavaScript.

## Design direction (keep consistent)
"Night desk": dark background (`--bg`), amber (`--amber`) for key figures and section tags, green (`--up`) for live/validated states, cyan for links. IBM Plex Sans for text, JetBrains Mono for labels, figures, refs and dates. Panels with 1 px borders and 4–6 px radius; projects shown as a blotter table. The results ticker must keep its pause control (WCAG 2.2.2). Light-background figures are shown with the `invert + hue-rotate` filter. All colours live in `:root` of `assets/css/desk.css`.

## Content rules
- English, factual, sourced from the CV and project READMEs. Never invent results; simulated or backtest results must say so.
- Desk tools built on employer data are labelled "Private" (no "demo" unless a demo really exists); never name the employer in a project row; no screenshots of internal data.
- No phone number on the page.

## Accessibility (WCAG 2.2 AA)
Semantic landmarks, skip link, visible `:focus-visible`, targets ≥ 24 px (buttons 44 px), descriptive `alt` on every figure, `lang` on non-English text, text contrast ≥ 4.5:1, `prefers-reduced-motion` respected.

## Cache busting
CSS and JS URLs carry `?v=<date><letter>` (pages and the `import` lines of `assets/js/hall*.js`). Bump it everywhere whenever a CSS or JS file changes, or returning visitors keep the old file.

## Checks
`npm run check` must pass before committing (overflow 320–1920 px, axe-core, assets, anchors).

## Git
Conventional commits (`feat:`, `fix:`, `docs:`, `chore:`). Commit locally; pushing is the owner's call.
