// Fails if any legal/verification file differs from the pre-redesign baseline,
// or if a store link of a published product changed.
import { createHash } from 'node:crypto';
import { readFileSync, existsSync } from 'node:fs';

const manifest = JSON.parse(readFileSync('scripts/legal-checksums.json', 'utf8'));
let bad = 0;
for (const [file, sha] of Object.entries(manifest.files)) {
  const p = `dist/${file}`;
  if (!existsSync(p)) { console.error('MISSING', file); bad++; continue; }
  const got = createHash('sha256').update(readFileSync(p)).digest('hex');
  if (got !== sha) { console.error('CHANGED', file); bad++; }
}
console.log(`legal files checked: ${Object.keys(manifest.files).length}, problems: ${bad}`);

const expected = {
  'dist/apps/mishmeret/index.html': ['https://play.google.com/store/apps/details?id=com.ramicoapps.mishmeret', 'id6844045056?l=he'],
  'dist/en/apps/mishmeret/index.html': ['https://play.google.com/store/apps/details?id=com.ramicoapps.mishmeret', 'id6844045056?l=en'],
  'dist/games/cipher-worlds/index.html': ['https://play.google.com/store/apps/details?id=com.ramicoapps.cipherworldsmorse', 'https://apps.apple.com/il/app/cipher-worlds-morse/id6845725963?l=he'],
  'dist/en/games/cipher-worlds/index.html': ['https://play.google.com/store/apps/details?id=com.ramicoapps.cipherworldsmorse', 'https://apps.apple.com/app/cipher-worlds-morse/id6845725963'],
};
for (const [page, urls] of Object.entries(expected)) {
  const html = readFileSync(page, 'utf8');
  for (const u of urls) if (!html.includes(u)) { console.error('STORE LINK MISSING', page, u); bad++; }
}
console.log(`store links checked, total problems: ${bad}`);
process.exit(bad ? 1 : 0);
