// Screenshots + overflow + axe for the design variants in variants/.
import { chromium } from 'playwright-core';
import { readFileSync, mkdirSync } from 'node:fs';
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
const PORT = 8766;
const FILES = ['a-swiss', 'b-desk', 'c-bento'];
const axe = readFileSync(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8');
const server = spawn('python3', ['-m', 'http.server', String(PORT), '--bind', '127.0.0.1'], { stdio: 'ignore' });
await new Promise((r) => setTimeout(r, 800));
mkdirSync('tools/out', { recursive: true });
const browser = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' });
try {
  for (const f of FILES) {
    for (const width of [1440, 390]) {
      const page = await browser.newPage({ viewport: { width, height: 900 }, reducedMotion: 'reduce' });
      await page.goto(`http://127.0.0.1:${PORT}/variants/${f}.html`, { waitUntil: 'networkidle' });
      await page.evaluate(async () => { for (const i of document.images) { i.loading = 'eager'; await i.decode().catch(() => {}); } });
      const o = await page.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.clientWidth]);
      await page.addScriptTag({ content: axe });
      const v = await page.evaluate(() => window.axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag22aa'] } }));
      console.log(`${f} @${width}: overflow=${o[0] > o[1] ? o : 'none'} axe=${v.violations.map((x) => `${x.id}(${x.nodes.length}): ${x.nodes.slice(0, 2).map((n) => n.target).join(' ')}`).join('; ') || 0}`);
      await page.screenshot({ path: `tools/out/v-${f}-${width}.png`, fullPage: true });
      await page.close();
    }
  }
} finally { await browser.close(); server.kill(); }
