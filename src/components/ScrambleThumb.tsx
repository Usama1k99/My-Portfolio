import React, { useEffect, useMemo, useRef, useState } from 'react';
import { getSeed, keyFromString, mulberry32, permutation } from '../lib/scramble';

interface Props {
  id: string;
  label: string;
  grid?: number;
  className?: string;
}

/**
 * A generated "cipher plate" for a project, cut into tiles that sit scrambled
 * at rest and slide home when the parent tilt card is hovered or focused
 * (see .thumb-tile in index.css).
 */
export const ScrambleThumb: React.FC<Props> = ({ id, label, grid = 6, className = '' }) => {
  const seed = useMemo(() => getSeed(keyFromString(id)), [id]);
  const perm = useMemo(() => permutation(grid * grid, seed), [grid, seed]);
  const [url, setUrl] = useState<string | null>(null);
  const boxRef = useRef<HTMLDivElement | null>(null);
  const [revealed, setRevealed] = useState(false);

  // touch screens have no hover: decrypt while the thumbnail is well in view
  useEffect(() => {
    if (window.matchMedia('(hover: hover) and (pointer: fine)').matches || !boxRef.current) return;
    const io = new IntersectionObserver(([e]) => setRevealed(e.isIntersecting), { threshold: 0.75 });
    io.observe(boxRef.current);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    let cancelled = false;
    const paint = () => {
      const W = 600;
      const H = 360;
      const c = document.createElement('canvas');
      c.width = W;
      c.height = H;
      const ctx = c.getContext('2d');
      if (!ctx) return;
      const rand = mulberry32(seed);

      ctx.fillStyle = '#2B2733';
      ctx.fillRect(0, 0, W, H);

      // faint relationship lines
      ctx.strokeStyle = 'rgba(78,158,143,0.35)';
      ctx.lineWidth = 1.5;
      const pts = Array.from({ length: 6 }, () => [rand() * W, rand() * H]);
      ctx.beginPath();
      pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
      ctx.stroke();
      ctx.fillStyle = '#4E9E8F';
      pts.forEach(([x, y]) => {
        ctx.beginPath();
        ctx.arc(x, y, 4, 0, Math.PI * 2);
        ctx.fill();
      });

      // amber block
      ctx.fillStyle = '#F0A43A';
      ctx.fillRect(W * (0.55 + rand() * 0.3), H * (0.1 + rand() * 0.2), 46, 46);

      // big wide initials
      const initials = label
        .split(/\s+/)
        .map((w) => w[0])
        .join('')
        .slice(0, 2)
        .toUpperCase();
      ctx.fillStyle = '#E9E4D8';
      ctx.font = `800 210px Archivo`;
      try {
        (ctx as CanvasRenderingContext2D & { fontStretch?: string }).fontStretch = 'expanded';
      } catch {
        /* older browsers */
      }
      ctx.textBaseline = 'alphabetic';
      ctx.fillText(initials, 28, H - 34);

      if (!cancelled) setUrl(c.toDataURL('image/png'));
    };
    if (document.fonts?.load) {
      document.fonts.load('800 210px Archivo').then(paint, paint);
    } else paint();
    return () => {
      cancelled = true;
    };
  }, [label, seed]);

  const tiles = [];
  for (let i = 0; i < grid * grid; i++) {
    const c = i % grid;
    const r = Math.floor(i / grid);
    const p = perm[i];
    const dx = ((p % grid) - c) * 100;
    const dy = (Math.floor(p / grid) - r) * 100;
    tiles.push(
      <span
        key={i}
        className="thumb-tile absolute"
        style={
          {
            left: `${(c / grid) * 100}%`,
            top: `${(r / grid) * 100}%`,
            width: `${100 / grid + 0.2}%`,
            height: `${100 / grid + 0.2}%`,
            backgroundImage: url ? `url(${url})` : undefined,
            backgroundSize: `${grid * 100}% ${grid * 100}%`,
            backgroundPosition: `${(c / (grid - 1)) * 100}% ${(r / (grid - 1)) * 100}%`,
            '--off': `translate(${dx}%, ${dy}%)`,
            transitionDelay: `${((c + r) / (grid * 2)) * 180}ms`,
          } as React.CSSProperties
        }
      />,
    );
  }

  return (
    <div
      ref={boxRef}
      aria-hidden="true"
      className={`relative aspect-[5/3] overflow-hidden rounded-[10px] bg-plum-hi ${revealed ? 'is-revealed' : ''} ${className}`}
    >
      {tiles}
    </div>
  );
};

export default ScrambleThumb;
