// 놀이 공용 순수 함수. DOM 없음.
export const clamp = (v, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
export const lerp = (a, b, k) => a + (b - a) * k;
export const smooth = (k) => { const c = clamp(k); return c * c * (3 - 2 * c); };
export const approach = (v, goal, step) => (v < goal ? Math.min(goal, v + step) : Math.max(goal, v - step));
export const dist = (ax, ay, bx, by) => Math.hypot(ax - bx, ay - by);

/** 씨앗을 넣는 난수(mulberry32). 같은 씨앗이면 같은 판. */
export function createRng(seed = 1) {
  let a = seed >>> 0;
  const next = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return Object.assign(next, {
    range: (lo, hi) => lo + next() * (hi - lo),
    int: (n) => Math.floor(next() * n),
    pick: (list) => list[Math.floor(next() * list.length)],
  });
}

const DIFFICULTIES = ['easy', 'normal', 'hard'];
export const pickDifficulty = (d) => (DIFFICULTIES.includes(d) ? d : 'normal');
export const pickLevel = (n, max) => clamp(Math.round(Number(n)) || 1, 1, max);
export const toScore = (n) => Math.round(clamp(n, 0, 100));
