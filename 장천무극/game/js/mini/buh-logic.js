// 부흐: 살로 읽는 씨름. 쏠림을 따라가고(shift) 틈에 당기고(gap), 바위를 기다리고(rock),
// 쏟아진 힘을 받아 정점에서 셋을 내고(lift), 마지막에 머리를 받친다(fall).
import { clamp, createRng, pickDifficulty, smooth, toScore } from './common.js';

const TUNING = {
  easy: { need: 7, shift: 2300, gap: 1500, loss: 9, apex: 1000, rock: 3000, tol: 0.75, feint: 0 },
  normal: { need: 7, shift: 1900, gap: 950, loss: 17, apex: 700, rock: 3600, tol: 0.6, feint: 0.25 },
  hard: { need: 8, shift: 1500, gap: 700, loss: 24, apex: 500, rock: 4200, tol: 0.5, feint: 0.5 },
};
const REST = 750;
const LIFT = 1500;
const FALL = 1900;
const FEINT = 420;
const CATCH_FROM = 0.45;
const PULL_COOL = 500;

export function createBuh({ difficulty = 'normal', seed = 1 } = {}) {
  const tune = TUNING[pickDifficulty(difficulty)];
  return { tune, rng: createRng(seed), t: 0, phase: 'grip', pt: 0, dir: 1, isFeint: false, weight: 0, lean: 0, flow: 0,
    still: 0, balance: 100, staggers: 0, cool: 0, isCradled: false, result: null };
}

const enter = (s, phase, extra = {}) => ({ ...s, phase, pt: 0, ...extra });
const hurt = (s, amount) => ({ ...s, balance: Math.max(0, s.balance - amount) });

function nextHold(s) {
  if (s.staggers >= s.tune.need) return enter(s, 'rock', { still: 0, weight: 0 });
  const isFeint = s.staggers >= 2 && s.rng() < s.tune.feint;
  return enter(s, 'shift', { dir: s.rng() < 0.5 ? -1 : 1, flow: 0, isFeint });
}

function weightAt(s) {
  const from = s.isFeint ? FEINT : 0;
  if (s.pt < from) return -s.dir * 0.5 * Math.sin((s.pt / FEINT) * Math.PI);
  return s.dir * smooth((s.pt - from) / 600);
}

function stepShift(s, dt, events) {
  const total = s.tune.shift + (s.isFeint ? FEINT : 0);
  const weight = weightAt(s);
  const err = Math.abs(weight - s.lean);
  const good = clamp(1 - err / s.tune.tol / 1.6);
  let n = { ...s, weight, flow: clamp(s.flow + (good * dt) / (s.tune.shift * 0.55)) };
  if (weight * s.lean < -0.12) n = hurt(n, (dt / 1000) * s.tune.loss * 1.5);
  if (n.pt < total) return n;
  if (n.flow >= 0.55) { events.push({ type: 'gap', dir: s.dir }); return enter(n, 'gap'); }
  events.push({ type: 'shoved', dir: s.dir });
  return enter(hurt(n, s.tune.loss), 'rest');
}

function stepGap(s, input, events) {
  if (input.pull) {
    events.push({ type: 'stagger', n: s.staggers + 1 });
    return enter({ ...s, staggers: s.staggers + 1, weight: s.dir }, 'rest');
  }
  if (s.pt < s.tune.gap) return s;
  events.push({ type: 'late' });
  return enter(s, 'rest');
}

function stepRock(s, dt, events) {
  const isStill = Math.abs(s.lean) < 0.3;
  const still = isStill ? s.still + dt : Math.max(0, s.still - dt * 0.5);
  const n = isStill ? { ...s, still } : hurt({ ...s, still }, (dt / 1000) * s.tune.loss * 0.5);
  if (still < s.tune.rock) return n;
  events.push({ type: 'pour' });
  return enter(n, 'lift');
}

function stepLift(s, dt, input, events) {
  const isApex = s.pt >= LIFT && s.pt < LIFT + s.tune.apex;
  if (isApex && s.pt - dt < LIFT) events.push({ type: 'apex' });
  if (input.pull && isApex) { events.push({ type: 'throw' }); return enter(s, 'fall'); }
  let n = s;
  if (input.held && s.pt < LIFT && s.pt > 500) n = hurt(n, (dt / 1000) * s.tune.loss * 0.9);
  if (s.pt < LIFT + s.tune.apex) return n;
  events.push({ type: 'slammed' });
  return enter(hurt(n, s.tune.loss), 'rock', { still: s.tune.rock * 0.5 });
}

function stepFall(s, input, events) {
  const k = s.pt / FALL;
  let n = s;
  if (input.press && k >= CATCH_FROM && !s.isCradled) { events.push({ type: 'cradle' }); n = { ...s, isCradled: true }; }
  return s.pt >= FALL ? { ...n, result: 'win' } : n;
}
export const fallProgress = (s) => (s.phase === 'fall' ? clamp(s.pt / FALL) : 0);
export const isCatchable = (s) => s.phase === 'fall' && s.pt / FALL >= CATCH_FROM && !s.isCradled;
export const liftProgress = (s) => (s.phase === 'lift' ? clamp(s.pt / LIFT) : 0);
export const isApexNow = (s) => s.phase === 'lift' && s.pt >= LIFT;

const PHASES = {
  grip: (s) => (s.pt > 900 ? nextHold(s) : s),
  rest: (s) => (s.pt > REST ? nextHold(s) : { ...s, weight: s.weight * 0.9 }),
  shift: (s, dt, input, ev) => stepShift(s, dt, ev),
  gap: (s, dt, input, ev) => stepGap(s, input, ev),
  rock: (s, dt, input, ev) => stepRock(s, dt, ev),
  lift: (s, dt, input, ev) => stepLift(s, dt, input, ev),
  fall: (s, dt, input, ev) => stepFall(s, input, ev),
};

/** input: {lean:-1..1, held:손을 대고 있는가, pull:이번 틀에 당겼는가, press:이번 틀에 눌렀는가} */
export function stepBuh(state, dt, input = {}) {
  if (state.result) return { state, events: [] };
  const events = [];
  let s = { ...state, t: state.t + dt, pt: state.pt + dt, lean: clamp(input.lean ?? 0, -1, 1), cool: Math.max(0, state.cool - dt) };
  if (input.pull && s.phase === 'shift' && s.cool <= 0) {
    events.push({ type: 'forced' });
    s = { ...hurt(s, s.tune.loss * 0.4), cool: PULL_COOL };
  }
  s = PHASES[s.phase](s, dt, input, events);
  if (s.balance <= 0) s = { ...s, result: 'lose' };
  return { state: s, events };
}

export function scoreBuh(s) {
  if (s.result !== 'win') return toScore((s.staggers / s.tune.need) * 40);
  return toScore(45 + 0.35 * s.balance + (s.isCradled ? 20 : 0));
}
