// 상대의 몸: 틈 보기 → 몸짓(windup) → 침 → 거둠(recover). 비키거나 받으면 열린다(open).
import { MOVES } from './rules.js';
import { takeHit } from './me.js';
import { finish, tiredness } from './engine.js';
import { startClash } from './techs.js';

const enter = (foe, state) => { foe.state = state; foe.st = 0; };

export function stepFoe(cx, dt) {
  const { s, def } = cx;
  const { foe } = s;
  foe.st += dt;
  foe.clock += dt;
  if (foe.state === 'empty') return;
  if (foe.state === 'windup') return swing(cx);
  if (foe.state === 'recover' && foe.st >= foe.wait) rest(cx);
  if (foe.state === 'open' && foe.st >= foe.wait) rest(cx);
  if (foe.state !== 'idle') return;
  advancePhase(cx);
  if (foe.state !== 'idle') return; // 국면이 바뀌며 맞붙었다
  if (def.goal === 'layers' && s.layer >= def.layers) { enter(foe, 'empty'); return cx.emit('empty'); }
  if (foe.st >= foe.wait && onBeat(cx)) startMove(cx);
}

export const phaseOf = (cx) => cx.def.phases[cx.s.foe.phase];

function progress(cx) {
  const { s, def } = cx;
  if (def.goal === 'endure') return 1 - s.timeLeft / def.time;
  if (def.goal === 'layers') return 1 - s.layer / def.layers;
  return s.foe.hp / s.foe.maxHp;
}

function advancePhase(cx) {
  const { s, def } = cx;
  const next = def.phases[s.foe.phase + 1];
  if (!next) return;
  const p = progress(cx);
  if (def.goal === 'endure' ? p < next.at - 1e-6 : p > next.at + 1e-6) return;
  s.foe.phase += 1;
  s.foe.next = next.first ?? null;
  s.foe.wait = s.foe.st + 1.1;
  cx.emit('phase', { index: s.foe.phase, line: next.line ?? null, enter: Boolean(next.enter), claw: Boolean(next.claw) });
  startClash(cx);
}

function rest(cx) {
  const { foe } = cx.s;
  const [lo, hi] = phaseOf(cx).gap;
  enter(foe, 'idle');
  foe.move = null;
  foe.wait = (lo + (hi - lo) * cx.rand()) * cx.diff.gap;
  foe.next = foe.next ?? pick(cx);
}

function pick(cx) {
  const entries = Object.entries(phaseOf(cx).moves);
  let roll = cx.rand() * entries.reduce((sum, [, w]) => sum + w, 0);
  for (const [id, w] of entries) { roll -= w; if (roll <= 0) return id; }
  return entries[0][0];
}

// 금 소리는 박자 위에서만 떨어진다
function onBeat(cx) {
  const { beat } = cx.def;
  if (!beat) return true;
  const step = beat / cx.diff.tempo;
  return (cx.s.foe.clock % step) < 0.011;
}

function startMove(cx) {
  const { s, def } = cx;
  const { foe } = s;
  const id = foe.next ?? (s.foe.phase === 0 && phaseOf(cx).first && s.stats.received + s.stats.hitsTaken + s.stats.perfect === 0 ? phaseOf(cx).first : pick(cx));
  foe.next = null;
  foe.move = buildMove(cx, id);
  Object.assign(foe, { done: 0, marked: 0, faked: false, dodged: 0 });
  if (foe.move.type === 'pull') foe.pulls += 1;
  s.me.received = 0;
  s.me.taps = 0;
  foe.floored = false;
  enter(foe, 'windup');
  if (def.goal === 'layers') cx.emit('layer', { layer: s.layer + 1 });
  cx.emit('windup', { id, move: foe.move.type, label: foe.move.label, time: foe.move.hits[0] });
}

function buildMove(cx, id) {
  const m = MOVES[id];
  const rate = 1 / (cx.diff.tempo * phaseOf(cx).speed);
  const grow = cx.def.goal === 'layers' ? 0.75 + cx.s.layer * 0.055 : 1;
  return { ...m, id, hits: m.hits.map((h) => h * rate), fake: m.fake ? m.fake * rate : null, recover: m.recover * rate, power: m.power * grow };
}

export const glintLead = (cx) => cx.diff.lead;

// 다음 진짜 빛까지 남은 시간. 이미 켜졌으면 0 이하, 올 것이 없으면 Infinity
export function untilLight(cx) {
  const { foe } = cx.s;
  if (foe.state !== 'windup') return Infinity;
  const next = foe.move.hits.findIndex((_, i) => i >= foe.done && !foe.move.hollow?.includes(i));
  return next < 0 ? Infinity : foe.move.hits[next] - glintLead(cx) - foe.st;
}

function swing(cx) {
  const { s } = cx;
  const { foe } = s;
  const m = foe.move;
  if (m.fake && !foe.faked && foe.st >= m.fake) { foe.faked = true; cx.emit('feint'); }
  while (foe.marked < m.hits.length && foe.st >= m.hits[foe.marked] - glintLead(cx)) {
    if (!m.hollow?.includes(foe.marked)) cx.emit('glint', { move: m.type, id: m.id, index: foe.marked, lead: m.hits[foe.marked] - foe.st, ocean: Boolean(m.ocean), blade: Boolean(m.blade) });
    foe.marked += 1;
  }
  while (foe.state === 'windup' && foe.done < m.hits.length && foe.st >= m.hits[foe.done]) {
    const index = foe.done;
    foe.done += 1;
    const last = foe.done === m.hits.length;
    if (m.hollow?.includes(index)) { cx.emit('hollow'); continue; }
    cx.emit('swing', { move: m.type, id: m.id, index });
    if (last) { enter(foe, 'recover'); foe.wait = m.recover; }
    takeHit(cx, m, last);
    if (last) afterMove(cx, m);
  }
}

function afterMove(cx, m) {
  const { s, def } = cx;
  const { foe } = s;
  if (m.toll) foeHurt(cx, m.toll, 'toll'); // 칼에게 다 주는 자는 제 힘이 먼저 빈다
  if (def.goal === 'layers' && s.me.hp > 0) { s.layer += 1; foe.hp = foe.maxHp * (1 - s.layer / def.layers); cx.emit('layerDone', { layer: s.layer }); }
  const caught = m.type === 'pull' && s.me.state === 'hurt';
  if (def.goal === 'scripted' && m.type === 'pull' && (caught || foe.pulls >= def.clawLimit)) {
    cx.emit('shatter');
    finish(cx, 'lose', true);
  }
}

export function foeHurt(cx, amount, by) {
  const { s, def } = cx;
  const { foe } = s;
  const dealt = amount * tiredness(s);
  if (def.goal === 'endure' || def.goal === 'layers') return dealt;
  const floor = def.goal === 'scripted' ? foe.maxHp * 0.3 : 0;
  foe.hp = Math.max(floor, foe.hp - dealt);
  cx.emit('foeHurt', { dealt, by });
  return dealt;
}

export function openFoe(cx, time, by) {
  const { foe } = cx.s;
  if (foe.state === 'empty') return;
  enter(foe, 'open');
  foe.move = null;
  foe.wait = time;
  cx.emit('open', { time, by });
}

export function interruptFoe(cx, by = 'ally') {
  const { foe } = cx.s;
  if (foe.state !== 'windup') return;
  if (by === 'reserve' && foe.move.armor) return;
  cx.emit('interrupt', { by });
  openFoe(cx, 0.8, by);
}
