/**
 * Seeded scrambling, ported from Image Encryptor (utils.py).
 *
 * getSeed() is a faithful port of the Python reduce-based seed function
 * (BigInt keeps Python's arbitrary-precision behaviour). The shuffle uses
 * mulberry32 + Fisher-Yates instead of NumPy's MT19937, so permutations are
 * deterministic per seed but not byte-identical to the desktop app.
 */

const MAX_SEED = 4294967296n; // 2**32

const isEven = (n: bigint) => n % 2n === 0n;

/** Port of utils.get_seed: derives a 32-bit seed from a key of ints. */
export function getSeed(key: number[]): number {
  if (key.length === 0) return 0;
  const arr = key.map((k) => BigInt(k));
  const seedFunc = (a: bigint, b: bigint): bigint => {
    if (isEven(a) && isEven(b)) return 2n * a + b;
    if (isEven(a) && !isEven(b)) return 2n * b + a;
    if (!isEven(a) && isEven(b)) return (b + a) / a;
    const diff = b - a < 0n ? a - b : b - a;
    return a * b + diff / a;
  };
  const reduced = arr.slice(1).reduce(seedFunc, arr[0]);
  const sum = arr.reduce((s, v) => s + v, 0n);
  return Number((reduced + sum / BigInt(arr.length)) % MAX_SEED);
}

/** Port of utils.get_key for plain strings: each char -> ord % 256. */
export function keyFromString(text: string): number[] {
  return Array.from(text).map((c) => Math.abs(c.codePointAt(0) ?? 0) % 256);
}

/** Small, fast, deterministic 32-bit PRNG. */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** perm[i] = where tile i currently sits when scrambled. */
export function permutation(n: number, seed: number): number[] {
  const rand = mulberry32(seed);
  const p = Array.from({ length: n }, (_, i) => i);
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [p[i], p[j]] = [p[j], p[i]];
  }
  return p;
}

export function scramble<T>(data: T[], seed: number): T[] {
  const p = permutation(data.length, seed);
  return p.map((i) => data[i]);
}

export function unscramble<T>(scrambled: T[], seed: number): T[] {
  const p = permutation(scrambled.length, seed);
  const out = new Array<T>(scrambled.length);
  p.forEach((src, i) => {
    out[src] = scrambled[i];
  });
  return out;
}

export const toHex = (n: number) => '0x' + (n >>> 0).toString(16).toUpperCase().padStart(8, '0');

export const CIPHER_GLYPHS = '▚▞░▒◆⌬ABCDEFGHJKLMNPQRSTUVWXYZ0123456789#%&*';

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
