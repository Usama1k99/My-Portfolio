import React, { useEffect, useRef } from 'react';

/**
 * Custom cursor, desktop (fine pointer) only: a single amber dot that moves
 * with the pointer event itself, so it never lags.
 *  - default (also over text): solid dot
 *  - link:  the dot opens into a slightly larger hollow ring
 *  - lens:  over the portrait it becomes a small dashed ring
 * The background cipher field reacts to the pointer on its own.
 */
type Mode = 'default' | 'link' | 'lens';

const INTERACTIVE = 'a, button, [role="button"], label, select, summary, [tabindex]:not([tabindex="-1"])';

export const Cursor: React.FC = () => {
  const dotRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    const root = document.documentElement;
    root.classList.add('has-custom-cursor');
    root.dataset.cursor = 'default';

    const dot = dotRef.current!;
    const pos = { x: -100, y: -100 };
    let mode: Mode = 'default';
    let visible = false;
    let lastTarget: Element | null = null;

    const classify = (el: Element | null): Mode => {
      if (!el) return 'default';
      if (el.closest('[data-cursor-lens]')) return 'lens';
      if (el.closest(INTERACTIVE)) return 'link';
      return 'default';
    };
    const setMode = (m: Mode) => {
      if (m !== mode) root.dataset.cursor = mode = m;
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      pos.x = e.clientX;
      pos.y = e.clientY;
      dot.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0) translate(-50%, -50%)`;
      if (!visible) {
        visible = true;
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
    const onDown = () => (root.dataset.cursorPressed = '1');
    const onUp = () => delete root.dataset.cursorPressed;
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
    return () => {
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
      <div ref={dotRef} className="cursor-dot" />
    </div>
  );
};

export default Cursor;
