// 활쏘기: 가상 들판 400×600. 화살은 놓은 뒤 거리(z)에 따라 늦게 닿고, 그동안 바람에 밀린다.
import { clamp, createRng, dist, lerp, pickDifficulty, pickLevel, toScore } from './common.js';

export const FIELD = { w: 400, h: 600, horizon: 210 };
export const DRAW_MS = 420;
const TIRE_MS = 2400;
const TUNING = {
  easy: { need: 6, lives: 6, cross: 11500, every: 3300, forgive: 2.1, wind: 0.35, threshold: 26, limit: 14000 },
  normal: { need: 8, lives: 4, cross: 8800, every: 2700, forgive: 1.5, wind: 0.75, threshold: 42, limit: 10000 },
  hard: { need: 10, lives: 3, cross: 7000, every: 2200, forgive: 1.15, wind: 1, threshold: 58, limit: 8000 },
};
export const MARKS = {
  flag: { dx: -14, dy: -138, r: 19 }, bow: { dx: 27, dy: -98, r: 17 },
  rein: { dx: 40, dy: -66, r: 16 }, torch: { dx: 24, dy: -130, r: 17 },
};
const MARK_KINDS = ['flag', 'bow', 'rein', 'torch'];
const SHOTS = 9;
const NEXT_TARGET_MS = 900;

export const depthScale = (z) => lerp(1.05, 0.5, z);
export const depthY = (z) => lerp(500, 300, z);
export const flightMs = (z) => lerp(260, 620, z);
export const windDrift = (wind, z) => wind * (flightMs(z) / 1000) ** 2 * 150;
/** 말 위의 박자. 1초에 두 번 가까이 솟는다. */
export const hoofBob = (t) => Math.sin((t / 1000) * Math.PI * 1.7) * 30;

export function createArchery({ level = 1, difficulty = 'normal', seed = 1 } = {}) {
  const lv = pickLevel(level, 2);
  const tune = TUNING[pickDifficulty(difficulty)];
  const rng = createRng(seed);
  const base = { level: lv, tune, rng, t: 0, wind: 0, windAt: 0, draw: null, arrows: [], targets: [], nextId: 1, shots: 0, hits: 0, result: null };
  if (lv === 1) return { ...base, lives: tune.lives, need: tune.need, spawnAt: 300, spawned: 0 };
  return { ...base, points: 0, round: 0, need: tune.threshold, restAt: 300, marks: [] };
}

function spawnRider(s) {
  const z = s.rng.pick([0.05, 0.4, 0.8]);
  const kind = MARK_KINDS[(s.spawned + s.rng.int(2)) % MARK_KINDS.length];
  const v = (FIELD.w + 120) / (s.tune.cross * s.rng.range(0.9, 1.12));
  return { id: s.nextId, type: 'rider', kind, z, x: -60, v, mode: 'ride', modeT: 0 };
}

function spawnSur(s) {
  const stage = Math.floor(s.round / 3);
  const z = [0.15, 0.5, 0.85][s.round % 3];
  const x0 = s.rng.range(110, 290);
  return { id: s.nextId, type: 'sur', stage, z, x0, x: stage === 2 ? 440 : x0, phase: s.rng() * 6, age: 0, mode: 'up' };
}

const markOf = (target) => {
  const k = depthScale(target.z);
  if (target.type === 'sur') return { x: target.x, y: depthY(target.z) - 40 * k, r: 40 * k };
  const m = MARKS[target.kind];
  return { x: target.x + m.dx * k, y: depthY(target.z) + m.dy * k, r: m.r * k };
};
export { markOf };

const isLive = (g) => g.mode === 'ride' || g.mode === 'up';

function moveTarget(s, g, dt) {
  const modeT = (g.modeT ?? 0) + dt;
  if (g.type === 'rider') {
    const v = g.mode === 'ride' ? g.v : -g.v * 1.9;
    return { ...g, modeT, x: g.x + v * dt };
  }
  const age = g.age + dt;
  if (g.stage === 1) return { ...g, modeT, age, x: g.x0 + Math.sin(age / 900 + g.phase) * 80 };
  if (g.stage === 2) return { ...g, modeT, age, x: g.mode === 'up' ? 440 - age * (480 / (s.tune.limit * 0.62)) : g.x };
  return { ...g, modeT, age };
}

function gradeSur(d, r, forgive) {
  const k = d / (r * lerp(1, forgive, 0.35));
  return k < 0.36 ? 10 : k < 0.7 ? 7 : k <= 1 ? 4 : 0;
}

/** 화살 하나가 어느 과녁의 거리까지 왔는지 보고 판정한다. */
function judge(s, arrow, targets) {
  for (const g of targets) {
    if (!isLive(g) || arrow.seen.includes(g.id) || arrow.age < flightMs(g.z)) continue;
    const at = { x: arrow.x + windDrift(arrow.wind, g.z), y: arrow.y };
    const m = markOf(g);
    const d = dist(at.x, at.y, m.x, m.y);
    if (g.type === 'sur') {
      const points = gradeSur(d, m.r, s.tune.forgive);
      return { hit: points > 0, seen: g.id, target: g, at, points };
    }
    if (d <= m.r * s.tune.forgive) return { hit: true, seen: g.id, target: g, at };
    const k = depthScale(g.z);
    const isBody = Math.abs(at.x - g.x) < 26 * k && Math.abs(at.y - (depthY(g.z) - 72 * k)) < 34 * k;
    return { hit: false, grazed: isBody, seen: g.id, target: g, at };
  }
  return null;
}

function stepArrows(s, dt, events) {
  let targets = s.targets;
  let { hits, points = 0, marks = [] } = s;
  const arrows = [];
  for (const a of s.arrows) {
    let arrow = { ...a, age: a.age + dt };
    let isSpent = false;
    for (let verdict = judge(s, arrow, targets); verdict; verdict = judge(s, arrow, targets)) {
      const { target, at } = verdict;
      arrow = { ...arrow, seen: [...arrow.seen, verdict.seen] };
      if (verdict.hit) {
        targets = targets.map((g) => (g.id === target.id ? { ...g, mode: 'done', modeT: 0 } : g));
        hits += 1;
        points += verdict.points ?? 0;
        if (target.type === 'sur') marks = [...marks, verdict.points];
        events.push({ type: 'hit', kind: target.kind, points: verdict.points, x: at.x, y: at.y });
        isSpent = true;
        break;
      }
      if (verdict.grazed) { events.push({ type: 'graze', x: at.x, y: at.y }); isSpent = true; break; }
      if (target.type === 'sur') {
        targets = targets.map((g) => (g.id === target.id ? { ...g, mode: 'done', modeT: 0, missed: true } : g));
        marks = [...marks, 0];
        events.push({ type: 'miss', x: at.x, y: at.y });
        isSpent = true;
        break;
      }
    }
    if (!isSpent && arrow.age < 760) arrows.push(arrow);
  }
  return { ...s, arrows, targets, hits, points, marks };
}

function stepBow(s, dt, input, events) {
  if (input.draw) {
    const held = (s.draw?.held ?? 0) + dt;
    const tremble = Math.max(0, held - TIRE_MS) / 260;
    const bob = s.level === 2 && s.round >= 6 ? hoofBob(s.t) : 0;
    const x = clamp(input.draw.x + Math.sin(s.t / 47) * Math.min(9, tremble), 0, FIELD.w);
    const y = clamp(input.draw.y + bob + Math.cos(s.t / 61) * Math.min(9, tremble), 90, 560);
    return { ...s, draw: { held, power: clamp(held / DRAW_MS), x, y } };
  }
  if (!s.draw) return s;
  const { power, x, y } = s.draw;
  if (input.cancel || power < 0.65) { events.push({ type: 'slack' }); return { ...s, draw: null }; }
  events.push({ type: 'loose' });
  return { ...s, draw: null, shots: s.shots + 1, nextId: s.nextId + 1,
    arrows: [...s.arrows, { id: s.nextId, x, y, wind: s.wind, age: 0, seen: [] }] };
}

function stepWind(s) {
  if (s.t < s.windAt) return s;
  return { ...s, wind: s.rng.range(-1, 1) * s.tune.wind, windAt: s.t + s.rng.range(6000, 9000) };
}

function rulesReeds(state, events) {
  let s = state;
  const passed = s.targets.filter((g) => g.mode === 'ride' && g.x > FIELD.w + 50);
  passed.forEach(() => events.push({ type: 'breach' }));
  const targets = s.targets.filter((g) => !passed.includes(g) && !(g.mode === 'done' && g.modeT > 2600));
  s = { ...s, targets, lives: s.lives - passed.length };
  if (s.hits >= s.need) return { ...s, result: 'win' };
  if (s.lives <= 0) return { ...s, result: 'lose' };
  if (s.t >= s.spawnAt && targets.filter(isLive).length < 3) {
    return { ...s, targets: [...targets, spawnRider(s)], spawned: s.spawned + 1, nextId: s.nextId + 1, spawnAt: s.t + s.tune.every };
  }
  return s;
}

function rulesNaadam(state, events) {
  let s = state;
  const current = s.targets[0];
  if (current?.mode === 'up' && !s.arrows.length && (current.age > s.tune.limit || current.x < -30)) {
    events.push({ type: 'miss', x: current.x, y: depthY(current.z) });
    s = { ...s, targets: [{ ...current, mode: 'done', modeT: 0, missed: true }], marks: [...s.marks, 0] };
  }
  if (s.targets[0]?.mode === 'done' && s.targets[0].modeT > NEXT_TARGET_MS) {
    const round = s.round + 1;
    if (round >= SHOTS) return { ...s, round, targets: [], result: s.points >= s.need ? 'win' : 'lose' };
    s = { ...s, round, targets: [], draw: null, restAt: s.t + (round % 3 === 0 ? 1200 : 100) };
    if (round % 3 === 0) events.push({ type: 'stage', stage: round / 3 });
  }
  if (!s.targets.length && s.t >= s.restAt) s = { ...s, targets: [spawnSur(s)], nextId: s.nextId + 1 };
  return s;
}

/** input: {draw:{x,y}|null, cancel?} — draw가 있다가 없어지면 놓은 것이다. */
export function stepArchery(state, dt, input = {}) {
  if (state.result) return { state, events: [] };
  const events = [];
  let s = stepWind({ ...state, t: state.t + dt });
  s = { ...s, targets: s.targets.map((g) => moveTarget(s, g, dt)) };
  s = stepBow(s, dt, input, events);
  s = stepArrows(s, dt, events);
  s = s.level === 1 ? rulesReeds(s, events) : rulesNaadam(s, events);
  return { state: s, events };
}

export function scoreArchery(s) {
  if (s.level === 2) return toScore((s.points / (SHOTS * 10)) * 100);
  if (s.result !== 'win') return toScore((s.hits / s.need) * 40);
  const aim = s.shots ? s.hits / s.shots : 0;
  return toScore(45 + 30 * (s.lives / s.tune.lives) + 25 * aim);
}
