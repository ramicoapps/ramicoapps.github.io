// Checks every internal href/src in dist resolves to a file.
import { readdirSync, statSync, readFileSync, existsSync } from 'node:fs';
import { join, dirname, normalize } from 'node:path';

const walk = (d) => readdirSync(d).flatMap((f) => { const p = join(d, f); return statSync(p).isDirectory() ? walk(p) : [p]; });
const pages = walk('dist').filter((f) => f.endsWith('.html'));
let n = 0, bad = 0;
for (const page of pages) {
  const html = readFileSync(page, 'utf8');
  for (const m of html.matchAll(/(?:href|src)="([^"#?][^"]*)"/g)) {
    const u = m[1];
    if (/^(https?:|mailto:|tel:|data:|javascript:)/.test(u)) continue;
    const clean = decodeURI(u.split('#')[0].split('?')[0]);
    const target = clean.startsWith('/') ? join('dist', clean) : normalize(join(dirname(page), clean));
    n++;
    if (!(existsSync(target) && statSync(target).isFile()) && !existsSync(join(target, 'index.html'))) { console.error('BROKEN', page, u); bad++; }
  }
}
console.log(`links checked: ${n} in ${pages.length} pages, broken: ${bad}`);
process.exit(bad ? 1 : 0);
