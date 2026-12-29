// Runs axe-core (WCAG 2.2 AA + best practice) on every built page at 3 viewport sizes, using the system Chrome.
import { chromium } from 'playwright-core';
import AxeBuilder from '@axe-core/playwright';
import { serve } from './serve.mjs';
import { readFileSync } from 'node:fs';

const pages = [...readFileSync('dist/sitemap.xml', 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname);
pages.push('/404.html');
const server = await serve(4173);
const browser = await chromium.launch({ channel: 'chrome' });
let total = 0;
for (const [w, h, scheme] of [[320, 640, 'light'], [390, 844, 'light'], [390, 844, 'dark'], [820, 1180, 'light'], [844, 390, 'light'], [1440, 900, 'light'], [1440, 900, 'dark']]) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, reducedMotion: 'reduce', colorScheme: scheme });
  for (const p of [...new Set(pages)]) {
    const page = await ctx.newPage();
    await page.goto('http://localhost:4173' + p, { waitUntil: 'networkidle' });
    await page.evaluate(() => document.querySelectorAll('[data-reveal], [data-r]').forEach((e) => e.classList.add('in', 'is-in')));
    const over = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    if (over > 0) { total++; console.log(`${w}px ${p} horizontal overflow ${over}px`); }
    const r = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice']).analyze();
    for (const v of r.violations) {
      total += v.nodes.length;
      console.log(`${w}px/${scheme} ${p} [${v.impact}] ${v.id}: ${v.help}`);
      for (const n of v.nodes.slice(0, 2)) console.log('    ', n.target.join(' '), '|', (n.failureSummary || '').split('\n')[1] || '');
    }
    await page.close();
  }
  await ctx.close();
}
await browser.close(); server.close();
console.log(`axe: ${pages.length} pages x 7 viewport/scheme combos, violations (nodes): ${total}`);
process.exit(total ? 1 : 0);
