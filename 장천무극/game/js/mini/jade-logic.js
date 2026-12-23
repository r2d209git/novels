// 옥패: 물에 뒤집혀 비친 상을 보고, 옥패 위의 별을 차례로 잇는다.
import { pickDifficulty, toScore } from './common.js';

const TUNING = {
  easy: { ripples: 14, back: 0, time: 180000, decoys: 0.4, hintAfter: 3500 },
  normal: { ripples: 7, back: 1, time: 120000, decoys: 0.75, hintAfter: 8000 },
  hard: { ripples: 4, back: 1, time: 80000, decoys: 1, hintAfter: 15000 },
};
/** 좌표는 옥패 안의 0~1. path는 잇는 차례, decoys는 물에 비치지 않는 헛점. */
export const STAGES = [
  { id: 'dipper', title: '점 일곱', solved: '별이에요. 물에 비친 북두칠성.',
    path: [[0.12, 0.2], [0.3, 0.14], [0.44, 0.27], [0.57, 0.39], [0.6, 0.62], [0.84, 0.68], [0.88, 0.43]],
    decoys: [[0.2, 0.44], [0.36, 0.55], [0.72, 0.2], [0.42, 0.8], [0.74, 0.86], [0.14, 0.74]] },
  { id: 'rapids', title: '물결 선과 곧은 선', solved: '강이에요. 세 번째 여울.',
    path: [[0.5, 0.1], [0.32, 0.26], [0.62, 0.38], [0.36, 0.52], [0.68, 0.62], [0.42, 0.76], [0.6, 0.9]],
    decoys: [[0.16, 0.42], [0.82, 0.24], [0.86, 0.5], [0.18, 0.66], [0.8, 0.8], [0.14, 0.14]] },
  { id: 'turtle', title: '작은 원과 여섯 획', solved: '거북이네요. 거북바위 아래입니다.',
    path: [[0.5, 0.14], [0.76, 0.28], [0.78, 0.58], [0.52, 0.74], [0.25, 0.6], [0.24, 0.3], [0.5, 0.44], [0.3, 0.88]],
    decoys: [[0.9, 0.12], [0.1, 0.12], [0.9, 0.78], [0.1, 0.78], [0.64, 0.92], [0.93, 0.44]] },
];
const SOLVED_MS = 2600;

const starsOf = (stage, tune) => [
  ...stage.path, ...stage.decoys.slice(0, Math.round(stage.decoys.length * tune.decoys)),
].map(([x, y], id) => ({ id, x, y }));

export function createJade({ difficulty = 'normal' } = {}) {
  const tune = TUNING[pickDifficulty(difficulty)];
  return { tune, t: 0, stage: 0, stars: starsOf(STAGES[0], tune), linked: 0, idle: 0, ripples: 0, solvedT: -1, result: null };
}

export const pathLength = (s) => STAGES[s.stage].path.length;
export const isHinting = (s) => s.solvedT < 0 && s.idle > s.tune.hintAfter;

function touchStar(s, id, events) {
  if (id < s.linked) return s;
  if (id === s.linked) {
    const linked = s.linked + 1;
    events.push({ type: 'link', n: linked });
    if (linked < pathLength(s)) return { ...s, linked, idle: 0 };
    events.push({ type: 'solved', stage: s.stage });
    return { ...s, linked, idle: 0, solvedT: 0 };
  }
  const ripples = s.ripples + 1;
  events.push({ type: 'ripple', id });
  return { ...s, ripples, linked: Math.max(0, s.linked - s.tune.back), result: ripples >= s.tune.ripples ? 'lose' : null };
}

function stepSolved(s, dt, events) {
  const solvedT = s.solvedT + dt;
  if (solvedT < SOLVED_MS) return { ...s, solvedT };
  if (s.stage + 1 >= STAGES.length) return { ...s, solvedT, result: 'win' };
  events.push({ type: 'stage', stage: s.stage + 1 });
  return { ...s, stage: s.stage + 1, stars: starsOf(STAGES[s.stage + 1], s.tune), linked: 0, idle: 0, solvedT: -1 };
}

/** input: {touch: 별 id | null} */
export function stepJade(state, dt, input = {}) {
  if (state.result) return { state, events: [] };
  const events = [];
  let s = { ...state, idle: state.idle + dt };
  if (s.solvedT >= 0) return { state: stepSolved(s, dt, events), events };
  s = { ...s, t: s.t + dt };
  if (Number.isInteger(input.touch)) s = touchStar(s, input.touch, events);
  if (!s.result && s.t >= s.tune.time) s = { ...s, result: 'lose' };
  return { state: s, events };
}

export function scoreJade(s) {
  if (s.result !== 'win') return toScore(s.stage * 15);
  return toScore(50 + 30 * (1 - s.ripples / s.tune.ripples) + 20 * (1 - s.t / s.tune.time));
}
