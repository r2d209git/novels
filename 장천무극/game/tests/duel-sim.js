// 결투 시험 도우미 (시험 파일이 아님)
import { createDuel, step } from '../js/duel/engine.js';
import { FOES } from '../js/duel/foes.js';
import { createBot, createMasher, createIdler } from '../js/duel/bot.js';

export function rng(seed) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let r = Math.imul(a ^ (a >>> 15), 1 | a); r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r; return ((r ^ (r >>> 14)) >>> 0) / 4294967296; };
}
const MAKERS = { masher: createMasher, idler: createIdler };

export function play({ foe, bot = 'average', difficulty = 'normal', seed = 1, ally, limit = 200, arts }) {
  const act = MAKERS[bot] ? MAKERS[bot](rng(seed * 7 + 3)) : createBot(bot, rng(seed * 7 + 3));
  let s = createDuel({ foe, difficulty, seed, arts, ally: ally === undefined ? FOES[foe].ally : ally, bond: 4 });
  let events = [];
  const seen = {};
  while (!s.over && s.t < limit) {
    ({ state: s, events } = step(s, 1000 / 60, act(s, events)));
    for (const e of events) seen[e.type] = (seen[e.type] ?? 0) + 1;
  }
  return { state: s, result: s.over?.result ?? 'timeout', time: s.t, seen };
}

export function survey(opts, n = 100) {
  const runs = Array.from({ length: n }, (_, i) => play({ ...opts, seed: i + 1 }));
  const times = runs.map((r) => r.time).sort((a, b) => a - b);
  const wins = runs.filter((r) => r.result === 'win');
  const mean = (f) => runs.reduce((x, r) => x + f(r), 0) / n;
  return {
    win: wins.length / n, median: times[n >> 1], p10: times[Math.floor(n * 0.1)], p90: times[Math.floor(n * 0.9)],
    hp: mean((r) => r.state.me.hp), reserve: mean((r) => r.state.stats.reserve), timeouts: runs.filter((r) => r.result === 'timeout').length, runs,
  };
}
