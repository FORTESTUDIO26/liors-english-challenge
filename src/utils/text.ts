import type { Gender } from '../types';

/**
 * Gendered Hebrew text. Tokens look like {masc|fem|neutral}.
 * Example: "{בחר|בחרי|בחרו} את התשובה" → "בחרי את התשובה" for 'f'.
 * Use {name} to insert the user's name.
 */
export function g(text: string, gender: Gender, name = ''): string {
  return text
    .replace(/\{([^{}|]*)\|([^{}|]*)\|([^{}|]*)\}/g, (_m, m: string, f: string, n: string) =>
      gender === 'm' ? m : gender === 'f' ? f : n,
    )
    .replace(/\{name\}/g, name);
}

/** Fisher–Yates shuffle (returns a new array) */
export function shuffle<T>(arr: readonly T[], rnd: () => number = Math.random): T[] {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** deterministic PRNG for reproducible tests and exam versions */
export function seeded(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function pick<T>(arr: readonly T[], rnd: () => number = Math.random): T {
  return arr[Math.floor(rnd() * arr.length)];
}

/** Normalise an English answer: trim, collapse spaces, straight quotes, lowercase */
export function normalizeEn(s: string): string {
  return s
    .replace(/[\u2018\u2019\u02BC\u0060\u00B4]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

/** Levenshtein edit distance */
export function editDistance(a: string, b: string): number {
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;
  const prev = new Array(b.length + 1).fill(0).map((_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let diag = prev[0];
    prev[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const tmp = prev[j];
      prev[j] = Math.min(prev[j] + 1, prev[j - 1] + 1, diag + (a[i - 1] === b[j - 1] ? 0 : 1));
      // transposition counts as one edit
      diag = tmp;
    }
  }
  return prev[b.length];
}

/** Damerau-style: treat adjacent swap as a single edit */
export function typoDistance(a: string, b: string): number {
  const d = editDistance(a, b);
  if (d === 2 && a.length === b.length) {
    for (let i = 0; i < a.length - 1; i++) {
      if (a[i] !== b[i]) {
        if (a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2)) return 1;
        break;
      }
    }
  }
  return d;
}

/** maximum allowed typo distance for a word of given length */
export function typoAllowance(len: number): number {
  if (len <= 3) return 0;
  if (len <= 6) return 1;
  return 2;
}

export function clamp(n: number, a: number, b: number): number {
  return Math.max(a, Math.min(b, n));
}

export function pct(n: number): number {
  return Math.round(n * 100);
}
