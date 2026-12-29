// Phone layout "D": status-bar clock, swipeable home pages, folders, open/close "app" transitions.
// Everything is scoped to .v-d and does nothing while that tree is hidden (desktops).
import { HIDE_D } from './breakpoint';

const tree = document.querySelector<HTMLElement>('.v-d');
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const hidden = matchMedia(HIDE_D);

if (tree) {
  // Status-bar clock (local time, 24h for Hebrew pages).
  const clock = tree.querySelector<HTMLElement>('[data-d-clock]');
  if (clock) {
    const tick = () => { clock.textContent = new Date().toLocaleTimeString(document.documentElement.lang, { hour: '2-digit', minute: '2-digit' }); };
    tick();
    setInterval(tick, 30000);
  }

  // Home pages: scroll-snap pager, dots follow, dots and "About" jump, arrow keys switch pages.
  const pager = tree.querySelector<HTMLElement>('[data-d-pager]');
  const dots = Array.from(tree.querySelectorAll<HTMLButtonElement>('[data-d-dots] button'));
  if (pager) {
    const pages = Array.from(pager.children) as HTMLElement[];
    const go = (i: number) => pages[i]?.scrollIntoView({ behavior: reduce.matches ? 'auto' : 'smooth', block: 'nearest', inline: 'start' });
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (!e.isIntersecting) return;
      const i = pages.indexOf(e.target as HTMLElement);
      dots.forEach((d, j) => (i === j ? d.setAttribute('aria-current', 'true') : d.removeAttribute('aria-current')));
    }), { root: pager, threshold: 0.6 });
    pages.forEach((pg) => io.observe(pg));
    dots.forEach((d, i) => d.addEventListener('click', () => go(i)));
    tree.querySelectorAll<HTMLElement>('[data-d-page]').forEach((l) => l.addEventListener('click', (e) => { e.preventDefault(); go(Number(l.dataset.dPage)); }));
    pager.addEventListener('keydown', (e) => {
      const rtl = getComputedStyle(pager).direction === 'rtl';
      if (e.key === 'ArrowLeft') go(rtl ? 1 : 0);
      if (e.key === 'ArrowRight') go(rtl ? 0 : 1);
    });
    if (!hidden.matches && (location.hash === '#about' || location.hash === '#d-about')) go(1);
  }

  // Folders: native <dialog> (Escape, focus trap and return are handled by the browser).
  tree.querySelectorAll<HTMLElement>('[data-d-folder]').forEach((b) => b.addEventListener('click', () => (document.getElementById(b.dataset.dFolder!) as HTMLDialogElement).showModal()));
  tree.querySelectorAll<HTMLDialogElement>('dialog').forEach((d) => d.addEventListener('click', (e) => { if (e.target === d) d.close(); }));

  // Opening an "app": the tapped icon grows to full screen, then the page loads.
  tree.addEventListener('click', (e) => {
    const link = (e.target as HTMLElement).closest<HTMLAnchorElement>('a[data-d-open]');
    if (!link || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0 || reduce.matches) return;
    e.preventDefault();
    const from = (link.querySelector('.ic, .ni, picture') || link).getBoundingClientRect();
    const z = document.createElement('div');
    z.className = 'd-zoom';
    z.style.cssText = `left:${from.left}px;top:${from.top}px;width:${from.width}px;height:${from.height}px;background:${link.dataset.dOpen}`;
    document.body.append(z);
    sessionStorage.setItem('d-enter', '1');
    z.animate([
      { left: `${from.left}px`, top: `${from.top}px`, width: `${from.width}px`, height: `${from.height}px`, borderRadius: '16px' },
      { left: '0px', top: '0px', width: `${innerWidth}px`, height: `${innerHeight}px`, borderRadius: '0px' },
    ], { duration: 360, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'forwards' }).finished.then(() => { location.href = link.href; });
  });

  // Entering a page after an "open", and closing back to the home screen.
  if (tree.querySelector('[data-d-sheet]')) {
    if (sessionStorage.getItem('d-enter') && !reduce.matches) document.documentElement.classList.add('d-entering');
    sessionStorage.removeItem('d-enter');
    tree.querySelectorAll<HTMLAnchorElement>('[data-d-close]').forEach((b) => b.addEventListener('click', (e) => {
      if (reduce.matches || e.metaKey || e.ctrlKey) return;
      e.preventDefault();
      document.documentElement.classList.add('d-leaving');
      setTimeout(() => { location.href = b.href; }, 260);
    }));
  }
  // Back/forward cache: never come back to a page still covered by the transition.
  addEventListener('pageshow', (e) => {
    if (!e.persisted) return;
    document.querySelectorAll('.d-zoom').forEach((z) => z.remove());
    document.documentElement.classList.remove('d-leaving', 'd-entering');
  });
}
