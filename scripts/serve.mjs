// Tiny static server for tests (serves ./dist the way GitHub Pages does: directories -> index.html).
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { join, extname } from 'node:path';
const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.avif': 'image/avif', '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.xml': 'application/xml', '.txt': 'text/plain', '.json': 'application/json', '.ico': 'image/x-icon' };
export function serve(port = 4173, root = 'dist') {
  const server = createServer(async (req, res) => {
    let p = decodeURI(new URL(req.url, 'http://x').pathname);
    let f = join(root, p);
    try { if ((await stat(f)).isDirectory()) f = join(f, 'index.html'); } catch { f = join(root, '404.html'); res.statusCode = 404; }
    try { const b = await readFile(f); res.setHeader('Content-Type', types[extname(f)] || 'application/octet-stream'); res.end(b); } catch { res.statusCode = 404; res.end('nf'); }
  });
  return new Promise((r) => server.listen(port, () => r(server)));
}
