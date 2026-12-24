// Full-page screenshots of the main pages (he/en x mobile/tablet/desktop) with the system Chrome.
import { chromium } from 'playwright-core';
import { serve } from './serve.mjs';
import { mkdirSync } from 'node:fs';
const out = process.argv[2] || 'tests/screenshots';
mkdirSync(out, { recursive: true });
const server = await serve(4175);
const browser = await chromium.launch({ channel: 'chrome' });
const pages = { home: '/', mishmeret: '/apps/mishmeret/', cipher: '/games/cipher-worlds/', support: '/support/' };
const sizes = { mobile: [390, 844], tablet: [820, 1180], desktop: [1440, 900] };
for (const [lang, pre] of [['he', ''], ['en', '/en']]) for (const [pn, pp] of Object.entries(pages)) for (const [sn, [w, h]] of Object.entries(sizes)) {
  if (pn === 'support' && sn !== 'desktop') continue;
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, reducedMotion: 'reduce' });
  const page = await ctx.newPage();
  await page.goto('http://localhost:4175' + pre + pp, { waitUntil: 'networkidle' });
  const hh = await page.evaluate(() => document.body.scrollHeight);
  for (let y = 0; y < hh; y += 400) { await page.evaluate((y) => scrollTo(0, y), y); await page.waitForTimeout(80); }
  await page.evaluate(() => scrollTo(0, 0)); await page.waitForTimeout(500);
  await page.screenshot({ path: `${out}/${pn}-${lang}-${sn}.png`, fullPage: true });
  await ctx.close();
}
await browser.close(); server.close();
