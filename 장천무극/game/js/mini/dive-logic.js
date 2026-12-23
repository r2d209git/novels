// 숨의 원. 1단: 원을 따라 숨을 돌려 강바닥까지, 그리고 칼 앞에서 셋을 남기고 손을 뗀다.
// 2단: 하나씩 떠올리고 놓는다. 갈수록 할 일이 없어지고, 끝에는 아무것도 하지 않는다.
import { clamp, createRng, lerp, pickDifficulty, pickLevel, toScore } from './common.js';

const TUNING = {
  easy: { window: 0.62, air: 16, rounds: 9, leak: 900, keep: [2, 5], still: 5000, limit: 110000 },
  normal: { window: 0.42, air: 22, rounds: 12, leak: 640, keep: [2.4, 4.2], still: 7000, limit: 85000 },
  hard: { window: 0.3, air: 28, rounds: 15, leak: 460, keep: [2.7, 3.9], still: 9000, limit: 72000 },
};
const CYCLE = [3400, 2500];
const PERFECT = 0.45;
const FREE_TRIES = 3;
const REST = 900;
export const MEMORIES = ['등불', '셋', '발', '은침', '손바닥', '원', '손가락'];
const NOTHING_FROM = 4;
const GRASP_LIMIT = 6;

export function createDive({ level = 1, difficulty = 'normal', seed = 1 } = {}) {
  const lv = pickLevel(level, 2);
  const tune = TUNING[pickDifficulty(difficulty)];
  const base = { level: lv, tune, rng: createRng(seed), t: 0, phase: 'breath', pt: 0, cycleT: 0, cycle: 0,
    held: false, radius: 0, air: 100, good: 0, judged: 0, perfect: 0, result: null };
  return lv === 1 ? { ...base, qi: 10, lapses: 0 } : { ...base, memory: 0, still: 0, grasps: 0, letGo: 0 };
}

const cycleMs = (s) => (s.level === 1
  ? lerp(CYCLE[0], CYCLE[1], clamp(s.good / s.tune.rounds))
  : CYCLE[0] + s.memory * 150);
/** 이끄는 원의 크기(0~1). 2단에서는 갈수록 잔잔해진다. */
export const amplitude = (s) => (s.level === 1 ? 1 : clamp(1 - s.memory * 0.17, 0.06, 1));
export function guideRadius(s) {
  if (s.phase !== 'breath') return 0;
  return ((1 - Math.cos((s.cycleT / cycleMs(s)) * Math.PI * 2)) / 2) * amplitude(s);
}
export const depth = (s) => clamp(s.good / s.tune.rounds);
export const isNothing = (s) => s.level === 2 && (s.phase === 'sky' || s.memory >= NOTHING_FROM);

/** 원이 가장 작을 때 누르고 가장 클 때 뗀다. 어긋난 정도(0 정확~1 반 바퀴)를 돌려준다. */
function phaseError(s, isPress) {
  const k = s.cycleT / cycleMs(s);
  const off = isPress ? Math.min(k, 1 - k) : Math.abs(k - 0.5);
  return off * 2;
}

function judgeBreath(s, isPress, events) {
  const err = phaseError(s, isPress);
  const isGood = err <= s.tune.window;
  const isPerfect = err <= s.tune.window * PERFECT;
  events.push({ type: 'breath', press: isPress, good: isGood, perfect: isPerfect });
  const isLearning = s.judged < FREE_TRIES;
  const airGain = isPerfect ? 9 : isGood ? 5 : isLearning ? 0 : -s.tune.air * 0.55;
  return { ...s, judged: s.judged + 1, perfect: s.perfect + (isPerfect ? 1 : 0), lastGood: isGood,
    air: clamp(s.air + airGain, 0, 100), good: s.good + (isGood ? 0.5 : 0) };
}

function followRadius(s, dt) {
  const goal = s.held ? 1 : 0;
  const rate = dt / (cycleMs(s) / 2);
  return clamp(s.radius + Math.sign(goal - s.radius) * Math.min(Math.abs(goal - s.radius), rate));
}

function stepDescent(state, dt, change, events) {
  let s = { ...state, cycleT: state.cycleT + dt };
  if (s.cycleT >= cycleMs(s)) s = { ...s, cycleT: s.cycleT - cycleMs(s), cycle: s.cycle + 1 };
  if (change) s = judgeBreath(s, s.held, events);
  const isAstray = Math.abs(s.radius - guideRadius(s)) > 0.62;
  s = { ...s, air: clamp(s.air - (dt / 1000) * s.tune.air * (isAstray ? 0.55 : 0.12), 0, 100) };
  if (s.air <= 0) return { ...s, result: 'lose' };
  if (s.good < s.tune.rounds) return s;
  events.push({ type: 'riverbed' });
  return { ...s, phase: 'reach', pt: 0 };
}

/** 칼을 쥐면 기가 하나씩 빨려 나간다. 셋을 남기고 떼야 한다. */
function stepSword(state, dt, change, events) {
  let s = state;
  if (s.phase === 'reach') {
    if (s.pt < 2200 || !change || !s.held) return s;
    events.push({ type: 'grip' });
    return { ...s, phase: 'grip', pt: 0, qi: 10 };
  }
  if (s.phase === 'slip') return s.pt > 1600 ? { ...s, phase: 'reach', pt: 1500, qi: 10 } : s;
  if (s.phase === 'rise') return s.pt > 3200 ? { ...s, result: 'win' } : s;
  const [lo, hi] = s.tune.keep;
  if (s.held) {
    const pull = lerp(1.25, 0.8, clamp(s.qi / 10));
    const qi = s.qi - (dt / s.tune.leak) * pull;
    if (Math.floor(qi) !== Math.floor(s.qi)) events.push({ type: 'drain', left: Math.ceil(qi) });
    if (qi > 0) return { ...s, qi };
    events.push({ type: 'taken' });
    const lapses = s.lapses + 1;
    return { ...s, qi: 0, lapses, phase: 'slip', pt: 0, result: lapses >= 3 ? 'lose' : null };
  }
  if (s.qi >= lo && s.qi <= hi) { events.push({ type: 'kept' }); return { ...s, phase: 'rise', pt: 0 }; }
  const isEarly = s.qi > hi;
  events.push({ type: isEarly ? 'early' : 'taken' });
  const lapses = s.lapses + (isEarly ? 0 : 1);
  return { ...s, lapses, phase: 'slip', pt: 0, result: lapses >= 3 ? 'lose' : null };
}

function letGo(s, events) {
  events.push({ type: 'letgo', word: MEMORIES[s.memory] });
  const memory = s.memory + 1;
  const base = { ...s, memory, letGo: s.letGo + 1, cycleT: 0, pt: 0 };
  if (memory < MEMORIES.length) return { ...base, phase: 'rest' };
  events.push({ type: 'sky' });
  return { ...base, phase: 'sky', still: 0 };
}

function grasp(s, events) {
  events.push({ type: 'grasp' });
  return { ...s, grasps: s.grasps + 1, still: Math.max(0, s.still - 2500), cycleT: 0 };
}

function stepEmpty(state, dt, change, events) {
  let s = state;
  if (s.t >= s.tune.limit) return { ...s, result: 'lose' };
  if (s.phase === 'rest') return s.pt > REST ? { ...s, phase: 'breath', pt: 0, cycleT: 0 } : s;
  if (s.phase === 'sky') {
    if (change && s.held) s = grasp(s, events);
    const still = s.held ? s.still : s.still + dt;
    return { ...s, still, result: still >= s.tune.still ? 'win' : null };
  }
  if (s.memory >= NOTHING_FROM) {
    if (change && s.held) return grasp(s, events);
    s = { ...s, cycleT: s.held ? 0 : s.cycleT + dt };
    return s.cycleT >= cycleMs(s) * 0.8 ? letGo(s, events) : s;
  }
  const cycleT = (s.cycleT + dt) % cycleMs(s);
  s = { ...s, cycleT };
  if (!change) return s;
  s = judgeBreath(s, s.held, events);
  if (s.held) return { ...s, lifted: s.lastGood };
  return s.lastGood && s.lifted ? letGo(s, events) : s;
}

/** input: {held:boolean} 누르고 있는가 */
export function stepDive(state, dt, input = {}) {
  if (state.result) return { state, events: [] };
  const events = [];
  const held = Boolean(input.held);
  const change = held !== state.held;
  let s = { ...state, held, t: state.t + dt, pt: state.pt + dt };
  s = { ...s, radius: followRadius(s, dt) };
  if (s.level === 2) s = stepEmpty(s, dt, change, events);
  else s = s.phase === 'breath' ? stepDescent(s, dt, change, events) : stepSword(s, dt, change, events);
  return { state: s, events };
}

export function scoreDive(s) {
  const tidy = s.judged ? s.perfect / s.judged : 0;
  if (s.level === 2) {
    if (s.result !== 'win') return toScore(s.letGo * 5);
    return toScore(60 + 20 * tidy + 20 * (1 - Math.min(1, s.grasps / GRASP_LIMIT)));
  }
  if (s.result !== 'win') return toScore(depth(s) * 40);
  return toScore(50 + 25 * tidy + 25 * (1 - s.lapses / 3) * (0.5 + s.air / 200));
}
