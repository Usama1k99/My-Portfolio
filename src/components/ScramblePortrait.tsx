import React, { useEffect, useRef, useState } from 'react';
import { REPLAY_EVENT } from '../lib/intro';
import { getSeed, keyFromString, mulberry32, permutation, prefersReducedMotion, toHex } from '../lib/scramble';

interface Props {
  src: string;
  alt: string;
  grid?: number;
  seedKey?: string;
  className?: string;
  /** returning visitors: start fully decrypted */
  skipIntro?: boolean;
}

type Status = 'encrypted' | 'decrypting' | 'decrypted';

const AMBER = '240,164,58';

/**
 * The portrait is split into grid×grid tiles that are scrambled with a seeded
 * permutation (same idea as Image Encryptor) and fly home on load.
 * The cursor acts as a decryption lens; idle edges slowly re-encrypt.
 */
export const ScramblePortrait: React.FC<Props> = ({ src, alt, grid = 24, seedKey = 'Syed Usama', className = '', skipIntro = false }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const burstRef = useRef<() => void>(() => {});
  const showGridRef = useRef(false);
  const [status, setStatus] = useState<Status>('encrypted');
  const [showGrid, setShowGrid] = useState(false);
  const seed = getSeed(keyFromString(seedKey));

  useEffect(() => {
    showGridRef.current = showGrid;
  }, [showGrid]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reduced = prefersReducedMotion();
    const n = grid * grid;
    const perm = permutation(n, seed);
    const rand = mulberry32(seed ^ 0x9e3779b9);

    // per-tile state
    const s = new Float32Array(n); // displacement amount 0..1
    const sTarget = new Float32Array(n);
    const alt = new Int32Array(n); // slot the tile is displaced toward
    const entropy = new Float32Array(n); // idle re-encryption, 0..1
    const edgeWeight = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const c = i % grid;
      const r = Math.floor(i / grid);
      const dx = (c + 0.5) / grid - 0.5;
      const dy = (r + 0.5) / grid - 0.5;
      edgeWeight[i] = Math.min(1, Math.max(0, (Math.hypot(dx, dy) - 0.28) / 0.25));
      alt[i] = perm[i];
      s[i] = reduced || skipIntro ? 0 : 1;
    }

    const neighbour = (i: number) => {
      const c = i % grid;
      const r = Math.floor(i / grid);
      const nc = Math.min(grid - 1, Math.max(0, c + Math.round(rand() * 2 - 1)));
      const nr = Math.min(grid - 1, Math.max(0, r + Math.round(rand() * 2 - 1)));
      return nr * grid + nc;
    };

    let size = 0;
    let dpr = 1;
    const resize = () => {
      dpr = Math.min(2, window.devicePixelRatio || 1);
      size = wrap.clientWidth;
      canvas.width = Math.round(size * dpr);
      canvas.height = Math.round(size * dpr);
      canvas.style.width = `${size}px`;
      canvas.style.height = `${size}px`;
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(wrap);

    const img = new Image();
    img.src = src;
    let loaded = false;
    let introStart = 0;
    const INTRO = 1300;

    // intro stagger: tiles farther from centre start later
    const introDelay = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const c = i % grid;
      const r = Math.floor(i / grid);
      introDelay[i] = Math.hypot(c - grid / 2, r - grid / 2) / (grid * 0.71) * 500 + rand() * 250;
    }

    const pointer = { x: -1e4, y: -1e4, inside: false };
    const onMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
      pointer.inside = true;
    };
    const onLeave = () => {
      pointer.inside = false;
      pointer.x = pointer.y = -1e4;
    };

    let burstAt = -1;
    burstRef.current = () => {
      if (reduced) return;
      for (let i = 0; i < n; i++) {
        alt[i] = perm[i];
        entropy[i] = 0;
      }
      burstAt = performance.now();
      setStatus('decrypting');
    };

    const onReplay = () => burstRef.current();
    window.addEventListener(REPLAY_EVENT, onReplay);
    canvas.addEventListener('pointermove', onMove);
    canvas.addEventListener('pointerleave', onLeave);

    let visible = true;
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible && !raf) raf = requestAnimationFrame(frame);
    });
    io.observe(canvas);

    let raf = 0;
    let last = performance.now();
    let reportedDone = false;

    function frame(now: number) {
      raf = 0;
      const dt = Math.min(50, now - last);
      last = now;
      if (!loaded) {
        raf = requestAnimationFrame(frame);
        return;
      }
      if (!introStart) introStart = skipIntro || reduced ? now - INTRO - 700 : now;
      const tIntro = now - introStart;
      const tile = size / grid;
      const lens = Math.max(60, size * 0.24);

      // --- update targets
      for (let i = 0; i < n; i++) {
        if (reduced) {
          sTarget[i] = 0;
        } else if (tIntro < INTRO + 600) {
          const local = Math.min(1, Math.max(0, (tIntro - introDelay[i]) / (INTRO - 500)));
          sTarget[i] = 1 - easeInOut(local);
          s[i] = sTarget[i];
          continue;
        } else if (burstAt > 0) {
          const tb = now - burstAt;
          sTarget[i] = tb < 220 ? 1 : 0;
          if (tb > 1200 && i === n - 1) {
            burstAt = -1;
            setStatus('decrypted');
          }
        } else {
          if (alt[i] === perm[i] && s[i] < 0.05) alt[i] = neighbour(i);
          // idle: edges slowly re-encrypt toward neighbours
          entropy[i] = Math.min(edgeWeight[i] * 0.28, entropy[i] + (dt / 9000) * edgeWeight[i]);
          if (pointer.inside) {
            const c = i % grid;
            const r = Math.floor(i / grid);
            const d = Math.hypot((c + 0.5) * tile - pointer.x, (r + 0.5) * tile - pointer.y);
            if (d < lens) entropy[i] = 0;
            else if (d < lens * 1.6 && rand() < 0.004) {
              alt[i] = neighbour(i);
              entropy[i] = 0.9;
            }
          }
          sTarget[i] = alt[i] === perm[i] ? 0 : entropy[i];
        }
      }

      // --- ease toward targets
      const k = burstAt > 0 ? 0.22 : 0.12;
      for (let i = 0; i < n; i++) {
        s[i] += (sTarget[i] - s[i]) * (tIntro < INTRO + 600 ? 1 : k);
      }

      if (tIntro > INTRO + 600 && burstAt < 0 && !reportedDone) {
        reportedDone = true;
        setStatus('decrypted');
      } else if (tIntro <= INTRO + 600 && !reportedDone) {
        setStatus((prev) => (prev === 'encrypted' ? 'decrypting' : prev));
      }

      draw(tile);
      if (visible && !document.hidden) raf = requestAnimationFrame(frame);
    }

    // object-cover crop to a square
    let sx0 = 0;
    let sy0 = 0;
    let sSize = 0;

    function draw(tile: number) {
      if (!ctx) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, size, size);
      ctx.fillStyle = '#17151B';
      ctx.fillRect(0, 0, size, size);
      const srcTile = sSize / grid;
      const sg = showGridRef.current;
      if (sg) {
        ctx.font = `${Math.max(6, tile * 0.32)}px "IBM Plex Mono", monospace`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
      }
      for (let i = 0; i < n; i++) {
        const c = i % grid;
        const r = Math.floor(i / grid);
        const a = alt[i];
        const ac = a % grid;
        const ar = Math.floor(a / grid);
        const t = s[i];
        // curved path: lerp plus a perpendicular bow
        const hx = c * tile;
        const hy = r * tile;
        const tx = ac * tile;
        const ty = ar * tile;
        const len = Math.hypot(tx - hx, ty - hy) || 1;
        // long flights arc; short neighbour swaps barely bow
        const bow = Math.sin(Math.PI * t) * tile * (len > tile * 1.5 ? 2.5 : 0.15);
        const x = hx + (tx - hx) * t + (-(ty - hy) / len) * bow;
        const y = hy + (ty - hy) * t + ((tx - hx) / len) * bow;
        ctx.drawImage(img, sx0 + c * srcTile, sy0 + r * srcTile, srcTile, srcTile, x, y, tile + 0.6, tile + 0.6);
        if (t > 0.04) {
          ctx.fillStyle = `rgba(${AMBER},${Math.min(0.35, t * 0.4)})`;
          ctx.fillRect(x, y, tile, tile);
        }
        if (sg) {
          ctx.fillStyle = 'rgba(23,21,27,0.55)';
          ctx.fillRect(x, y, tile, tile);
          ctx.fillStyle = `rgba(${AMBER},0.9)`;
          ctx.fillText(String(perm[i]), x + tile / 2, y + tile / 2);
        }
      }
    }

    img.onload = () => {
      sSize = Math.min(img.naturalWidth, img.naturalHeight);
      sx0 = (img.naturalWidth - sSize) / 2;
      sy0 = Math.max(0, (img.naturalHeight - sSize) * 0.2);
      loaded = true;
      if (!raf) raf = requestAnimationFrame(frame);
    };

    const onVis = () => {
      if (!document.hidden && visible && !raf) {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      }
    };
    document.addEventListener('visibilitychange', onVis);
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener(REPLAY_EVENT, onReplay);
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerleave', onLeave);
      document.removeEventListener('visibilitychange', onVis);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [src, grid, seed]);

  const statusText = status === 'decrypted' ? 'decrypted' : status === 'decrypting' ? 'decrypting…' : 'encrypted';

  return (
    <figure className={className}>
      <div ref={wrapRef} data-cursor-lens className="relative aspect-square w-full overflow-hidden bg-plum">
        <canvas
          ref={canvasRef}
          role="img"
          aria-label={alt}
          className="block touch-manipulation"
          onClick={() => burstRef.current()}
        />
      </div>
      <figcaption className="mt-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 text-meta text-ash wdth-88">
        <span>
          <span className="font-cipher text-[0.8125rem] text-bone/80">seed {toHex(seed)}</span>
          <span className={`ml-3 ${status === 'decrypted' ? 'text-verdigris' : 'text-amber'}`} aria-live="polite">
            {statusText}
          </span>
        </span>
        <span className="flex gap-4">
          <button type="button" onClick={() => burstRef.current()} className="hover:text-amber transition-colors">
            Scramble again
          </button>
          <button
            type="button"
            onClick={() => setShowGrid((v) => !v)}
            aria-pressed={showGrid}
            className={`transition-colors hover:text-amber ${showGrid ? 'text-amber' : ''}`}
          >
            {showGrid ? 'Hide algorithm' : 'Show algorithm'}
          </button>
        </span>
      </figcaption>
    </figure>
  );
};

function easeInOut(x: number) {
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

export default ScramblePortrait;
