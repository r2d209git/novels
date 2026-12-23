// 도주: 세 갈래 길을 바꾸며 달린다. 모든 장애물은 '닿는 시각(at)'으로 다룬다.
import { approach, clamp, createRng, lerp, pickDifficulty, pickLevel, toScore } from './common.js';

export const LANES = 3;
const LANE_MS = 130;
const HIT_GRACE = 900;
const LAMPS_PER_BREATH = 3;
const FIRST_ROW = 2200;
const TUNING = {
  easy: { breath: 6, gap: [1700, 1300], pair: 0.1, daggers: 0.25, length: 36000 },
  normal: { breath: 4, gap: [1350, 920], pair: 0.4, daggers: 0.35, length: 42000 },
  hard: { breath: 3, gap: [1100, 720], pair: 0.65, daggers: 0.42, length: 46000 },
};
const GUST_EVERY = 5;
const GUST_ROOM = 900;

function buildRow(rng, tune, safe, at, progress) {
  const others = [0, 1, 2].filter((l) => l !== safe);
  const isPair = rng() < tune.pair * (0.4 + progress);
  const blocked = isPair ? others : [rng.pick(others)];
  return blocked.map((lane) => ({ kind: rng() < tune.daggers ? 'dagger' : 'rock', lane, at, look: rng.int(3) }));
}

/** 어느 난이도에서도 한 칸씩만 옮기면 지나갈 수 있는 길을 만든다. path는 그 정답(시험용). */
export function buildCourse({ level = 1, difficulty = 'normal', seed = 1 }) {
  const rng = createRng(seed);
  const tune = TUNING[pickDifficulty(difficulty)];
  const items = [];
  const path = [];
  let safe = 1;
  let at = FIRST_ROW;
  for (let row = 1; at < tune.length - 1500; row += 1) {
    const progress = at / tune.length;
    const gap = lerp(tune.gap[0], tune.gap[1], progress);
    if (level === 2 && row % GUST_EVERY === 0) {
      const dir = safe === 0 ? 1 : safe === 2 ? -1 : rng.pick([-1, 1]);
      items.push({ kind: 'gust', dir, lane: safe, at });
      safe += dir;
      path.push({ at, lane: safe });
      at += Math.max(gap, GUST_ROOM);
      continue;
    }
    safe = clamp(safe + rng.pick([-1, 0, 1]), 0, LANES - 1);
    items.push(...buildRow(rng, tune, safe, at, progress));
    path.push({ at, lane: safe });
    if (row % 2 === 0) items.push({ kind: 'lamp', lane: safe, at: at + gap * 0.42 });
    at += gap;
  }
  return { items: items.map((it, id) => ({ ...it, id })), path, length: tune.length };
}

export function createEscape({ level = 1, difficulty = 'normal', seed = 1 } = {}) {
  const safeLevel = pickLevel(level, 2);
  const tune = TUNING[pickDifficulty(difficulty)];
  const course = buildCourse({ level: safeLevel, difficulty, seed });
  return {
    level: safeLevel, course, length: course.length, t: 0, lane: 1, y: 1,
    breath: tune.breath, maxBreath: tune.breath, lamps: 0, hits: 0, hurt: 0,
    next: 0, order: [...course.items].sort((a, b) => a.at - b.at), result: null,
  };
}

function meet(s, item) {
  if (item.kind === 'gust') {
    const lane = clamp(s.lane + item.dir, 0, LANES - 1);
    return [{ ...s, lane }, { type: 'gust', dir: item.dir, id: item.id }];
  }
  if (Math.abs(s.y - item.lane) >= 0.55) return [s, { type: 'pass', kind: item.kind, id: item.id }];
  if (item.kind === 'lamp') {
    const lamps = s.lamps + 1;
    const heal = lamps % LAMPS_PER_BREATH === 0 && s.breath < s.maxBreath ? 1 : 0;
    return [{ ...s, lamps, breath: s.breath + heal }, { type: 'lamp', id: item.id, healed: heal > 0 }];
  }
  if (s.hurt > 0) return [s, { type: 'pass', kind: item.kind, id: item.id }];
  return [{ ...s, breath: s.breath - 1, hits: s.hits + 1, hurt: HIT_GRACE }, { type: 'hit', kind: item.kind, id: item.id }];
}

/** input: {move:-1|0|1} 위·아래 한 칸 */
export function stepEscape(state, dt, input = {}) {
  if (state.result) return { state, events: [] };
  const lane = clamp(state.lane + Math.sign(input.move || 0), 0, LANES - 1);
  let s = { ...state, t: state.t + dt, lane, hurt: Math.max(0, state.hurt - dt), y: approach(state.y, lane, dt / LANE_MS) };
  const events = lane !== state.lane ? [{ type: 'move' }] : [];
  while (s.next < s.order.length && s.order[s.next].at <= s.t) {
    const [after, event] = meet(s, s.order[s.next]);
    s = { ...after, next: s.next + 1 };
    events.push(event);
  }
  if (s.breath <= 0) s = { ...s, result: 'lose' };
  else if (s.t >= s.length) s = { ...s, result: 'win' };
  return { state: s, events };
}

export function scoreEscape(s) {
  const lamps = s.order.filter((i) => i.kind === 'lamp').length || 1;
  if (s.result !== 'win') return toScore((s.t / s.length) * 40);
  return toScore(45 + 35 * (s.breath / s.maxBreath) + 20 * (s.lamps / lamps));
}
