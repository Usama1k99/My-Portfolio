import { useEffect, useRef, useState } from 'react';
import { CIPHER_GLYPHS, mulberry32, prefersReducedMotion } from '../lib/scramble';

interface Options {
  /** total time until the last character resolves (ms) */
  duration?: number;
  delay?: number;
  /** start / restart whenever this changes to true or the key changes */
  active?: boolean;
  /** change to replay */
  replayKey?: number | string;
  seed?: number;
}

export interface DecryptState {
  text: string;
  /** 0 → 1 overall progress, used to drive font width */
  progress: number;
  done: boolean;
}

/**
 * Cycles each character through cipher glyphs, resolving left to right.
 * Spaces are kept so the word shapes read while decrypting.
 */
export function useDecryptText(target: string, opts: Options = {}): DecryptState {
  const { duration = 900, delay = 0, active = true, replayKey, seed = 7 } = opts;
  const [state, setState] = useState<DecryptState>(() => ({
    text: active && !prefersReducedMotion() ? garble(target, mulberry32(seed), 0) : target,
    progress: active && !prefersReducedMotion() ? 0 : 1,
    done: !active || prefersReducedMotion(),
  }));
  const raf = useRef(0);

  useEffect(() => {
    if (!active || prefersReducedMotion()) {
      setState({ text: target, progress: 1, done: true });
      return;
    }
    const rand = mulberry32(seed);
    // per-character resolve time, left to right with jitter
    const n = target.length;
    const resolveAt = Array.from({ length: n }, (_, i) => (i / Math.max(1, n - 1)) * duration * 0.75 + rand() * duration * 0.25);
    let start = 0;
    let lastSwap = 0;
    let current = garble(target, rand, 0);

    const tick = (now: number) => {
      if (!start) start = now;
      const t = now - start - delay;
      if (t < 0) {
        raf.current = requestAnimationFrame(tick);
        return;
      }
      if (now - lastSwap > 45) {
        lastSwap = now;
        current = Array.from(target)
          .map((ch, i) => (ch === ' ' || t >= resolveAt[i] ? ch : CIPHER_GLYPHS[Math.floor(Math.random() * CIPHER_GLYPHS.length)]))
          .join('');
      }
      const progress = Math.min(1, t / duration);
      if (progress >= 1) {
        setState({ text: target, progress: 1, done: true });
        return;
      }
      setState({ text: current, progress, done: false });
      raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf.current);
  }, [target, duration, delay, active, replayKey, seed]);

  return state;
}

function garble(target: string, rand: () => number, _t: number) {
  return Array.from(target)
    .map((ch) => (ch === ' ' ? ' ' : CIPHER_GLYPHS[Math.floor(rand() * CIPHER_GLYPHS.length)]))
    .join('');
}
