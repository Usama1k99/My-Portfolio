import React, { useEffect, useRef } from 'react';
import { CIPHER_GLYPHS } from '../lib/scramble';
import { REPLAY_EVENT } from '../lib/intro';

/**
 * Background "ciphertext field": a faint grid of cipher glyphs that hides real
 * plaintext (the seed function this site's scrambler is ported from, and a
 * GlideRecord query). The pointer decrypts a pool around it, clicks on empty
 * space send a decrypting ripple outward, glyphs slowly re-key over time, and
 * the field drifts with scroll.
 */

const PLAINTEXT = [
  'def get_seed(array: list):',
  '    max_seed = 4294967296  # 2**32',
  '    def seed_func(a, b):',
  '        if is_even(a) and is_even(b):',
  '            return (2*a) + b',
  '        elif is_even(a) and is_odd(b):',
  '            return (2*b) + a',
  '        elif is_odd(a) and is_even(b):',
  '            return (b+a) // a',
  '        return (a*b) + (abs(b-a) // a)',
  '    return (reduce(seed_func, array) + (sum(array) // len(array))) % max_seed',
  '',
  'var gr = new GlideRecord("cmdb_ci_service");',
  'gr.addQuery("operational_status", 1);',
  'gr.addEncodedQuery("service_classification=Business Service");',
  'gr.query();',
  'while (gr.next()) {',
  '    var rel = new GlideRecord("cmdb_rel_ci");',
  '    rel.addQuery("parent", gr.sys_id);',
  '    rel.query();',
  '    gs.info(gr.name + " -> " + rel.getRowCount() + " dependencies");',
  '}',
  '',
  'def scramble(data, seed):',
  '    scrambled = data.copy()',
  '    np.random.seed(seed)',
  '    np.random.shuffle(scrambled)',
  '    return scrambled',
  '',
  '// IRE: identify before you insert',
  'var payload = { items: [{ className: "cmdb_ci_linux_server",',
  '    values: { name: "app-node-01", serial_number: "SN-4F2A" } }] };',
  'sn_cmdb.IdentificationEngine.createOrUpdateCI("Discovery", JSON.stringify(payload));',
  '',
];

const CELL_W = 14;
const CELL_H = 22;
const LENS = 170;
const PARALLAX = 0.35;
const AMBER = '240,164,58';
const ASH = '140,135,148';

// cheap integer hash -> [0,1)
function hash(a: number, b: number, c = 0) {
  let h = (a * 374761393 + b * 668265263 + c * 2147483647) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}

const smooth = (x: number) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));

export const CipherField: React.FC = () => {
  const ref = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let w = 0;
    let h = 0;
    let dpr = 1;
    const resize = () => {
      dpr = Math.min(2, window.devicePixelRatio || 1);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      dirty = true;
    };

    const target = { x: -9999, y: -9999 };
    const lens = { x: -9999, y: -9999, strength: 0 };
    let pointerActive = false;
    const ripples: { x: number; y: number; t: number; sy: number }[] = [];
    let dirty = true;
    let lastFlicker = 0;

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      target.x = e.clientX;
      target.y = e.clientY;
      if (!pointerActive) {
        lens.x = target.x;
        lens.y = target.y;
      }
      pointerActive = true;
    };
    const onLeave = () => {
      pointerActive = false;
    };
    const onDown = (e: PointerEvent) => {
      if (reduced) return;
      const el = e.target as HTMLElement | null;
      if (el?.closest('a, button, input, textarea, canvas, [role="dialog"], [data-hovered], .group\\/tilt')) return;
      ripples.push({ x: e.clientX, y: e.clientY, t: performance.now(), sy: window.scrollY });
      if (ripples.length > 4) ripples.shift();
    };
    const onReplay = () => {
      if (reduced) return;
      ripples.push({ x: w / 2, y: h / 2, t: performance.now(), sy: window.scrollY });
    };
    const onScroll = () => {
      dirty = true;
    };

    resize();
    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerleave', onLeave);
    window.addEventListener('pointerdown', onDown, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener(REPLAY_EVENT, onReplay);

    let raf = 0;
    let lastDraw = 0;

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      if (document.hidden) return;

      // ease the lens toward the pointer, fade it in/out
      lens.x += (target.x - lens.x) * 0.18;
      lens.y += (target.y - lens.y) * 0.18;
      const targetStrength = pointerActive ? 1 : 0;
      const prevStrength = lens.strength;
      lens.strength += (targetStrength - lens.strength) * 0.08;
      const lensMoving = Math.abs(target.x - lens.x) > 0.5 || Math.abs(target.y - lens.y) > 0.5 || Math.abs(lens.strength - prevStrength) > 0.002;

      while (ripples.length && now - ripples[0].t > 2200) ripples.shift();
      const flickerDue = !reduced && now - lastFlicker > 260;
      if (flickerDue) lastFlicker = now;

      if (!(dirty || lensMoving || ripples.length || flickerDue)) return;
      if (now - lastDraw < 30) return; // ~30fps is plenty for a background
      lastDraw = now;
      dirty = false;
      draw(now);
    };

    function draw(now: number) {
      if (!ctx) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      ctx.font = '500 12.5px "IBM Plex Mono", ui-monospace, monospace';
      ctx.textBaseline = 'middle';
      ctx.textAlign = 'center';

      const offset = window.scrollY * PARALLAX;
      const firstRow = Math.floor(offset / CELL_H);
      const shift = offset - firstRow * CELL_H;
      const cols = Math.ceil(w / CELL_W) + 1;
      const rows = Math.ceil(h / CELL_H) + 2;
      const epoch = Math.floor(now / 260);

      // keep the field clear behind readable text so it never fights the copy
      const PAD = 10;
      const textRects: DOMRect[] = [];
      document.querySelectorAll('main p, main h1, main h2, main h3, main li, footer p').forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.bottom > -PAD && r.top < h + PAD && r.width > 0) textRects.push(r);
      });
      const underText = (x: number, y: number) => {
        for (const r of textRects) {
          if (x > r.left - PAD && x < r.right + PAD && y > r.top - PAD && y < r.bottom + PAD) return true;
        }
        return false;
      };

      // content column (max-w 1200) is kept quieter than the gutters
      const colL = Math.max(0, (w - 1200) / 2);
      const colR = w - colL;

      for (let r = 0; r < rows; r++) {
        const wr = firstRow + r; // world row
        const y = r * CELL_H - shift + CELL_H / 2;
        const line = PLAINTEXT[((wr % PLAINTEXT.length) + PLAINTEXT.length) % PLAINTEXT.length];
        const indent = 2 + Math.floor(hash(wr, 7) * 24);

        for (let c = 0; c < cols; c++) {
          const x = c * CELL_W + CELL_W / 2;
          if (underText(x, y)) continue;

          // reveal amount from lens + ripples
          let reveal = 0;
          if (lens.strength > 0.01) {
            const d = Math.hypot(x - lens.x, y - lens.y);
            reveal = smooth(1 - d / LENS) * lens.strength;
          }
          for (const rp of ripples) {
            const age = now - rp.t;
            const radius = age * 0.75;
            const ry = rp.y - (window.scrollY - rp.sy) * PARALLAX;
            const d = Math.hypot(x - rp.x, y - ry);
            const band = smooth(1 - Math.abs(d - radius) / 110) * (1 - age / 2200);
            if (band > reveal) reveal = band;
          }

          const pi = c - indent;
          const plain = pi >= 0 && pi < line.length ? line[pi] : ' ';
          const quiet = x > colL && x < colR ? 0.55 : 1;

          if (reveal > 0.35) {
            if (plain === ' ') continue;
            const a = (0.18 + 0.5 * reveal) * (quiet < 1 ? 0.8 : 1);
            ctx.fillStyle = `rgba(${AMBER},${a.toFixed(3)})`;
            ctx.fillText(plain, x, y);
          } else {
            const seed = hash(wr, c);
            // each cell re-keys on its own slow schedule
            const k = reduced ? 0 : Math.floor(epoch * 0.08 + seed * 40);
            const g = CIPHER_GLYPHS[Math.floor(hash(wr, c, k) * CIPHER_GLYPHS.length)];
            const base = seed < 0.35 ? 0 : 0.05 + seed * 0.05; // sparse field
            const a = (base + reveal * 0.12) * quiet;
            if (a < 0.01) continue;
            ctx.fillStyle = `rgba(${ASH},${a.toFixed(3)})`;
            ctx.fillText(g, x, y);
          }
        }
      }
    }

    const start = () => {
      raf = requestAnimationFrame(frame);
    };
    if (document.fonts?.load) document.fonts.load('500 12.5px "IBM Plex Mono"').then(start, start);
    else start();

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerleave', onLeave);
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener(REPLAY_EVENT, onReplay);
    };
  }, []);

  return <canvas ref={ref} aria-hidden="true" className="pointer-events-none fixed inset-0 z-0" />;
};

export default CipherField;
