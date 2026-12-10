// Renders favicon.svg to the 180x180 apple-touch-icon PNG.
import { chromium } from 'playwright-core';
import { resolve } from 'node:path';
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' });
const page = await browser.newPage({ viewport: { width: 180, height: 180 } });
await page.goto(`file://${resolve('favicon.svg')}`);
await page.evaluate(() => { const s = document.querySelector('svg'); s.setAttribute('width', '180'); s.setAttribute('height', '180'); });
await page.screenshot({ path: 'assets/img/apple-touch-icon.png' });
await browser.close();
