// 놀이 시험용 손. 사람처럼 늦고 어긋나는 정도를 조절한다.
import { createRng } from '../js/mini/common.js';

export const DT = 16;
/** decide(state, rng) → input. 끝나거나 maxMs가 지나면 멈춘다. */
export function play(state, step, decide, { maxMs = 260000, seed = 1 } = {}) {
  const rng = createRng(seed * 977 + 5);
  const log = [];
  let s = state;
  let ms = 0;
  for (; !s.result && ms < maxMs; ms += DT) {
    const out = step(s, DT, decide(s, rng) ?? {});
    s = out.state;
    log.push(...out.events);
  }
  return { s, log, ms };
}
export const seeds = (n) => Array.from({ length: n }, (_, i) => i + 1);
export const winRate = (runs) => runs.filter((r) => r.s.result === 'win').length / runs.length;
export const average = (list) => list.reduce((a, b) => a + b, 0) / list.length;
export const LEVELS = ['easy', 'normal', 'hard'];
