// One responsive layout ("C", the cinematic site) on every screen. Checks, with the system Chrome,
// on key pages in both languages at phone, tablet and desktop widths:
//   layout.same-layout-every-width   the C layout is shown and no other layout exists
//   layout.navigation-reachable      the main navigation is visible, or a visible menu button opens it
//   layout.single-visible-main       exactly one visible <main>, and the skip link points at it
//   layout.store-badges-equal        the visible (non-transparent) Apple and Google badges are the same height
// Usage: node scripts/layout.mjs [junit.xml]
import { chromium } from 'playwright-core';
import { serve } from './serve.mjs';
import { writeFileSync } from 'node:fs';

const pages = ['/', '/en/', '/apps/mishmeret/', '/en/apps/mishmeret/', '/games/cipher-worlds/', '/games/toilet-king/', '/en/games/tide-chest/', '/support/', '/404.html'];
const widths = [[320, 640], [390, 844], [820, 1180], [861, 900], [1440, 900]];
const server = await serve(4176);
const browser = await chromium.launch({ channel: 'chrome' });
const cases = { 'layout.same-layout-every-width': [], 'layout.navigation-reachable': [], 'layout.single-visible-main': [], 'layout.store-badges-equal': [] };

for (const [w, h] of widths) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, reducedMotion: 'reduce' });
  for (const p of pages) {
    const page = await ctx.newPage();
    await page.goto('http://localhost:4176' + p, { waitUntil: 'networkidle' });
    const where = `${w}px ${p}`;
    const shown = (sel) => page.evaluate((s) => { const el = document.querySelector(s); return !!el && getComputedStyle(el).display !== 'none' && el.getClientRects().length > 0; }, sel);
    const r = await page.evaluate(() => {
      const vis = (el) => !!el && getComputedStyle(el).display !== 'none' && el.getClientRects().length > 0;
      const mains = [...document.querySelectorAll('main')].filter(vis);
      const skip = document.querySelector('a.skip');
      const target = skip && document.querySelector(skip.getAttribute('href'));
      return { c: vis(document.querySelector('.v-c')), other: !!document.querySelector('.v-d'), mains: mains.length, skipOk: !!(target && mains.includes(target)) };
    });
    if (!r.c || r.other) cases['layout.same-layout-every-width'].push(`${where}: C shown ${r.c}, other layout present ${r.other}`);
    if (r.mains !== 1 || !r.skipOk) cases['layout.single-visible-main'].push(`${where}: visible mains ${r.mains}, skip link ok ${r.skipOk}`);
    // store badges: measure each badge's opaque area (not its transparent margin), at its rendered size
    const badges = await page.evaluate(async () => Promise.all([...document.querySelectorAll('.badges img')].map(async (img) => {
      img.loading = 'eager'; // lazy images below the fold would never load otherwise
      if (!img.complete || !img.naturalWidth) await Promise.race([img.decode().catch(() => {}), new Promise((ok) => setTimeout(ok, 3000))]);
      const r = img.getBoundingClientRect(), w = Math.round(r.width), h = Math.round(r.height);
      const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
      const g = cv.getContext('2d'); g.drawImage(img, 0, 0, w, h);
      const d = g.getImageData(0, 0, w, h).data; let top = h, bot = -1;
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3] > 16) { if (y < top) top = y; bot = y; break; }
      return { src: img.getAttribute('src'), visible: bot - top + 1 };
    })));
    if (badges.length && Math.max(...badges.map((b) => b.visible)) - Math.min(...badges.map((b) => b.visible)) > 2)
      cases['layout.store-badges-equal'].push(`${where}: visible heights ${badges.map((b) => `${b.src.split('/').pop()}=${b.visible}px`).join(', ')}`);
    // navigation: visible links, or a visible menu button that reveals them
    const navLinks = async () => page.evaluate(() => [...document.querySelectorAll('.c-nav a')].filter((a) => { const b = a.getBoundingClientRect(); return b.width > 0 && b.height > 0 && getComputedStyle(a).visibility !== 'hidden'; }).length);
    let reachable = (await navLinks()) >= 4;
    if (!reachable && (await shown('.c-menu-btn'))) { await page.click('.c-menu-btn'); await page.waitForTimeout(100); reachable = (await navLinks()) >= 4; }
    if (!reachable) cases['layout.navigation-reachable'].push(`${where}: main navigation not reachable`);
    await page.close();
  }
  await ctx.close();
}
await browser.close(); server.close();

let fails = 0;
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const xml = Object.entries(cases).map(([name, errs]) => {
  console.log(`${errs.length ? 'FAIL' : 'PASS'} ${name}${errs.length ? ` (${errs.length})` : ''}`);
  errs.slice(0, 6).forEach((e) => console.log('   ', e));
  if (errs.length) fails++;
  return `  <testcase classname="layout" name="${name.split('.')[1]}">${errs.length ? `<failure message="${esc(errs[0])}">${esc(errs.join('\n'))}</failure>` : ''}</testcase>`;
}).join('\n');
const out = process.argv[2];
if (out) writeFileSync(out, `<?xml version="1.0" encoding="UTF-8"?>\n<testsuite name="layout" tests="${Object.keys(cases).length}" failures="${fails}">\n${xml}\n</testsuite>\n`);
process.exit(fails ? 1 : 0);
