// Site checks: overflow at standard widths, axe-core WCAG 2.2 AA, images, anchors, keyboard entry.
// Usage: npm run check   (uses the locally installed Google Chrome, no browser download)
import { chromium } from 'playwright-core';
import { readFileSync, mkdirSync } from 'node:fs';
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';

const PORT = 8765;
const BASE = `http://127.0.0.1:${PORT}`;
const WIDTHS = [320, 375, 768, 1024, 1440, 1920];
const PAGES = [{ path: '/', name: 'home' }, { path: '/hobbies.html', name: 'hobbies' }];
const CHROME = process.env.CHROME_PATH
  ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const axeSource = readFileSync(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8');

const server = spawn('python3', ['-m', 'http.server', String(PORT), '--bind', '127.0.0.1'], { stdio: 'ignore' });
await new Promise((r) => setTimeout(r, 800));
mkdirSync('tools/out', { recursive: true });

const failures = [];

// End of the hall: suit up at the locker, board the ship, fly in space, dock back.
async function checkLaunch(page, vp, tag) {
  const ds = () => vp.evaluate((el) => ({ ...el.dataset }));
  const holdUntil = async (key, pred, max) => {
    await page.keyboard.down(key);
    const t0 = Date.now();
    while (Date.now() - t0 < max && !pred(await ds())) await page.waitForTimeout(50);
    await page.keyboard.up(key);
    return pred(await ds());
  };
  if (!(await holdUntil('ArrowRight', (d) => d.near === 'locker', 15000))) { failures.push(`${tag}: never reached the suit locker`); return; }
  await page.keyboard.press('Enter');
  if ((await ds()).suit !== 'on') failures.push(`${tag}: Enter at the locker did not put the suit on`);
  if (!(await holdUntil('ArrowRight', (d) => d.near === 'ship', 6000))) { failures.push(`${tag}: never reached the ship`); return; }
  await page.keyboard.press('Enter');
  try {
    await page.waitForFunction(() => document.querySelector('.hall__viewport').dataset.mode === 'space', null, { timeout: 6000 });
  } catch { failures.push(`${tag}: boarding did not launch into space`); return; }
  await page.waitForTimeout(300);
  await vp.screenshot({ path: 'tools/out/hall-space-1440.png', animations: 'disabled' });
  if (!(await holdUntil('ArrowLeft', (d) => d.near === 'station', 4000))) { failures.push(`${tag}: station not reachable`); return; }
  await page.waitForTimeout(400);
  await page.keyboard.press('Enter');
  if ((await ds()).mode !== 'museum') failures.push(`${tag}: docking did not return to the museum`);
  console.log(`${tag}: suit on, launched, docked back`);
}

// The hall: the avatar walks with the keyboard, a frame gets announced, Enter opens the close-up.
async function checkHall(page, width) {
  const tag = `hall @${width}`;
  const vp = page.locator('.hall__viewport');
  if (!(await vp.isVisible())) { failures.push(`${tag}: not visible (hall.js did not run?)`); return; }
  const painted = await page.locator('.hall__canvas').evaluate((c) => c.width > 0 && c.getContext('2d').getImageData(0, 0, c.width, c.height).data.some((v) => v !== 0));
  if (!painted) failures.push(`${tag}: canvas is blank`);
  const x = () => vp.evaluate((el) => Number(el.dataset.x));
  await vp.scrollIntoViewIfNeeded();
  await vp.focus();
  await page.waitForTimeout(300); // let the IntersectionObserver start the loop
  const x0 = await x();
  await page.keyboard.down('ArrowRight');
  await page.waitForTimeout(2300); // door (x 30) → first frame (x 170) at 70 px/s
  await page.keyboard.up('ArrowRight');
  const x1 = await x();
  if (!(x1 > x0 + 40)) failures.push(`${tag}: avatar did not walk (${x0} → ${x1})`);
  const now = (await page.locator('.hall__now').textContent()).trim();
  if (!now.startsWith('In front of:')) failures.push(`${tag}: no frame announced ("${now}")`);
  await page.keyboard.press('Enter');
  const open = await page.locator('.hall__dialog').evaluate((d) => d.open && d.querySelector('img').naturalWidth >= 0 && d.querySelector('h2').textContent.length > 0);
  if (!open) failures.push(`${tag}: Enter did not open the close-up`);
  await page.screenshot({ path: `tools/out/hall-dialog-${width}.png`, animations: 'disabled' });
  await page.keyboard.press('Escape');
  const back = await page.evaluate(() => document.activeElement?.classList.contains('hall__viewport'));
  if (!back) failures.push(`${tag}: focus did not return to the hall after closing`);
  await vp.screenshot({ path: `tools/out/hall-${width}.png`, animations: 'disabled' });
  if (width === 1440) await checkLaunch(page, vp, tag);
  console.log(`${tag}: walked ${Math.round(x1 - x0)} art px, "${now}"`);
}
const browser = await chromium.launch({ executablePath: CHROME });
try {
  for (const { path: pagePath, name } of PAGES) for (const width of WIDTHS) {
    const page = await browser.newPage({ viewport: { width, height: 900 }, deviceScaleFactor: 1 });
    page.on('pageerror', (err) => failures.push(`${name} @${width} JS error: ${err.message}`));
    await page.goto(`${BASE}${pagePath}`, { waitUntil: 'networkidle' });
    const overflow = await page.evaluate(() => {
      const vw = document.documentElement.clientWidth;
      const wide = [...document.querySelectorAll('body *')]
        .filter((el) => el.getBoundingClientRect().right > vw + 1)
        .map((el) => `${el.tagName.toLowerCase()}.${el.className}`.slice(0, 60));
      return { scroll: document.documentElement.scrollWidth, vw, wide: wide.slice(0, 5) };
    });
    if (overflow.scroll > overflow.vw) failures.push(`${name} overflow @${width}: ${JSON.stringify(overflow)}`);
    await page.evaluate(async () => {
      for (const img of document.images) { img.loading = 'eager'; await img.decode().catch(() => {}); }
    });
    await page.screenshot({ path: `tools/out/${name}-${width}.png`, fullPage: true, animations: 'disabled' });

    if (width === 375 || width === 1440) {
      await page.addScriptTag({ content: axeSource });
      const res = await page.evaluate(() => window.axe.run(document, {
        runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa', 'best-practice'] },
      }));
      for (const v of res.violations) {
        failures.push(`${name} axe @${width} [${v.impact}] ${v.id}: ${v.help} → ${v.nodes.map((n) => n.target.join(' ')).slice(0, 3).join(' | ')}`);
      }
      console.log(`${name} axe @${width}: ${res.violations.length} violations, ${res.passes.length} passes`);
    }

    if (width === 1440) {
      const broken = await page.evaluate(async () => {
        for (const img of document.images) {
          img.scrollIntoView();
          await img.decode().catch(() => {});
        }
        return [...document.images].filter((i) => i.getAttribute('src') && i.naturalWidth === 0).map((i) => i.src);
      });
      if (broken.length) failures.push(`broken images: ${broken}`);
      const missing = await page.evaluate(() => [...document.querySelectorAll('a[href^="#"]')]
        .map((a) => a.getAttribute('href')).filter((h) => h.length > 1 && !document.querySelector(h)));
      if (missing.length) failures.push(`missing anchors: ${missing}`);
      await page.keyboard.press('Tab');
      const first = await page.evaluate(() => document.activeElement?.textContent?.trim());
      if (first !== 'Skip to content') failures.push(`first Tab stop is "${first}", expected skip link`);
      const small = await page.evaluate(() => [...document.querySelectorAll('a.btn, .nav a')]
        .filter((a) => { const r = a.getBoundingClientRect(); return r.width > 0 && (r.height < 24 || r.width < 24); })
        .map((a) => a.textContent.trim()));
      if (small.length) failures.push(`targets < 24px: ${small}`);
    }
    if (name === 'hobbies' && (width === 375 || width === 1440)) await checkHall(page, width);
    await page.close();
  }
  for (const path of ['/404.html', '/assets/docs/Reda_Mikou_CV.pdf', '/robots.txt', '/sitemap.xml', '/assets/img/og-card.png']) {
    const r = await fetch(BASE + path);
    if (!r.ok) failures.push(`GET ${path} → ${r.status}`);
  }
} finally {
  await browser.close();
  server.kill();
}

if (failures.length) {
  console.error(`\n${failures.length} problem(s):\n- ${failures.join('\n- ')}`);
  process.exit(1);
}
console.log(`OK — widths ${WIDTHS.join(', ')}: no overflow, no axe violations, assets and anchors resolve.`);
