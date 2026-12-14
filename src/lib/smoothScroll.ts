import Lenis from 'lenis';

let lenis: Lenis | null = null;

export function startSmoothScroll() {
  if (lenis || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  lenis = new Lenis({ lerp: 0.12, anchors: { offset: -80 } });
  const raf = (t: number) => {
    lenis?.raf(t);
    requestAnimationFrame(raf);
  };
  requestAnimationFrame(raf);
}

export const pauseScroll = () => {
  lenis?.stop();
  document.documentElement.style.overflow = 'hidden';
};

export const resumeScroll = () => {
  lenis?.start();
  document.documentElement.style.overflow = '';
};

export function scrollToId(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  if (lenis) lenis.scrollTo(el, { offset: -80 });
  else el.scrollIntoView({ behavior: 'smooth' });
}
