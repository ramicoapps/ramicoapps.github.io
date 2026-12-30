// Single source of truth for products. Store ids and URLs are copied verbatim from the
// pre-redesign site and guarded by scripts/check-legal.mjs. Add a product = one entry here + assets.
import type { ImageMetadata } from 'astro';
import mIcon from '../assets/m/icon.png';
import mHome from '../assets/m/m-home.jpg';
import mShifts from '../assets/m/m-shifts.jpg';
import mAdd from '../assets/m/m-add.jpg';
import mChart from '../assets/m/m-chart.jpg';
import cwIcon from '../assets/cw/icon.png';

export type Lang = 'he' | 'en';
export type L10n = Record<Lang, string>;

const cw = import.meta.glob<{ default: ImageMetadata }>('../assets/cw/**/*.webp', { eager: true });
const cwImg = (dir: string, file: string): ImageMetadata => {
  const hit = cw[`../assets/cw/${dir}/${file}.webp`];
  if (!hit) throw new Error(`missing cipher worlds asset ${dir}/${file}`);
  return hit.default;
};

export interface Slide { img: ImageMetadata; alt: L10n; bg?: ImageMetadata; front?: Record<Lang, ImageMetadata>; screen?: Record<Lang, ImageMetadata> }

export interface Product {
  slug: string;
  type: 'app' | 'game';
  published: boolean;
  name: L10n;
  tagline: L10n;
  headline: L10n;
  intro: [L10n, L10n];
  features: L10n[];
  note: L10n;
  platforms: ('iOS' | 'Android')[];
  languagesCount: number;
  icon: ImageMetadata;
  theme: { mode: 'light' | 'game'; accent: string };
  stores: { play: string; apple: Record<Lang, string> };
  legalBase: string; // /mishmeret
  legal: { key: string; label: L10n }[];
  slides: Slide[];
  metaDescription: L10n;
  schemaType: 'MobileApplication' | 'VideoGame';
  category: string;
}

const legalDocs = (licenses: L10n) => [
  { key: 'privacy', label: { he: 'מדיניות פרטיות', en: 'Privacy policy' } },
  { key: 'terms', label: { he: 'תנאי שימוש', en: 'Terms of use' } },
  { key: 'accessibility', label: { he: 'הצהרת נגישות', en: 'Accessibility statement' } },
  { key: 'licenses', label: licenses },
];

const cwSlides: { n: string; alt: L10n }[] = [
  { n: '01-learn-by-playing', alt: { he: 'לומדים מורס דרך משחק: מסך הבית עם פיפ בתלבושת פיראט וכפתור ההתחלה', en: 'Learn Morse code by playing: the home screen with Pip in a pirate outfit and the start button' } },
  { n: '02-worlds', alt: { he: '13 עולמות לגלות: מפת העולמות עם 195 שלבים', en: '13 worlds to explore: the world map with 195 levels' } },
  { n: '03-translator', alt: { he: 'מתרגם מורס: כותבים הודעה ורואים כל אות מעל סימן המורס שלה', en: 'Morse translator: type a message and see each letter above its Morse signal' } },
  { n: '04-send', alt: { he: 'משדרים מורס אמיתי: מקישים על מפתח מורס ושולחים אות', en: 'Tap out real Morse: tapping a Morse key to send a letter' } },
  { n: '05-listen', alt: { he: 'מאמנים את האוזן: שומעים צליל ובוחרים את האות', en: 'Train your ear: hear a signal and pick the letter' } },
  { n: '06-decode', alt: { he: 'מפענחים הודעות סודיות: מילים, מספרים וסימני פיסוק', en: 'Crack secret messages: words, numbers and punctuation' } },
  { n: '07-rewards', alt: { he: 'כוכבים, מטבעות ופרסים: מסך סיום השלב עם הישגים חדשים', en: 'Win stars, coins and rewards: the level complete screen with new achievements' } },
  { n: '08-dress-up', alt: { he: 'מלבישים את פיפ: המלתחה עם תלבושות וכובעים', en: 'Dress up Pip: the wardrobe with outfits and hats' } },
  { n: '09-pips-world', alt: { he: 'בונים את העולם של פיפ ופוגשים את החברים שלו', en: "Build Pip's World and meet Pip's friends" } },
];

export const products: Product[] = [
  {
    slug: 'mishmeret',
    type: 'app',
    published: true,
    name: { he: 'משמרת', en: 'Mishmeret' },
    tagline: { he: 'שעון נוכחות ומחשבון שכר', en: 'Shift tracker and pay calculator' },
    headline: { he: 'לעקוב אחרי השכר בקלות', en: 'Your hours and pay at a glance' },
    intro: [
      { he: 'לוחצים "התחל משמרת" כשמגיעים לעבודה, ומשמרת סופרת את השעות ומחשבת ברוטו ונטו משוער.', en: 'Tap "Start shift" when you get to work. Mishmeret counts your hours and works out your gross and estimated net pay.' },
      { he: 'בסוף החודש משווים לתלוש ובודקים אם קיבלתם את כל מה שמגיע לכם. שעות נוספות, שבת וחג, חופשה, מחלה ומילואים נכנסים לחישוב, גם כשעובדים בכמה מקומות.', en: 'At the end of the month, compare it with your payslip and see whether you were paid in full. Overtime, Shabbat and holidays, vacation, sick days and reserve duty all count, even if you work more than one job.' },
    ],
    features: [
      { he: 'התחלת משמרת בלחיצה אחת', en: 'Start a shift with one tap' },
      { he: 'שעות נוספות, שבת וחג', en: 'Overtime, Shabbat and holidays' },
      { he: 'ברוטו ונטו משוער מול יעד חודשי', en: 'Gross and estimated net vs. your goal' },
      { he: 'השוואה לתלוש מ־PDF או מצילום', en: 'Check your payslip from a PDF or photo' },
      { he: 'חופשה, מחלה, חג ומילואים', en: 'Vacation, sick days and reserve duty' },
      { he: 'דוח חודשי ב־PDF וב־Excel', en: 'Monthly report in PDF and Excel' },
    ],
    note: {
      he: 'משמרת מחשבת לפי כללי השכר בישראל וזמינה בישראל. החישוב הוא אומדן בלבד. הוא אינו תלוש שכר ואינו ייעוץ משפטי, מיסויי או פיננסי. הנתונים שלכם נשמרים בטלפון.',
      en: 'Mishmeret calculates pay under Israeli rules and is available in Israel. The calculation is an estimate only. It is not a payslip, and it is not legal, tax or financial advice. Your data stays on your phone.',
    },
    platforms: ['iOS', 'Android'],
    languagesCount: 7,
    icon: mIcon,
    theme: { mode: 'light', accent: '#368BFF' },
    stores: {
      play: 'https://play.google.com/store/apps/details?id=com.ramicoapps.mishmeret',
      apple: {
        he: 'https://apps.apple.com/il/app/%D7%9E%D7%A9%D7%9E%D7%A8%D7%AA-%D7%9C%D7%A2%D7%A7%D7%95%D7%91-%D7%90%D7%97%D7%A8%D7%99-%D7%94%D7%A9%D7%9B%D7%A8-%D7%91%D7%A7%D7%9C%D7%95%D7%AA/id6844045056?l=he',
        en: 'https://apps.apple.com/il/app/%D7%9E%D7%A9%D7%9E%D7%A8%D7%AA-%D7%9C%D7%A2%D7%A7%D7%95%D7%91-%D7%90%D7%97%D7%A8%D7%99-%D7%94%D7%A9%D7%9B%D7%A8-%D7%91%D7%A7%D7%9C%D7%95%D7%AA/id6844045056?l=en',
      },
    },
    legalBase: '/mishmeret',
    legal: legalDocs({ he: 'רישיונות', en: 'Open-source licenses' }),
    slides: [
      { img: mHome, alt: { he: 'מסך הבית: ההתקדמות מול היעד החודשי וכפתור "התחל משמרת"', en: 'Home screen, in Hebrew: progress toward the monthly goal and the "Start shift" button' } },
      { img: mShifts, alt: { he: 'כל משמרת בחודש, עם השעות והסכום שלה', en: 'Every shift of the month, with its hours and pay' } },
      { img: mAdd, alt: { he: 'משמרת, חופשה, מחלה או חג, מאותו חלון', en: 'A shift, vacation, sick day or holiday, from one window' } },
      { img: mChart, alt: { he: 'גרף השעות של כל חודש בשנה', en: 'Your hours for every month of the year' } },
    ],
    metaDescription: {
      he: 'משמרת: שעון נוכחות ומחשבון שכר לעובדים בישראל. מתחילים משמרת בלחיצה, רואים ברוטו ונטו משוער ומשווים לתלוש. לאייפון ולאנדרואיד.',
      en: 'Mishmeret: a shift tracker and pay calculator for employees in Israel. One-tap shifts, gross and estimated net pay, and a payslip check. iPhone and Android.',
    },
    schemaType: 'MobileApplication',
    category: 'FinanceApplication',
  },
  {
    slug: 'cipher-worlds',
    type: 'game',
    published: true,
    name: { he: 'Cipher Worlds: Morse', en: 'Cipher Worlds: Morse' },
    tagline: { he: 'משחק ללימוד קוד מורס', en: 'A game for learning Morse code' },
    headline: { he: 'ללמוד קוד מורס במשחק', en: 'Learn Morse code by playing' },
    intro: [
      { he: 'פיפ יוצא למסע ב-13 עולמות, ובכל שלב לומדים עוד אותיות בקוד מורס: מקשיבים לאותות, מפענחים הודעות ומשדרים בעצמכם.', en: 'Pip sets out on a journey through 13 worlds, and every level teaches more Morse code letters: listen to signals, decode messages and send your own.' },
      { he: 'בדרך אוספים כוכבים ופריטים, בונים את העולם של פיפ ופוגשים חברים חדשים. אפשר ללמוד מורס עברי או מורס בינלאומי.', en: "Along the way you collect stars and items, build Pip's world and meet new friends. You can learn Hebrew Morse or International Morse." },
    ],
    features: [
      { he: '13 עולמות עם סיפור', en: '13 worlds with a story' },
      { he: 'מורס עברי ומורס בינלאומי', en: 'Hebrew Morse and International Morse' },
      { he: '7 שפות: עברית, אנגלית, ספרדית, צרפתית, גרמנית, פורטוגזית ויפנית', en: '7 languages: English, Hebrew, Spanish, French, German, Portuguese and Japanese' },
      { he: 'לטלפונים ולטאבלטים: אייפון, אייפד ואנדרואיד', en: 'For phones and tablets: iPhone, iPad and Android' },
    ],
    note: {
      he: 'עולמות 1 עד 10 פתוחים בחינם, ועולמות 11 עד 13 נפתחים ברכישה חד-פעמית של Premium. המשחק כולל פרסומות ורכישות בתוך המשחק. הוא מיועד לילדים ולמבוגרים, ושחקנים מתחת לגיל 13 רואים רק פרסומות שאינן מותאמות אישית.',
      en: 'Worlds 1 to 10 are free, and worlds 11 to 13 open with a one-time Premium purchase. The game contains ads and in-game purchases. It is made for children and adults, and players under 13 see only non-personalized ads.',
    },
    platforms: ['iOS', 'Android'],
    languagesCount: 7,
    icon: cwIcon,
    theme: { mode: 'game', accent: '#FF5E8A' },
    stores: {
      play: 'https://play.google.com/store/apps/details?id=com.ramicoapps.cipherworldsmorse',
      apple: {
        he: 'https://apps.apple.com/il/app/cipher-worlds-morse/id6845725963?l=he',
        en: 'https://apps.apple.com/app/cipher-worlds-morse/id6845725963',
      },
    },
    legalBase: '/cipher-worlds',
    legal: legalDocs({ he: 'רישיונות', en: 'Licences and credits' }),
    slides: cwSlides.map(({ n, alt }) => ({
      img: cwImg('he', `${n}-screen`),
      alt,
      bg: cwImg('bg', n),
      screen: { he: cwImg('he', `${n}-screen`), en: cwImg('en', `${n}-screen`) },
      front: { he: cwImg('he', `${n}-front`), en: cwImg('en', `${n}-front`) },
    })),
    metaDescription: {
      he: 'Cipher Worlds: Morse, משחק ללימוד קוד מורס: 13 עולמות, מורס עברי ובינלאומי, בעברית ובעוד 6 שפות. לאייפון, לאייפד ולאנדרואיד.',
      en: 'Cipher Worlds: Morse, a game for learning Morse code: 13 worlds, Hebrew and International Morse, in 7 languages. For iPhone, iPad and Android.',
    },
    schemaType: 'VideoGame',
    category: 'GameApplication',
  },
];

export const published = (type?: 'app' | 'game') => products.filter((p) => p.published && (!type || p.type === type));
export const pathFor = (p: Product) => `/${p.type === 'app' ? 'apps' : 'games'}/${p.slug}/`;
export const SUPPORT_EMAIL = 'ramicoapps@gmail.com';
