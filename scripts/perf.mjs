// Lab performance check with the system Chrome (no Lighthouse install): for key pages at phone and
// desktop sizes, measures LCP, CLS, HTML size and total transferred bytes. Phone runs use 4x CPU
// slowdown and a Fast 4G-like network (1.6 Mbps down, 150 ms RTT), similar to Lighthouse mobile.
// Usage: node scripts/perf.mjs [distDir] [label]
import { chromium } from 'playwright-core';
import { serve } from './serve.mjs';
const root = process.argv[2] || 'dist', label = process.argv[3] || root;
const pages = ['/', '/apps/mishmeret/', '/games/cipher-worlds/', '/games/toilet-king/'];
const server = await serve(4193, root);
const browser = await chromium.launch({ channel: 'chrome' });
const rows = [];
for (const [name, w, h, mobile] of [['phone', 390, 844, true], ['desktop', 1440, 900, false]]) {
  for (const p of pages) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: mobile ? 3 : 1, isMobile: mobile, hasTouch: mobile });
    const page = await ctx.newPage();
    const cdp = await ctx.newCDPSession(page);
    await cdp.send('Network.enable');
    await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });
    if (mobile) {
      await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
      await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: 1.6e6 / 8, uploadThroughput: 750e3 / 8 });
    }
    let bytes = 0, html = 0, n = 0;
    cdp.on('Network.loadingFinished', (e) => { bytes += e.encodedDataLength; n++; });
    cdp.on('Network.responseReceived', (e) => { if (e.type === 'Document') html = e.requestId; });
    const sizes = new Map();
    cdp.on('Network.loadingFinished', (e) => sizes.set(e.requestId, e.encodedDataLength));
    await page.addInitScript(() => {
      window.__lcp = 0; window.__cls = 0;
      new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__lcp = e.startTime; }).observe({ type: 'largest-contentful-paint', buffered: true });
      new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__cls += e.value; }).observe({ type: 'layout-shift', buffered: true });
    });
    await page.goto('http://localhost:4193' + p, { waitUntil: 'networkidle', timeout: 120000 });
    await page.waitForTimeout(1500);
    const { lcp, cls } = await page.evaluate(() => ({ lcp: window.__lcp, cls: window.__cls }));
    rows.push({ label, screen: name, page: p, lcp_ms: Math.round(lcp), cls: +cls.toFixed(3), html_kb: +((sizes.get(html) || 0) / 1024).toFixed(1), total_kb: Math.round(bytes / 1024), requests: n });
    await ctx.close();
  }
}
await browser.close(); server.close();
console.table(rows);
