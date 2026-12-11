# redgainz.github.io

Personal site of **Reda Mikou**: CV, master's thesis and markets / quant projects.
Live at <https://redgainz.github.io/> once this repository is published as `Redgainz/redgainz.github.io`.

Static HTML and CSS, no build step, no trackers. The only JavaScript is `assets/js/hall.js` (the walkable hall on the hobbies page); everything else works without it.

## Structure

| Path | Role |
|---|---|
| `index.html` | Main page: results ticker, hero + profile panel, thesis, project blotter, experience, contact. JSON-LD (ProfilePage, Person, Thesis) in `<head>` |
| `hobbies.html` | Separate "Hobbies" tab: the hall (2D avatar walking past the photos), then the same hobbies as cards (Onizuka, Riemann, Elden Ring, Zelda, Scrooge McDuck; boxing as a bronze Muhammad Ali statuette in the hall) |
| `assets/css/hall.css`, `assets/js/hall*.js` | The hall: a pixel-art museum drawn on a low-res canvas (135 px tall, scaled ×3/×4 with `image-rendering: pixelated`). `hall.js` = state, input, camera; `hall-art.js` = room, props, frames, 3×5 pixel font; `hall-sprite.js` = the avatar (suit and no suit); `hall-bay.js` = launch bay at the end (suit locker, hangar, ship NOMAD); `hall-space.js` = space mode (fly, scan Zeta / Ember / Shard Belt / Lantern Nebula; no finance jokes in space, dock at the station to return). Progressive enhancement: the section is `hidden` until the module runs; frames are built from the `.interests .card` articles (photo, title, `.goat` badge, `object-position` as crop focus), so the cards stay the single source of truth. When the hall runs, the cards are hidden; without JS they show as a plain list |
| `assets/css/desk.css` | Tokens (palette with contrast ratios), self-hosted `@font-face`, layout and components; breakpoints 420 / 640 / 860 / 1000 px |
| `assets/fonts/` | IBM Plex Sans and JetBrains Mono, SIL OFL 1.1 — licences alongside |
| `assets/img/` | Figures (WebP), hobbies images supplied by Reda: Onizuka fan art (GTO © Tōru Fujisawa / Kodansha), colourised Riemann portrait, Elden Ring and Ocarina of Time screenshots (© FromSoftware / Bandai Namco, © Nintendo), Scrooge McDuck panel by Don Rosa (© Disney); `og-card.png`, `apple-touch-icon.png` |
| `assets/docs/Reda_Mikou_CV.pdf` | Downloadable CV |
| `404.html`, `robots.txt`, `sitemap.xml`, `favicon.svg`, `.nojekyll` | GitHub Pages plumbing |
| `tools/` | Dev-only: `check.mjs` (QA), `og-card.html` + `og-card.mjs` (social card), `touch-icon.mjs` |

## Preview and checks

```bash
npm run serve          # http://127.0.0.1:8765
npm install            # once: playwright-core + axe-core (uses the local Google Chrome, no browser download)
npm run check          # no horizontal overflow at 320–1920 px, axe-core WCAG 2.2 AA, images, anchors, key files
```

Screenshots from the check land in `tools/out/` (git-ignored).

## Updating content

- **New project**: add a row to the blotter table (`ref`, name, description, status), or a `<article class="panel feature">` block with a figure (WebP, explicit `width`/`height`, descriptive `alt`).
- **New hobby / photo**: copy an `<article class="panel card">` in `hobbies.html` with a WebP photo (explicit `width`/`height`, descriptive `alt`; your own photos or free licences only, note third-party sources in this README). It appears as a new frame in the hall automatically.
- **New CV**: replace `assets/docs/Reda_Mikou_CV.pdf` (keep the file name, links point to it) and update the size in the hero button.
- **Social card**: edit `tools/og-card.html`, then `node tools/og-card.mjs`.
- Bump `<lastmod>` in `sitemap.xml` and `dateModified` in the JSON-LD.

## Publishing

1. Create the public repository `Redgainz/redgainz.github.io` and push `main`.
2. GitHub Pages serves it from `main` / root automatically.
3. Google Search Console: add the URL-prefix property, submit `sitemap.xml`.
