// Games that are in development: shown with a "coming soon" status, never with store buttons.
// Descriptions are taken from each project's own design documents. Do not add claims (dates, prices,
// ratings, store links) until they exist. When a game ships, move it to products.ts.
import type { ImageMetadata } from 'astro';
import type { L10n, Lang } from './products';

const img = import.meta.glob<{ default: ImageMetadata }>('../assets/up/**/*.webp', { eager: true });
const I = (p: string): ImageMetadata => {
  const hit = img[`../assets/up/${p}.webp`];
  if (!hit) throw new Error(`missing upcoming asset ${p}`);
  return hit.default;
};

export interface Upcoming {
  slug: string;
  name: L10n;
  tagline: L10n;
  intro: [L10n, L10n];
  features: L10n[];
  note: L10n;
  platforms: ('iOS' | 'Android')[];
  cover: ImageMetadata;
  shots: { img: ImageMetadata; alt: L10n }[];
  accent: string;
  legal?: { href: Partial<Record<Lang, string>>; label: L10n }[];
  metaDescription: L10n;
  model?: { dir: string; frames: number; title: L10n; text: L10n; label: L10n; hint: L10n };
}

export const upcoming: Upcoming[] = [
  {
    slug: 'toilet-king',
    name: { he: 'Toilet King', en: 'Toilet King' },
    tagline: { he: 'משחק הגנה קומי בתלת-ממד', en: 'A 3D comedy tower-defense game' },
    intro: [
      { he: 'המלך פלופ השלישי יושב על כס הזהב שלו, ובדרך אליו צועדים גלים של מפלצות שירותים מגוחכות. מציבים מגדלי הגנה בנושא חדר אמבטיה ועוצרים אותן.', en: 'King Plop III sits on his golden throne while waves of ridiculous bathroom monsters march toward him. Place bathroom-themed towers and stop them.' },
      { he: 'שני מדדים מאיימים בו-זמנית: בריאות המלך ושפיכת השירותים. כל מפלצת מסכנת מדד אחר, ולכן צריך לעקוב אחרי שניהם.', en: 'Two meters threaten you at once: King Health and Toilet Overflow. Each monster endangers a different one, so you have to watch both.' },
    ],
    features: [
      { he: 'מגדלים להצבה, שדרוג ומכירה, עם בחירת סדר עדיפויות ליעד', en: 'Towers to place, upgrade and sell, with target priorities' },
      { he: 'חמישה עולמות ומאה שלבים בתכנון המשחק', en: 'Five worlds and a hundred levels in the game design' },
      { he: 'כוכבים ומטבעות על כל שלב, ושדרוגים קבועים במפת העולם', en: 'Stars and coins from every level, and permanent upgrades on the world map' },
      { he: 'לאנדרואיד ולאייפון', en: 'For Android and iPhone' },
    ],
    note: {
      he: 'המשחק בפיתוח ועדיין לא זמין בחנויות. הוא מיועד לשחקנים בני 13 ומעלה.',
      en: 'The game is in development and is not yet in the stores. It is made for players aged 13 and over.',
    },
    platforms: ['Android', 'iOS'],
    cover: I('tk/key-art'),
    shots: [
      { img: I('tk/hud'), alt: { he: 'שלב במשחק: מגדלים לאורך השביל ומדדי הבריאות והגלים', en: 'A level in play: towers along the path with the health and wave meters' } },
      { img: I('tk/defend'), alt: { he: 'ספירה לאחור לפני הגל הראשון: "הגן על המלך!"', en: 'The countdown before the first wave: "Defend your king!"' } },
      { img: I('tk/map'), alt: { he: 'מפת העולם הראשון עם כוכבים לכל שלב', en: 'The world map of the first world with stars for each level' } },
      { img: I('tk/arsenal'), alt: { he: 'הארסנל: אוסף המגדלים לבחירה', en: 'The Arsenal: the collection of towers to choose from' } },
      { img: I('tk/bestiary'), alt: { he: 'הבסטיאריום: המפלצות שכבר פגשתם', en: 'The Bestiary: the monsters you have met' } },
    ],
    accent: '#a78bfa',
    model: {
      dir: '/3d/king', frames: 36,
      title: { he: 'המלך פלופ השלישי', en: 'King Plop III' },
      text: { he: 'המלך בתלת-ממד, כפי שבנינו אותו ב-Blender. אפשר לגרור כדי לסובב אותו.', en: 'The King in 3D, as we built him in Blender. Drag to turn him around.' },
      label: { he: 'המלך פלופ השלישי בתלת-ממד. גררו או השתמשו בחיצים כדי לסובב.', en: 'King Plop III in 3D. Drag or use the arrow keys to rotate.' },
      hint: { he: 'גררו כדי לסובב', en: 'Drag to rotate' },
    },
    legal: [{ href: { en: '/toilet-king/en/privacy/' }, label: { he: 'מדיניות פרטיות (באנגלית)', en: 'Privacy policy' } }],
    metaDescription: {
      he: 'Toilet King: משחק הגנה קומי בתלת-ממד לאנדרואיד ולאייפון, בפיתוח. המלך פלופ השלישי נגד גלי מפלצות שירותים.',
      en: 'Toilet King: a 3D comedy tower-defense game for Android and iPhone, in development. King Plop III against waves of bathroom monsters.',
    },
  },
  {
    slug: 'tide-chest',
    name: { he: 'Tide Chest', en: 'Tide Chest' },
    tagline: { he: 'הרפתקת פאזלים תלת-ממדית', en: 'A 3D puzzle adventure' },
    intro: [
      { he: 'מגלים חדרים קטנים שנבנו בקפידה, ופותחים תיבות כלי נגינה מכניות במגע: מסובבים טבעות, מחליקים מגירות, מסובבים גלגלי שיניים ומכוונים אור.', en: 'Explore small, carefully built rooms and open intricate mechanical instrument chests by touch: turn rings, slide drawers, crank gears and align light.' },
      { he: 'כל תיבה נותנת רמזים מהעולם סביבה, והמנגנון מגיב בצליל, בתנועה ובאור. העולם הוא עולמו של קרטוגרף ים שנעלם, וההרפתקה מתחילה בלילת סערה ליד מגדלור.', en: 'Each chest gives clues from the world around it, and the mechanism answers with sound, motion and light. The setting is the world of a vanished sea cartographer, and the story begins on a stormy night beside a lighthouse.' },
    ],
    features: [
      { he: 'משחק פרימיום לשחקן יחיד, שלא דורש חיבור לאינטרנט', en: 'A premium single-player game that works offline' },
      { he: 'פאזלים מכניים שנפתרים במגע', en: 'Mechanical puzzles solved by touch' },
      { he: 'לאנדרואיד ולאייפון', en: 'For Android and iPhone' },
    ],
    note: {
      he: 'המשחק בפיתוח ועדיין לא זמין בחנויות. Tide Chest הוא שם עבודה, והשם הסופי עשוי להשתנות. התמונות הן מתוך גרסת הפיתוח.',
      en: 'The game is in development and is not yet in the stores. Tide Chest is a working title and the final name may change. The images are from the development build.',
    },
    platforms: ['Android', 'iOS'],
    cover: I('tc/lighthouse'),
    shots: [
      { img: I('tc/floor'), alt: { he: 'חדר במגדלור עם מנגנון עגול ברצפה', en: 'A lighthouse room with a circular mechanism in the floor' } },
      { img: I('tc/overview'), alt: { he: 'מבט מלמעלה על החדר והמנגנון המרכזי', en: 'A view from above of the room and its central mechanism' } },
      { img: I('tc/chest-dials'), alt: { he: 'תיבה מכנית עם חוגות וטבעות', en: 'A mechanical chest with dials and rings' } },
    ],
    accent: '#f0b45c',
    metaDescription: {
      he: 'Tide Chest: הרפתקת פאזלים תלת-ממדית לאנדרואיד ולאייפון, בפיתוח. פותחים תיבות מכניות במגע בעולם של קרטוגרף ים שנעלם.',
      en: 'Tide Chest: a 3D puzzle adventure for Android and iPhone, in development. Open mechanical chests by touch in the world of a vanished sea cartographer.',
    },
  },
];
