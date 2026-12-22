/**
 * Lightweight deterministic seeded PRNG (Mulberry32) for 1v1 Shared-Seed obstacle synchronization.
 * Zero dependencies, fast on low-end Android & iOS browsers.
 */
export function normalizeSeed(seed) {
  if (typeof seed === 'number' && Number.isFinite(seed)) {
    const n = Math.floor(Math.abs(seed)) >>> 0;
    return n === 0 ? 0x9e3779b9 : n;
  }
  const str = String(seed ?? 'lagos234');
  let h = 2166136261 >>> 0;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h === 0 ? 0x9e3779b9 : h;
}

export function createSeededRng(seed) {
  let a = normalizeSeed(seed);
  return function nextRandom() {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
