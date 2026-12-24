// Visual regression: viewport screenshots of key pages vs committed baselines (tests/visual/baseline).
// Usage: node scripts/visual.mjs          -> compare (fails if >0.4% of pixels differ)
//        node scripts/visual.mjs --update -> rewrite baselines (do this deliberately after an intended design change)
import { chromium } from 'playwright-core';
import sharp from 'sharp';
import { serve } from './serve.mjs';
import { mkdirSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
const update = process.argv.includes('--update');
const base = 'tests/visual/baseline', diffDir = 'tests/visual/diff';
mkdirSync(base, { recursive: true }); mkdirSync(diffDir, { recursive: true });
const pages = { home: '/', 'home-en': '/en/', mishmeret: '/apps/mishmeret/', cipher: '/games/cipher-worlds/', 'toilet-king': '/en/games/toilet-king/', press: '/press/', support: '/support/' };
const sizes = { m: [390, 844], d: [1440, 900] };
const server = await serve(4182);
const browser = await chromium.launch({ channel: 'chrome' });
let bad = 0, n = 0;
for (const [sn, [w, h]] of Object.entries(sizes)) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, reducedMotion: 'reduce', deviceScaleFactor: 1 });
  for (const [name, path] of Object.entries(pages)) {
    const page = await ctx.newPage();
    await page.goto('http://localhost:4182' + path, { waitUntil: 'networkidle' });
    await page.addStyleTag({ content: '*{animation:none!important;transition:none!important}' });
    await page.waitForTimeout(250);
    const shot = await page.screenshot();
    const file = `${base}/${name}-${sn}.png`;
    if (update || !existsSync(file)) { writeFileSync(file, shot); await page.close(); continue; }
    n++;
    const A = await sharp(readFileSync(file)).raw().toBuffer({ resolveWithObject: true });
    const B = await sharp(shot).raw().toBuffer({ resolveWithObject: true });
    if (A.info.width !== B.info.width || A.info.height !== B.info.height) { bad++; console.log(`FAIL ${name}-${sn}: size changed`); await page.close(); continue; }
    let diff = 0; const ch = A.info.channels;
    for (let i = 0; i < A.data.length; i += ch) if (Math.abs(A.data[i] - B.data[i]) + Math.abs(A.data[i + 1] - B.data[i + 1]) + Math.abs(A.data[i + 2] - B.data[i + 2]) > 24) diff++;
    const ratio = diff / (A.info.width * A.info.height);
    if (ratio > 0.004) { bad++; writeFileSync(`${diffDir}/${name}-${sn}.png`, shot); console.log(`FAIL ${name}-${sn}: ${(ratio * 100).toFixed(2)}% differ`); }
    else console.log(`PASS ${name}-${sn} (${(ratio * 100).toFixed(3)}%)`);
    await page.close();
  }
  await ctx.close();
}
await browser.close(); server.close();
console.log(update ? 'baselines written' : `visual: ${n} compared, ${bad} failed`);
process.exit(bad ? 1 : 0);
