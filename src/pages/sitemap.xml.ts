import { upcoming } from '../data/upcoming';
import { published, pathFor } from '../data/products';

const site = 'https://ramicoapps.github.io';
export function GET() {
  const pairs = ['/', '/support/', '/press/', ...published().map(pathFor), ...upcoming.map((g) => `/games/${g.slug}/`)];
  const url = (path: string) => `${site}${path}`;
  const entries = pairs.flatMap((p) => {
    const he = url(p), en = url('/en' + p);
    const alt = `<xhtml:link rel="alternate" hreflang="he" href="${he}"/><xhtml:link rel="alternate" hreflang="en" href="${en}"/><xhtml:link rel="alternate" hreflang="x-default" href="${he}"/>`;
    return [he, en].map((loc) => `<url><loc>${loc}</loc>${alt}</url>`);
  });
  // legal pages keep their existing URLs; they are listed so search engines keep finding them
  const body = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">${entries.join('')}</urlset>\n`;
  return new Response(body, { headers: { 'Content-Type': 'application/xml' } });
}
