// Keyboard-only checks with the system Chrome: skip link, visible focus, screenshot reel (desktop),\n// folders (phone), and scroll reveals that always end visible.
import { chromium } from 'playwright-core';
import { serve } from './serve.mjs';
const server = await serve(4174);
const browser = await chromium.launch({ channel: 'chrome' });
let fail = 0;
const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fail++; };

let ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce' });
let page = await ctx.newPage();
await page.goto('http://localhost:4174/');
await page.keyboard.press('Tab');
ok(await page.evaluate(() => document.activeElement?.classList.contains('skip')), 'first Tab lands on the skip link');
await page.keyboard.press('Enter');
ok((await page.evaluate(() => location.hash)) === '#main', 'skip link jumps to #main');
const outline = await (async () => { await page.keyboard.press('Tab'); return page.evaluate(() => getComputedStyle(document.activeElement).outlineStyle + ' ' + getComputedStyle(document.activeElement).outlineWidth); })();
ok(/solid 3px/.test(outline), 'focused element has a visible 3px outline (' + outline + ')');

await page.goto('http://localhost:4174/games/cipher-worlds/');
await page.focus('.v-c [data-c-gal-track]');
const before = await page.evaluate(() => document.querySelector('.v-c [data-c-gal-track]').scrollLeft);
await page.keyboard.press('ArrowLeft'); // RTL: left = next
await page.waitForTimeout(400);
ok((await page.evaluate(() => document.querySelector('.v-c [data-c-gal-track]').scrollLeft)) < before - 100, 'RTL screenshot reel: ArrowLeft moves to the next screen');
await ctx.close();

ctx = await browser.newContext({ viewport: { width: 375, height: 800 }, reducedMotion: 'reduce' });
page = await ctx.newPage();
await page.goto('http://localhost:4174/en/');
await page.focus('.v-d [data-d-folder="d-f-games"]');
await page.keyboard.press('Enter');
ok(await page.evaluate(() => document.getElementById('d-f-games').open), 'phone: Games folder opens with Enter');
await page.keyboard.press('Escape');
ok(await page.evaluate(() => !document.getElementById('d-f-games').open), 'phone: Escape closes the folder');
ok(await page.evaluate(() => document.activeElement?.dataset.dFolder === 'd-f-games'), 'phone: focus returns to the dock button');
await page.keyboard.press('Tab');
ok(await page.evaluate(() => !!document.activeElement?.closest('.v-d')), 'phone: Tab stays in the visible phone layout');
await ctx.close();

// reduced motion off: reveal still ends visible
ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
page = await ctx.newPage();
await page.goto('http://localhost:4174/');
await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
await page.waitForTimeout(1200);
ok(await page.evaluate(() => [...document.querySelectorAll('.v-c [data-r]')].every((e) => getComputedStyle(e).opacity === '1' || e.getBoundingClientRect().top > innerHeight)), 'scroll reveals end fully visible');
await browser.close(); server.close();
process.exit(fail ? 1 : 0);
