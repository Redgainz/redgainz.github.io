# Project instructions — redgainz.github.io

## Stack
Static site: one `index.html` + two CSS files. No framework, no bundler, no page JavaScript. Keep it that way unless a feature truly needs JS.

## Design direction (keep consistent)
"Research note / term sheet": paper background, ink text, one structural blue (`--accent`), one vermilion (`--signal`) reserved for key figures and section numbers. Newsreader for text and headings, IBM Plex Mono for labels, figures, dates. Rules (borders) instead of cards; no gradients, no rounded cards. All colours come from `assets/css/tokens.css`.

## Content rules
- English, factual, sourced from the CV and project READMEs. Never invent results; simulated or backtest results must say so.
- Desk tools built on employer data stay "Private · demo on request"; no screenshots of internal data.
- No phone number on the page.

## Accessibility (WCAG 2.2 AA)
Semantic landmarks, skip link, visible `:focus-visible`, targets ≥ 24 px (buttons 44 px), descriptive `alt` on every figure, `lang` on non-English text, text contrast ≥ 4.5:1, `prefers-reduced-motion` respected.

## Checks
`npm run check` must pass before committing (overflow 320–1920 px, axe-core, assets, anchors).

## Git
Conventional commits (`feat:`, `fix:`, `docs:`, `chore:`). Commit locally; pushing is the owner's call.
