// 피난: 켜진 등불을 따라 사람들이 움직인다. 꺼진 자리에 멈춘 사람은 보이지 않는다.
// 좌표는 가로 0~100, 세로 0~140의 내려다본 골목.
import { clamp, dist, pickDifficulty, toScore } from './common.js';

const TUNING = {
  easy: { alarms: 6, sight: 11, notice: 1100, patrolSpeed: 6.5, lamps: 3, time: 240000 },
  normal: { alarms: 3, sight: 14, notice: 600, patrolSpeed: 9, lamps: 2, time: 150000 },
  hard: { alarms: 3, sight: 15, notice: 450, patrolSpeed: 10.5, lamps: 2, time: 105000 },
};
const WALK = 20;
const FOLLOW_GAP = 3600;
const PANIC_MS = 1400;
const CLEAR_MS = 1700;
const SNUFF = 6;

export const ALLEYS = [
  { id: 'salt', title: '소금 창고 뒷골목', folk: '열여섯 집', start: 0, gate: 6, groups: 1,
    nodes: [[14, 126], [14, 88], [50, 88], [50, 126], [50, 48], [86, 48], [86, 14], [14, 48], [86, 88]],
    edges: [[0, 1], [0, 3], [3, 2], [1, 2], [1, 7], [7, 4], [2, 4], [4, 5], [5, 6], [2, 8], [8, 5]],
    patrols: [[2, 4, 5]], canal: [[-160, 68], [260, 68]] },
  { id: 'bridge', title: '운하 북쪽 다리 밑', folk: '스물아홉 집', start: 0, gate: 11, groups: 2,
    nodes: [[12, 128], [48, 128], [88, 128], [12, 94], [48, 94], [88, 94], [12, 60], [48, 60], [88, 60], [12, 26], [48, 26], [88, 18]],
    edges: [[0, 1], [1, 2], [0, 3], [1, 4], [2, 5], [3, 4], [4, 5], [3, 6], [5, 8], [6, 7], [7, 8], [4, 7], [6, 9], [7, 10], [9, 10], [10, 11], [8, 11]],
    patrols: [[1, 4, 7, 10], [5, 8, 7, 6]], canal: [[-160, 77], [260, 77]] },
  { id: 'east', title: '성 동쪽 빈민가', folk: '쉰두 집', start: 0, gate: 14, groups: 2,
    nodes: [[10, 128], [38, 128], [66, 128], [92, 112], [10, 98], [38, 98], [66, 98], [10, 66], [38, 66], [66, 66], [92, 76], [10, 34], [38, 34], [66, 34], [92, 14], [92, 44]],
    edges: [[0, 1], [1, 2], [2, 3], [0, 4], [1, 5], [2, 6], [4, 5], [5, 6], [3, 10], [4, 7], [5, 8], [6, 9], [7, 8], [8, 9], [9, 10], [7, 11], [8, 12], [9, 13], [11, 12], [12, 13], [13, 14], [10, 15], [15, 14], [6, 3], [13, 15]],
    patrols: [[4, 5, 6, 9, 8, 7, 4], [12, 13, 15, 10], [2, 6, 9, 13]], canal: [[52, -60], [52, 200]] },
];

export const neighbors = (alley, n) => alley.edges.flatMap(([a, b]) => (a === n ? [b] : b === n ? [a] : []));

/** 수문까지 몇 골목 남았는지 */
export function stepsToGate(alley) {
  const steps = Array(alley.nodes.length).fill(Infinity);
  steps[alley.gate] = 0;
  const queue = [alley.gate];
  while (queue.length) {
    const n = queue.shift();
    neighbors(alley, n).filter((m) => steps[m] === Infinity).forEach((m) => { steps[m] = steps[n] + 1; queue.push(m); });
  }
  return steps;
}
const STEPS = ALLEYS.map(stepsToGate);

function openAlley(s, index) {
  const alley = ALLEYS[index];
  const groups = Array.from({ length: alley.groups }, (_, id) => ({
    id, node: alley.start, to: null, k: 0, mode: 'hidden', wakeAt: id * FOLLOW_GAP, arrivedAt: -1, seen: 0, panic: 0 }));
  const patrols = alley.patrols.map((route, id) => ({ id, route, leg: 0, dir: 1, k: 0, isLoop: route[0] === route.at(-1) }));
  return { ...s, index, at: 0, groups, patrols, lamps: [], saved: 0, clearT: -1 };
}

export function createEvac({ difficulty = 'normal' } = {}) {
  const tune = TUNING[pickDifficulty(difficulty)];
  return openAlley({ tune, t: 0, alarms: 0, totalSaved: 0, result: null }, 0);
}

export const alleyOf = (s) => ALLEYS[s.index];
export const isLit = (s, n) => n === alleyOf(s).gate || s.lamps.some((l) => l.node === n);

const between = (alley, a, b, k) => {
  const [ax, ay] = alley.nodes[a];
  const [bx, by] = alley.nodes[b];
  return { x: ax + (bx - ax) * k, y: ay + (by - ay) * k };
};
export const groupPos = (s, g) => (g.to === null ? between(alleyOf(s), g.node, g.node, 0) : between(alleyOf(s), g.node, g.to, g.k));
export const patrolPos = (s, p) => between(alleyOf(s), p.route[p.leg], p.route[p.leg + p.dir], p.k);
const span = (alley, a, b) => dist(...alley.nodes[a], ...alley.nodes[b]);

function toggleLamp(s, node, events) {
  const alley = alleyOf(s);
  if (node === alley.gate || !alley.nodes[node]) return s;
  if (isLit(s, node)) {
    events.push({ type: 'unlit', node });
    return { ...s, lamps: s.lamps.filter((l) => l.node !== node) };
  }
  events.push({ type: 'lit', node });
  return { ...s, lamps: [...s.lamps, { node, at: s.at }].slice(-s.tune.lamps) };
}

function movePatrol(s, p, dt) {
  const alley = alleyOf(s);
  const k = p.k + ((dt / 1000) * s.tune.patrolSpeed) / span(alley, p.route[p.leg], p.route[p.leg + p.dir]);
  if (k < 1) return { ...p, k };
  const leg = p.leg + p.dir;
  if (p.isLoop) return { ...p, k: 0, leg: leg === p.route.length - 1 ? 0 : leg };
  const isEnd = leg === 0 || leg === p.route.length - 1;
  return { ...p, k: 0, leg, dir: isEnd ? -p.dir : p.dir };
}

function chooseNext(s, g) {
  const alley = alleyOf(s);
  const steps = STEPS[s.index];
  const open = neighbors(alley, g.node).filter((n) => {
    if (n === alley.gate) return true;
    const lamp = s.lamps.find((l) => l.node === n);
    return lamp && (steps[n] < steps[g.node] || lamp.at > g.arrivedAt);
  });
  return open.sort((a, b) => steps[a] - steps[b])[0] ?? null;
}

function moveGroup(s, g, dt, events) {
  if (g.mode === 'saved') return g;
  if (g.mode === 'hidden') return s.at >= g.wakeAt ? { ...g, mode: 'wait' } : g;
  if (g.panic > 0) return { ...g, panic: g.panic - dt };
  if (g.to === null) {
    const to = chooseNext(s, g);
    return to === null ? g : { ...g, to, k: 0, mode: 'walk' };
  }
  const k = g.k + ((dt / 1000) * WALK) / span(alleyOf(s), g.node, g.to);
  if (k < 1) return { ...g, k };
  const arrived = { ...g, node: g.to, to: null, k: 0, mode: 'wait', arrivedAt: s.at };
  if (g.to !== alleyOf(s).gate) return arrived;
  events.push({ type: 'saved' });
  return { ...arrived, mode: 'saved' };
}

/** 어두운 자리에 멈춰 있으면 보이지 않는다. */
export const isExposed = (s, g) => (g.mode === 'walk' || (g.mode === 'wait' && isLit(s, g.node))) && g.panic <= 0
  && !(g.mode === 'wait' && g.node === alleyOf(s).start);

function watch(s, g, dt, events) {
  if (!isExposed(s, g)) return { ...g, seen: Math.max(0, g.seen - dt / 700) };
  const at = groupPos(s, g);
  const isSeen = s.patrols.some((p) => { const q = patrolPos(s, p); return dist(at.x, at.y, q.x, q.y) < s.tune.sight; });
  const seen = clamp(g.seen + (isSeen ? dt / s.tune.notice : -dt / 700));
  if (isSeen && g.seen === 0) events.push({ type: 'glimpse' });
  if (seen < 1) return { ...g, seen };
  events.push({ type: 'caught', x: at.x, y: at.y });
  return { ...g, node: alleyOf(s).start, to: null, k: 0, mode: 'wait', seen: 0, panic: PANIC_MS, arrivedAt: s.at };
}

function snuffLamps(s, events) {
  const alley = alleyOf(s);
  const isNear = (l) => s.patrols.some((p) => { const q = patrolPos(s, p); return dist(...alley.nodes[l.node], q.x, q.y) < SNUFF; });
  const lamps = s.lamps.filter((l) => !isNear(l));
  if (lamps.length === s.lamps.length) return s;
  events.push({ type: 'snuffed' });
  return { ...s, lamps };
}

function finishAlley(s, dt, events) {
  if (s.clearT < 0) {
    if (s.saved < s.groups.length) return s;
    events.push({ type: 'clear', index: s.index });
    return { ...s, clearT: 0 };
  }
  const clearT = s.clearT + dt;
  if (clearT < CLEAR_MS) return { ...s, clearT };
  if (s.index + 1 >= ALLEYS.length) return { ...s, clearT, result: 'win' };
  events.push({ type: 'alley', index: s.index + 1 });
  return openAlley(s, s.index + 1);
}

/** input: {tap: 등불 번호 | null} */
export function stepEvac(state, dt, input = {}) {
  if (state.result) return { state, events: [] };
  const events = [];
  let s = { ...state, t: state.t + dt, at: state.at + dt };
  if (s.clearT >= 0) return { state: finishAlley(s, dt, events), events };
  if (Number.isInteger(input.tap)) s = toggleLamp(s, input.tap, events);
  s = { ...s, patrols: s.patrols.map((p) => movePatrol(s, p, dt)) };
  s = snuffLamps(s, events);
  s = { ...s, groups: s.groups.map((g) => watch(s, moveGroup(s, g, dt, events), dt, events)) };
  const count = (type) => events.filter((e) => e.type === type).length;
  s = { ...s, saved: s.saved + count('saved'), totalSaved: s.totalSaved + count('saved'), alarms: s.alarms + count('caught') };
  if (s.alarms >= s.tune.alarms || s.t >= s.tune.time) return { state: { ...s, result: 'lose' }, events };
  return { state: finishAlley(s, dt, events), events };
}

const ALL_GROUPS = ALLEYS.reduce((n, a) => n + a.groups, 0);
export function scoreEvac(s) {
  if (s.result !== 'win') return toScore((s.totalSaved / ALL_GROUPS) * 40);
  return toScore(50 + 30 * (1 - s.alarms / s.tune.alarms) + 20 * (1 - s.t / s.tune.time));
}
