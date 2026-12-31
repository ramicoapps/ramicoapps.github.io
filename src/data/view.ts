// One shape for every product page and tile, shared by the desktop ("C") and phone ("D") layouts.
// Released products come from products.ts, in-development games from upcoming.ts. Nothing here adds
// content: every string is read from those files or from i18n/ui.ts.
import type { ImageMetadata } from 'astro';
import { products, pathFor, type Lang, type Product } from './products';
import { upcoming, type Upcoming } from './upcoming';
import pipWelcome from '../assets/brand/pip-welcome.webp';

export interface Shot { img: ImageMetadata; alt: string }
export interface Item {
  slug: string;
  path: string; // language-neutral, e.g. /apps/mishmeret/
  kind: 'app' | 'game';
  live: boolean;
  name: string;
  latin: boolean; // Latin product name: isolate it in RTL text
  tagline: string;
  headline?: string;
  intro: [string, string];
  features: string[];
  note: string;
  platforms: string;
  languages?: number;
  icon?: ImageMetadata; // released products have a real app icon
  iconCrop?: { img: ImageMetadata; position: string; scale: number }; // games in development: a crop of real art
  shots: Shot[];
  portrait: boolean; // phone screenshots (portrait) or game captures (landscape)
  art?: ImageMetadata; // full-bleed scene art for the desktop layout
  homeArt?: ImageMetadata; // overrides art on the home page only
  homeArtPhone?: ImageMetadata; // portrait version of homeArt for phone widths
  mascot?: ImageMetadata;
  stores?: { play: string; apple: string };
  legal: { href: string; label: string }[];
  theme: { bg: string; ink: string; accent: string; glow: string; dark: boolean };
  night?: boolean; // night scene (centered, darker) on the desktop layout
}

const isLatin = (s: string) => /^[\x00-\x7F]+$/.test(s);

const fromProduct = (p: Product, lang: Lang): Item => {
  const game = p.type === 'game';
  const art = game ? (p.slides[1]?.bg ?? p.slides[0].bg) : undefined;
  return {
    slug: p.slug,
    path: pathFor(p),
    kind: p.type,
    live: true,
    name: p.name[lang],
    latin: isLatin(p.name[lang]),
    tagline: p.tagline[lang],
    headline: p.headline[lang],
    intro: [p.intro[0][lang], p.intro[1][lang]],
    features: p.features.map((f) => f[lang]),
    note: p.note[lang],
    platforms: p.platforms.join(' · '),
    languages: p.languagesCount,
    icon: p.icon,
    shots: p.slides.map((s) => ({ img: s.screen?.[lang] ?? s.img, alt: s.alt[lang] })),
    portrait: true,
    art,
    mascot: game ? pipWelcome : undefined,
    stores: { play: p.stores.play, apple: p.stores.apple[lang] },
    legal: p.legal.map((d) => ({ href: `${p.legalBase}/${lang}/${d.key}/`, label: d.label[lang] })),
    theme: p.theme.mode === 'light'
      ? { bg: '#EEF3FC', ink: '#0B1226', accent: '#1D4ED8', glow: '#10B981', dark: false }
      : { bg: '#1b1160', ink: '#ffffff', accent: '#FFD9A0', glow: '#a8348f', dark: true },
  };
};

// Crops for the in-development icons: the part of the real art that reads at 60px.
const crops: Record<string, { position: string; scale: number; from: 'cover' | 'shot' }> = {
  'toilet-king': { position: '22% 28%', scale: 1.5, from: 'cover' },
  'tide-chest': { position: '45% 40%', scale: 1.6, from: 'shot' },
};

const fromUpcoming = (g: Upcoming, lang: Lang): Item => {
  const c = crops[g.slug] ?? { position: 'center', scale: 1, from: 'cover' };
  const night = g.world.tone === 'night';
  return {
    slug: g.slug,
    path: `/games/${g.slug}/`,
    kind: 'game',
    live: false,
    name: g.name[lang],
    latin: isLatin(g.name[lang]),
    tagline: g.tagline[lang],
    intro: [g.intro[0][lang], g.intro[1][lang]],
    features: g.features.map((f) => f[lang]),
    note: g.note[lang],
    platforms: g.platforms.join(' · '),
    iconCrop: { img: c.from === 'shot' ? g.shots[g.shots.length - 1].img : g.cover, position: c.position, scale: c.scale },
    shots: g.shots.map((s) => ({ img: s.img, alt: s.alt[lang] })),
    portrait: false,
    art: g.world.bg ?? g.cover,
    homeArt: g.homeArt,
    homeArtPhone: g.homeArtPhone,
    night,
    legal: (g.legal ?? []).flatMap((d) => { const href = d.href[lang] ?? d.href.en; return href ? [{ href, label: d.label[lang] }] : []; }),
    theme: night
      ? { bg: '#0b0e12', ink: '#ffffff', accent: g.accent, glow: g.accent, dark: true }
      : { bg: '#1a0b2e', ink: '#ffffff', accent: g.accent, glow: '#F59E0B', dark: true },
  };
};

/** Every product in site order: released apps, released games, then games in development. */
export const items = (lang: Lang): Item[] => [
  ...products.filter((p) => p.published && p.type === 'app').map((p) => fromProduct(p, lang)),
  ...products.filter((p) => p.published && p.type === 'game').map((p) => fromProduct(p, lang)),
  ...upcoming.map((g) => fromUpcoming(g, lang)),
];
export const itemBySlug = (slug: string, lang: Lang) => items(lang).find((i) => i.slug === slug)!;
