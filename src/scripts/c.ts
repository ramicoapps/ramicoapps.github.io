// Desktop layout "C": header state, scroll reveals, parallax, chapter dots, screenshot reel.
// Everything is scoped to .v-c (the site layout on every screen).

const tree = document.querySelector<HTMLElement>('.v-c');
const reduce = matchMedia('(prefers-reduced-motion: reduce)');

if (tree) {
  // Header: solid after the first screen; dark text while it sits over a light scene.
  const hdr = tree.querySelector<HTMLElement>('[data-c-hdr]');
  const light = Array.from(tree.querySelectorAll<HTMLElement>('.s-light'));
  const paintHeader = () => {
    if (!hdr) return;
    hdr.toggleAttribute('data-solid', scrollY > innerHeight * 0.6);
    hdr.toggleAttribute('data-on-light', light.some((s) => { const r = s.getBoundingClientRect(); return r.top <= 40 && r.bottom > 40; }));
  };
  addEventListener('scroll', paintHeader, { passive: true });
  paintHeader();

  // Menu (narrow screens): toggle, Escape closes and returns focus, a link closes it.
  const menuBtn = tree.querySelector<HTMLButtonElement>('[data-c-menu]');
  const nav = tree.querySelector<HTMLElement>('#c-nav');
  if (menuBtn && nav) {
    const setOpen = (open: boolean) => {
      menuBtn.setAttribute('aria-expanded', String(open));
      nav.toggleAttribute('data-open', open);
      hdr?.toggleAttribute('data-menu', open);
      document.documentElement.style.overflow = open ? 'hidden' : '';
      if (open) nav.querySelector<HTMLElement>('a')?.focus();
    };
    menuBtn.addEventListener('click', () => setOpen(menuBtn.getAttribute('aria-expanded') !== 'true'));
    nav.addEventListener('click', (e) => { if ((e.target as HTMLElement).closest('a')) setOpen(false); });
    addEventListener('keydown', (e) => { if (e.key === 'Escape' && nav.hasAttribute('data-open')) { setOpen(false); menuBtn.focus(); } });
    matchMedia('(min-width: 861px)').addEventListener('change', (m) => { if (m.matches) setOpen(false); });
  }

  // Reveal: anything at or above the viewport bottom is shown, so a jump (anchor, End key,
  // scrollbar drag) never leaves a skipped section invisible.
  const items = Array.from(tree.querySelectorAll<HTMLElement>('[data-r]'));
  if (reduce.matches) items.forEach((el) => el.classList.add('is-in'));
  else {
    let queued = false;
    const sweep = () => {
      queued = false;
      for (const el of items) if (!el.classList.contains('is-in') && el.getBoundingClientRect().top < innerHeight * 0.92) el.classList.add('is-in');
    };
    addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(sweep); } }, { passive: true });
    addEventListener('resize', sweep);
    sweep();
  }

  // Parallax on full-bleed art: transform only, rAF-throttled, off for reduced motion.
  const par = Array.from(tree.querySelectorAll<HTMLElement>('.s-full > .bg, .s-game > .tall'));
  if (!reduce.matches && par.length) {
    let ticking = false;
    const run = () => {
      ticking = false;
      for (const el of par) {
        const r = el.parentElement!.getBoundingClientRect();
        if (r.bottom < 0 || r.top > innerHeight) continue;
        el.style.transform = `translate3d(0, ${(r.top * 0.1).toFixed(1)}px, 0)`;
      }
    };
    addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(run); } }, { passive: true });
    run();
  }

  // Chapter dots on the home page, built from the scenes.
  const scenes = Array.from(tree.querySelectorAll<HTMLElement>('[data-chapter]'));
  if (scenes.length > 2) {
    const nav = document.createElement('div');
    nav.className = 'dots';
    scenes.forEach((s, i) => {
      if (!s.id) s.id = 'c-scene-' + i;
      const a = document.createElement('a');
      a.href = '#' + s.id;
      const label = document.createElement('span');
      label.textContent = s.dataset.chapter || '';
      a.append(label);
      nav.append(a);
    });
    (tree.querySelector('main') || tree).append(nav);
    const links = Array.from(nav.children);
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting) links.forEach((l, i) => (scenes[i] === e.target ? l.setAttribute('aria-current', 'true') : l.removeAttribute('aria-current')));
    }), { threshold: 0.5 });
    scenes.forEach((s) => io.observe(s));
  }

  // Screenshot reel: arrow buttons and arrow keys (RTL aware), one item per step.
  const track = tree.querySelector<HTMLElement>('[data-c-gal-track]');
  if (track) {
    const rtl = () => getComputedStyle(track).direction === 'rtl';
    const step = () => (track.firstElementChild?.getBoundingClientRect().width || 300) + 28;
    const move = (dir: 1 | -1) => track.scrollBy({ left: dir * (rtl() ? -1 : 1) * step(), behavior: reduce.matches ? 'auto' : 'smooth' });
    tree.querySelectorAll<HTMLElement>('[data-c-gal]').forEach((b) => b.addEventListener('click', () => move(b.dataset.cGal === 'next' ? 1 : -1)));
    track.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') { e.preventDefault(); move(rtl() ? 1 : -1); }
      if (e.key === 'ArrowRight') { e.preventDefault(); move(rtl() ? -1 : 1); }
    });
  }
}
