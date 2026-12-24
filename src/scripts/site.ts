// Header solid-on-scroll, mobile menu, scroll reveal, galleries. No dependencies.
const root = document.documentElement;

const header = document.querySelector<HTMLElement>('.hdr');
if (header) {
  const set = () => (window.scrollY > 8 ? header.setAttribute('data-solid', '') : header.removeAttribute('data-solid'));
  set();
  addEventListener('scroll', set, { passive: true });
}

const btn = document.querySelector<HTMLButtonElement>('.menu-btn');
const nav = document.getElementById('site-nav');
if (btn && nav) {
  const close = () => { nav.removeAttribute('data-open'); btn.setAttribute('aria-expanded', 'false'); };
  btn.addEventListener('click', () => {
    const open = nav.hasAttribute('data-open');
    if (open) close(); else { nav.setAttribute('data-open', ''); btn.setAttribute('aria-expanded', 'true'); }
  });
  nav.addEventListener('click', (e) => { if ((e.target as HTMLElement).closest('a')) close(); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && nav.hasAttribute('data-open')) { close(); btn.focus(); } });
}

// Scroll reveal: anything at or above the viewport bottom is shown, so a jump (anchor, End key,
// scrollbar drag) can never leave a skipped section invisible.
const items = Array.from(document.querySelectorAll<HTMLElement>('[data-reveal]'));
if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
  items.forEach((el) => el.classList.add('in'));
} else if (items.length) {
  let queued = false;
  const sweep = () => {
    queued = false;
    for (const el of items) if (!el.classList.contains('in') && el.getBoundingClientRect().top < innerHeight * 0.92) el.classList.add('in');
  };
  addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(sweep); } }, { passive: true });
  addEventListener('resize', sweep);
  sweep();
}

document.querySelectorAll<HTMLElement>('[data-gallery]').forEach((g) => {
  const track = g.querySelector<HTMLElement>('.track')!;
  const slides = Array.from(track.children) as HTMLElement[];
  const n = slides.length;
  const count = g.querySelector<HTMLElement>('.count');
  const cap = g.querySelector<HTMLElement>('.caption');
  const back = Array.from(g.querySelectorAll<HTMLElement>('.scene:not(.front) img'));
  const front = Array.from(g.querySelectorAll<HTMLElement>('.scene.front img'));
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const current = () => Math.min(n - 1, Math.max(0, Math.round(Math.abs(track.scrollLeft) / track.clientWidth)));
  const paint = () => {
    const i = current();
    if (count) count.textContent = `${i + 1} / ${n}`;
    if (cap) cap.textContent = slides[i].dataset.caption || '';
    back.forEach((el, k) => (k === i ? el.setAttribute('data-on', '') : el.removeAttribute('data-on')));
    front.forEach((el, k) => (k === i ? el.setAttribute('data-on', '') : el.removeAttribute('data-on')));
  };
  const go = (k: number) => track.scrollTo({ left: slides[(k + n) % n].offsetLeft, behavior: still ? 'auto' : 'smooth' });
  g.querySelector('.prev')?.addEventListener('click', () => go(current() - 1));
  g.querySelector('.next')?.addEventListener('click', () => go(current() + 1));
  track.addEventListener('scroll', paint, { passive: true });
  track.tabIndex = 0;
  track.addEventListener('keydown', (e) => {
    const rtl = getComputedStyle(track).direction === 'rtl';
    if (e.key === 'ArrowRight') { e.preventDefault(); go(current() + (rtl ? -1 : 1)); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); go(current() + (rtl ? 1 : -1)); }
  });
  paint();
  // load the remaining screens once the browser is idle, so swiping never shows an empty phone
  const warm = () => g.querySelectorAll<HTMLImageElement>('img[loading=lazy]').forEach((im) => (im.loading = 'eager'));
  ('requestIdleCallback' in window ? (window as any).requestIdleCallback : (f: () => void) => setTimeout(f, 2500))(warm);
});
void root;

// Subtle depth, only for a fine pointer and only when motion is allowed:
// hero phones drift against the pointer, featured phones tilt. Transform-only, rAF-throttled.
if (matchMedia('(hover: hover) and (pointer: fine)').matches && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const hero = document.querySelector<HTMLElement>('.hero-art');
  if (hero) {
    const layers = Array.from(hero.querySelectorAll<HTMLElement>('.phone'));
    let raf = 0, nx = 0, ny = 0;
    const apply = () => {
      raf = 0;
      layers.forEach((el, i) => {
        const d = (i + 1) * 10;
        el.style.translate = `${(-nx * d).toFixed(1)}px ${(-ny * d).toFixed(1)}px`;
      });
    };
    addEventListener('pointermove', (e) => {
      nx = (e.clientX / innerWidth - 0.5) * 2;
      ny = (e.clientY / innerHeight - 0.5) * 2;
      if (!raf) raf = requestAnimationFrame(apply);
    }, { passive: true });
  }
  document.querySelectorAll<HTMLElement>('.feature-app, .feature-game').forEach((card) => {
    const target = card.querySelector<HTMLElement>('.art .phone, .art .poster');
    if (!target) return;
    let raf = 0;
    card.addEventListener('pointermove', (e) => {
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      if (raf) return;
      raf = requestAnimationFrame(() => { raf = 0; target.style.transform = `perspective(900px) rotateY(${(x * -8).toFixed(2)}deg) rotateX(${(y * 6).toFixed(2)}deg)`; });
    }, { passive: true });
    card.addEventListener('pointerleave', () => { target.style.transform = ''; });
  });
}

// Turntable: frames are loaded when the viewer nears the viewport; drag, arrow keys, or a slow auto-spin (not with reduced motion).
document.querySelectorAll<HTMLElement>('[data-turntable]').forEach((el) => {
  const img = el.querySelector('img')!;
  const dir = el.dataset.dir!, n = Number(el.dataset.frames);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let cur = 0, loaded = false, timer = 0, dragging = false, startX = 0, startF = 0;
  const show = (f: number) => { cur = ((f % n) + n) % n; img.src = `${dir}/f${String(cur).padStart(2, '0')}.webp`; };
  const stop = () => { if (timer) { clearInterval(timer); timer = 0; } };
  const spin = () => { if (!reduce && !timer) timer = window.setInterval(() => show(cur + 1), 110); };
  const load = () => {
    if (loaded) return; loaded = true;
    for (let i = 0; i < n; i++) { const im = new Image(); im.src = `${dir}/f${String(i).padStart(2, '0')}.webp`; }
    spin();
  };
  new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) load(); else stop(); }), { rootMargin: '200px' }).observe(el);
  el.addEventListener('pointerdown', (e) => { dragging = true; startX = e.clientX; startF = cur; stop(); el.setPointerCapture(e.pointerId); el.classList.add('is-drag'); });
  el.addEventListener('pointermove', (e) => { if (dragging) show(startF - Math.round((e.clientX - startX) / (el.clientWidth / n * 1.6))); });
  const end = () => { dragging = false; el.classList.remove('is-drag'); };
  el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end);
  el.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') { stop(); show(cur - 1); e.preventDefault(); }
    if (e.key === 'ArrowRight') { stop(); show(cur + 1); e.preventDefault(); }
  });
});
