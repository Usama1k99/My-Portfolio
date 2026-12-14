import React, { useEffect, useRef } from 'react';

/**
 * Custom cursor, desktop (fine pointer) only:
 *  - default (also over text): amber dot + a ring that follows closely
 *  - link:  ring opens up and fills, dot hides (links, buttons, cards)
 *  - lens:  over the portrait the ring widens into a dashed decryption lens
 * The dot is positioned straight from the pointer event, so it never lags.
 * Native text selection and keyboard use are unaffected.
 */
type Mode = 'default' | 'link' | 'lens';

const INTERACTIVE = 'a, button, [role="button"], label, select, summary, [tabindex]:not([tabindex="-1"])';

export const Cursor: React.FC = () => {
  const dotRef = useRef<HTMLDivElement | null>(null);
  const ringRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)');
    if (!fine.matches) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const root = document.documentElement;
    root.classList.add('has-custom-cursor');

    const dot = dotRef.current!;
    const ring = ringRef.current!;
    const pos = { x: -100, y: -100 };
    const ringPos = { x: -100, y: -100 };
    let mode: Mode = 'default';
    let visible = false;
    let lastTarget: Element | null = null;

    const setMode = (m: Mode) => {
      if (m === mode) return;
      mode = m;
      root.dataset.cursor = m;
    };
    root.dataset.cursor = 'default';

    const classify = (el: Element | null): Mode => {
      if (!el) return 'default';
      if (el.closest('[data-cursor-lens]')) return 'lens';
      if (el.closest(INTERACTIVE)) return 'link';
      return 'default';
    };

    const placeDot = () => {
      dot.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0) translate(-50%, -50%)`;
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      pos.x = e.clientX;
      pos.y = e.clientY;
      placeDot(); // immediate, no frame of delay
      if (!visible) {
        visible = true;
        ringPos.x = pos.x;
        ringPos.y = pos.y;
        root.dataset.cursorVisible = '1';
      }
      if (e.target !== lastTarget) {
        lastTarget = e.target as Element;
        setMode(classify(lastTarget));
      }
    };
    const onLeave = () => {
      visible = false;
      delete root.dataset.cursorVisible;
    };
    const onDown = () => {
      root.dataset.cursorPressed = '1';
    };
    const onUp = () => {
      delete root.dataset.cursorPressed;
    };
    // re-evaluate what's under a stationary cursor while scrolling
    const onScroll = () => {
      if (!visible) return;
      lastTarget = document.elementFromPoint(pos.x, pos.y);
      setMode(classify(lastTarget));
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onDown);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('scroll', onScroll, { passive: true });
    document.addEventListener('mouseleave', onLeave);

    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      // frame-rate independent follow: ~90% of the way in 60ms
      const dt = Math.min(64, now - last);
      last = now;
      const k = reduced ? 1 : 1 - Math.pow(0.0215, dt / 60);
      ringPos.x += (pos.x - ringPos.x) * k;
      ringPos.y += (pos.y - ringPos.y) * k;
      ring.style.transform = `translate3d(${ringPos.x}px, ${ringPos.y}px, 0) translate(-50%, -50%)`;
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      root.classList.remove('has-custom-cursor');
      delete root.dataset.cursor;
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('scroll', onScroll);
      document.removeEventListener('mouseleave', onLeave);
    };
  }, []);

  return (
    <div aria-hidden="true" className="cursor-layer">
      <div ref={ringRef} className="cursor-ring" />
      <div ref={dotRef} className="cursor-dot" />
    </div>
  );
};

export default Cursor;
