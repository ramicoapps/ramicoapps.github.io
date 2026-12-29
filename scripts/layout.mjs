// Two layouts, one per screen class: desktop "C" (.v-c, >= 861px) and phone "D" (.v-d, <= 860px).
// Checks, with the system Chrome, on every key page in both languages:
//   layout.one-tree-per-width      exactly one tree is rendered, and it is the right one for the width
//   layout.hidden-tree-no-images   images that belong only to the hidden tree are never requested
//   layout.single-visible-main     exactly one visible <main>, and the visible skip link points at it
// Usage: node scripts/layout.mjs [junit.xml]
import { chromium } from 'playwright-core';
import { serve } from './serve.mjs';
import { writeFileSync } from 'node:fs';

const BREAK = 860;
const pages = ['/', '/en/', '/apps/mishmeret/', '/en/apps/mishmeret/', '/games/cipher-worlds/', '/games/toilet-king/', '/en/games/tide-chest/', '/support/', '/press/', '/404.html'];
const widths = [[320, 640], [390, 844], [820, 1180], [860, 900], [861, 900], [1024, 768], [1440, 900]];
const server = await serve(4176);
const browser = await chromium.launch({ channel: 'chrome' });
const cases = { 'layout.one-tree-per-width': [], 'layout.hidden-tree-no-images': [], 'layout.single-visible-main': [] };

for (const [w, h] of widths) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, reducedMotion: 'reduce' });
  for (const p of pages) {
    const page = await ctx.newPage();
    const requested = new Set();
    page.on('request', (r) => { if (r.resourceType() === 'image') requested.add(new URL(r.url()).pathname); });
    await page.goto('http://localhost:4176' + p, { waitUntil: 'networkidle' });
    const want = w <= BREAK ? 'v-d' : 'v-c';
    const r = await page.evaluate(() => {
      const shown = (el) => !!el && getComputedStyle(el).display !== 'none' && el.getClientRects().length > 0;
      const trees = ['v-c', 'v-d'].filter((c) => shown(document.querySelector('.' + c)));
      const mains = [...document.querySelectorAll('main')].filter(shown);
      const skip = [...document.querySelectorAll('a.skip')].find((a) => getComputedStyle(a).display !== 'none' && a.closest('[class^="v-"]') && shown(a.closest('[class^="v-"]')));
      const target = skip && document.querySelector(skip.getAttribute('href'));
      // image URLs referenced only inside each tree
      const urls = (root) => new Set([...root.querySelectorAll('img, source')].flatMap((e) => [e.getAttribute('src'), ...(e.getAttribute('srcset') || '').split(',').map((s) => s.trim().split(' ')[0])]).filter((u) => u && !u.startsWith('data:')).map((u) => new URL(u, location.href).pathname));
      const c = document.querySelector('.v-c'), d = document.querySelector('.v-d');
      const onlyC = c && d ? [...urls(c)].filter((u) => !urls(d).has(u)) : [];
      const onlyD = c && d ? [...urls(d)].filter((u) => !urls(c).has(u)) : [];
      return { trees, mains: mains.length, skipOk: !!(skip && target && mains.includes(target)), onlyC, onlyD };
    });
    const where = `${w}px ${p}`;
    if (!(r.trees.length === 1 && r.trees[0] === want)) cases['layout.one-tree-per-width'].push(`${where}: shown [${r.trees}] want ${want}`);
    const hiddenOnly = want === 'v-c' ? r.onlyD : r.onlyC;
    const leaked = hiddenOnly.filter((u) => requested.has(u));
    if (leaked.length) cases['layout.hidden-tree-no-images'].push(`${where}: hidden tree images requested ${leaked.slice(0, 3).join(' ')}`);
    if (r.mains !== 1 || !r.skipOk) cases['layout.single-visible-main'].push(`${where}: visible mains ${r.mains}, skip link ok ${r.skipOk}`);
    await page.close();
  }
  await ctx.close();
}
await browser.close(); server.close();

let fails = 0;
const xml = Object.entries(cases).map(([name, errs]) => {
  console.log(`${errs.length ? 'FAIL' : 'PASS'} ${name}${errs.length ? ` (${errs.length})` : ''}`);
  errs.slice(0, 6).forEach((e) => console.log('   ', e));
  if (errs.length) fails++;
  const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  return `  <testcase classname="layout" name="${name.split('.')[1]}">${errs.length ? `<failure message="${esc(errs[0])}">${esc(errs.join('\n'))}</failure>` : ''}</testcase>`;
}).join('\n');
const out = process.argv[2];
if (out) writeFileSync(out, `<?xml version="1.0" encoding="UTF-8"?>\n<testsuite name="layout" tests="3" failures="${fails}">\n${xml}\n</testsuite>\n`);
process.exit(fails ? 1 : 0);
