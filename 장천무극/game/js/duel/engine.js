// 결투 순수 엔진. DOM도 시계도 모른다.
// createDuel(cfg) → state,  step(state, dtMs, input) → {state, events}
// input: {strike:누름, guard:누름, dodge:방금 탭, ally:방금 탭}
import { foeFor } from './foes.js';
import { DIFFICULTY, ME, GI_MAX, RESERVE, GRIP, ALLIES } from './rules.js';
import { stepMe } from './me.js';
import { FOE_CHAPTER, startUlt, stepChance, stepClash, stepUlt, techsFor } from './techs.js';
import { stepFoe, foeHurt, openFoe, interruptFoe, untilLight } from './foe.js';

const SUBSTEP = 0.01;
const TIRE_AFTER = 90; // 너무 길어지면 상대가 점점 지친다

export function createDuel({ foe, arts, ally = null, difficulty = 'normal', bond = 0, seed = 1, chapter = FOE_CHAPTER[foe] ?? 1 }) {
  const base = foeFor(foe, []);
  if (!base) throw new Error(`모르는 상대: ${foe}`);
  const known = [...new Set([...(arts ?? base.arts), ...(base.needs ?? [])])];
  const def = foeFor(foe, known);
  const diff = DIFFICULTY[difficulty] ?? DIFFICULTY.normal;
  const hp = def.hp * diff.foeHp;
  return {
    foeId: foe, met: known, difficulty, t: 0, rng: seed >>> 0, over: null,
    arts: known, chapter, techs: techsFor(chapter, known), spirit: 0, act: null, clash: null,
    ally: ALLIES[ally] ? { id: ally, used: false, bond: Math.max(0, Math.min(10, bond)) } : null,
    slow: 0, reveal: 0, layer: 0, timeLeft: def.time ?? 0,
    me: { hp: ME.hp, gi: GI_MAX, state: 'idle', st: 0, charge: 0, ward: 0, ring: null, sky: 0, evaded: false, buffer: 0, queued: false, eager: false, fromQueue: false, taps: 0, combo: 0, lastHit: -9, chance: null, received: 0, armed: true },
    foe: { hp, maxHp: hp, state: 'idle', st: 0, wait: 1.2, clock: 0, move: null, next: null, done: 0, marked: 0, faked: false, dodged: 0, phase: 0, pulls: 0, floored: false },
    stats: { techs: 0, ults: 0, perfect: 0, reserve: 0, hitsTaken: 0, time: 0, received: 0, regrets: 0 },
  };
}

export function step(state, dtMs, input = {}) {
  if (state.over) return { state, events: [] };
  const s = draft(state);
  const cx = context(s);
  let left = Math.max(0, dtMs) / 1000;
  let now = input;
  while (left > 1e-6 && !s.over) {
    const dt = Math.min(SUBSTEP, left);
    tick(cx, dt, now);
    left -= dt;
    now = { strike: input.strike, guard: input.guard };
  }
  return { state: s, events: cx.events };
}

const draft = (s) => ({
  ...s, me: { ...s.me, ring: s.me.ring && { ...s.me.ring } }, foe: { ...s.foe }, stats: { ...s.stats }, ally: s.ally && { ...s.ally }, act: s.act && { ...s.act }, clash: s.clash && { ...s.clash },
});

function context(s) {
  const events = [];
  return {
    s, events, def: foeFor(s.foeId, s.met), diff: DIFFICULTY[s.difficulty] ?? DIFFICULTY.normal,
    has: (art) => s.arts.includes(art),
    emit: (type, data = {}) => events.push({ type, t: s.t, ...data }),
    rand: () => nextRandom(s),
  };
}

function nextRandom(s) { // mulberry32
  s.rng = (s.rng + 0x6d2b79f5) >>> 0;
  let r = Math.imul(s.rng ^ (s.rng >>> 15), 1 | s.rng);
  r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
  return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
}

function tick(cx, dt, input) {
  const { s, def } = cx;
  s.t += dt;
  s.stats.time = s.t;
  s.slow = Math.max(0, s.slow - dt);
  s.reveal = Math.max(0, s.reveal - dt);
  if (input.ult) startUlt(cx);
  if (s.act || s.clash) {
    if (s.act) stepUlt(cx, dt); else stepClash(cx, dt, Boolean(input.tap));
    if (!s.over) checkEnd(cx);
    return;
  }
  if (input.ally) callAlly(cx);
  stepChance(cx, dt);
  stepMe(cx, dt, input);
  if (!s.over) stepFoe(cx, dt * (s.slow > 0 ? 0.5 : 1));
  if (!s.over && def.goal === 'endure') {
    s.timeLeft = Math.max(0, s.timeLeft - dt);
    if (s.timeLeft === 0) finish(cx, 'win');
  }
  if (!s.over) checkEnd(cx);
}

function checkEnd(cx) {
  const { s, def } = cx;
  if (def.goal === 'scripted') {
    // 필패: 먼저 쓰러지지도, 끝없이 버티지도 못한다. 손가락이 굽는 순간으로 간다
    if (s.me.hp <= def.hpFloor || s.t > def.clawAt) s.foe.hp = Math.min(s.foe.hp, s.foe.maxHp * def.phases.at(-1).at);
    s.me.hp = Math.max(def.hpFloor, s.me.hp);
    return;
  }
  if (s.me.hp <= 0) finish(cx, 'lose');
  else if (s.foe.hp <= 0 && def.goal === 'beat') finish(cx, 'win');
}

export function finish(cx, result, scripted = false) {
  const { s, def } = cx;
  s.over = { result, scripted, gather: result === 'win' && Boolean(def.gather) };
  s.me.hp = Math.max(0, s.me.hp);
  cx.emit('over', { ...s.over });
}

function callAlly(cx) {
  const { s } = cx;
  const a = s.ally;
  if (!a || a.used) return;
  a.used = true;
  const more = 1 + a.bond * 0.04;
  cx.emit('ally', { id: a.id });
  const heal = (n) => { s.me.hp = Math.min(ME.hp, s.me.hp + n * more); };
  if (a.id === 'soso') heal(35);
  if (a.id === 'cheongwan') { s.slow = 5 * more; s.reveal = 9 * more; }
  if (a.id === 'sohye') openFoe(cx, 2.2 * more, 'ally');
  if (a.id === 'aisha') {
    heal(18);
    s.me.gi = Math.min(GI_MAX, Math.max(s.me.gi, RESERVE) + 4);
    if (['regret', 'tangle', 'hurt'].includes(s.me.state)) { s.me.state = 'idle'; s.me.st = 0; }
  }
  if (a.id === 'arana') { interruptFoe(cx); foeHurt(cx, 5, 'ally'); openFoe(cx, 1.4 * more, 'ally'); }
}

export const tiredness = (s) => 1 + Math.max(0, s.t - TIRE_AFTER) / 15;
// 화면·봇이 쓰는 읽기 도우미
export const remaining = (s) => s.me.gi - s.me.charge;
export const guardArt = (s) => ['sky', 'circle', 'flow'].find((a) => s.arts.includes(a)) ?? null;
/** 지금 무엇을 누를 때인가. → {act:'dodge'|'guard'|'strike'|'let:strike'|'let:guard'|null, wait: 다음 빛까지 초} */
export function cueOf(s) {
  const diff = DIFFICULTY[s.difficulty] ?? DIFFICULTY.normal;
  const { me, foe } = s;
  const wait = untilLight({ s, diff });
  const left = me.gi - me.charge;
  if (s.clash) return { act: 'strike', wait: Infinity };
  if (s.act) return { act: null, wait: Infinity };
  if (me.ring) return { act: Math.abs(1 - me.ring.p) <= diff.ring ? 'let:guard' : null, wait };
  // 받고 난 손을 계속 쥐고 있으면 다음 것을 제때 받지 못한다
  if (me.state === 'guard' && wait > 0 && !me.received) return { act: 'let:guard', wait };
  const busy = me.state === 'guard' || (me.state === 'dodge' && !me.evaded);
  if (wait <= 0 && !busy) return { act: foe.move.ocean && guardArt(s) ? 'guard' : 'dodge', wait };
  if (me.state === 'charge' && left <= GRIP && left >= RESERVE) return { act: 'let:strike', wait };
  const isChance = foe.state === 'open' || foe.state === 'empty';
  return { act: isChance && me.state === 'idle' && me.gi > GRIP + 1 ? 'strike' : null, wait };
}
