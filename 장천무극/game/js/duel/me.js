// 소백의 몸: 치기·비키기·받기
import { ME, GI_MAX, RESERVE, GRIP, FOE_TAKES } from './rules.js';
import { foeHurt, openFoe, interruptFoe, untilLight } from './foe.js';
import { finish } from './engine.js';
import { finishTech, giveChance, raise, techOf, techsFor } from './techs.js';

const FREE = ['idle', 'charge', 'guard'];
const clampGi = (g) => Math.max(0, Math.min(GI_MAX, g));
const enter = (me, state) => { me.state = state; me.st = 0; };

export function stepMe(cx, dt, input) {
  const { me } = cx.s;
  me.st += me.state === 'dodge' && cx.s.slow > 0 ? dt * 0.5 : dt; // 상대가 느려지면 비킨 발도 함께 오래 떠 있다
  me.ward = Math.max(0, me.ward - dt);
  me.buffer = input.dodge ? ME.buffer : Math.max(0, me.buffer - dt);
  settle(cx);
  if (input.dodge) me.fromQueue = false;
  waitForLight(cx, input.dodge);
  if (me.buffer > 0 && isFree(cx)) return startDodge(cx);
  if (landed(cx) && cx.s.foe.state !== 'windup' && (input.strike || input.guard)) enter(me, 'idle');
  if (input.guard && canGuard(cx) && (me.state === 'idle' || me.state === 'charge')) startGuard(cx);
  if (me.state === 'guard') return holdGuard(cx, dt, input.guard);
  if (me.state === 'idle' && input.strike) startCharge(cx);
  if (me.state === 'charge') return charge(cx, dt, input.strike);
  if (me.state !== 'regret') me.gi = clampGi(me.gi + ME.regen * dt);
}

// 비켜 낸 발은 이미 제 몫을 했으니 곧바로 다음 몸짓으로 이을 수 있다
const landed = (cx) => cx.s.me.state === 'dodge' && cx.s.me.evaded;
const isFree = (cx) => FREE.includes(cx.s.me.state) || landed(cx);

// 빛보다 조금 이른 발은 헛걸음으로 치지 않고, 빛이 켜질 때까지 쥐고 있다가 내보낸다
function waitForLight(cx, tapped) {
  const { me } = cx.s;
  const wait = untilLight(cx);
  if (tapped && wait > 0 && wait < Infinity) {
    me.taps += 1;
    if (me.taps >= ME.hasty) me.queued = false;
    else if (wait <= cx.diff.early) { me.queued = true; me.buffer = 0; }
  }
  if (!me.queued) return;
  if (wait === Infinity) me.queued = false;
  else if (wait <= 0) { me.queued = false; me.buffer = ME.buffer; me.fromQueue = true; }
}

function settle(cx) {
  const { me } = cx.s;
  if (me.state === 'dodge') {
    const end = Math.max(ME.dodgeTime, cx.diff.safe) + (me.evaded ? 0 : cx.diff.whiff);
    if (me.st >= end) enter(me, 'idle');
    return;
  }
  const lasts = { strike: ME.strikeTime, hurt: ME.hurtTime, tangle: ME.tangleTime, regret: ME.regretTime }[me.state];
  if (lasts === undefined || me.st < lasts) return;
  if (me.state === 'regret') cx.emit('breath');
  enter(me, 'idle');
}

function startDodge(cx) {
  const { me } = cx.s;
  me.eager = me.fromQueue === true; me.fromQueue = false;
  me.buffer = 0; me.charge = 0; me.ring = null; me.evaded = false;
  enter(me, 'dodge');
  cx.emit('dodge');
}

// ---- 치기
function startCharge(cx) {
  const { me } = cx.s;
  if (me.gi < ME.minCharge) return;
  me.charge = 0;
  enter(me, 'charge');
  cx.emit('charge');
}

function charge(cx, dt, held) {
  const { me } = cx.s;
  if (!held) return release(cx);
  const before = me.gi - me.charge;
  // 셋이 가까우면 몸이 먼저 안다: 기가 천천히 나간다
  const gripped = before <= GRIP && before > RESERVE;
  const rate = gripped ? 1 / cx.diff.grip : ME.chargeRate;
  // 순하게: 셋에서 저절로 멎는다. 사부가 손목을 잡아 준다
  const most = cx.diff.keep ? Math.max(ME.minCharge, me.gi - RESERVE) : me.gi;
  me.charge = Math.min(most, me.charge + rate * dt);
  const after = me.gi - me.charge;
  if (before > GRIP && after <= GRIP) cx.emit('grip');
  if (before >= RESERVE && after < RESERVE) cx.emit('below');
}

function release(cx) {
  const { s, def } = cx;
  const { me, foe } = s;
  // 짧게 친 주먹은 셋을 허물지 않는다(매섭게는 봐주지 않는다)
  const spare = me.gi - RESERVE;
  const tap = cx.diff.early > 0 && me.charge < ME.minCharge && spare > 0.2 ? Math.min(ME.minCharge, spare) : ME.minCharge;
  const spent = Math.min(me.gi, Math.max(tap, me.charge));
  me.gi = clampGi(me.gi - spent);
  me.charge = 0;
  enter(me, 'strike');
  const left = me.gi;
  const regret = left < RESERVE - 1e-6;
  const reserve = !regret && left <= GRIP && cx.has('hangryong');
  if (foe.state === 'empty') return finalTouch(cx, { spent, regret, reserve });

  const stance = foe.state;
  const tech = techOf(cx, spent, stance);
  const force = spent * (0.75 + 0.05 * spent) * (reserve ? 1.7 : 1) * tech.force;
  const takes = FOE_TAKES[stance] ?? 1;
  const body = def.hollowBody ? 0.12 : def.takes ?? 1;
  const dealt = foeHurt(cx, force * takes * body, 'strike');
  cx.emit('strike', { spent, left, regret, reserve, dealt, stance, tech: tech.id, combo: me.combo, blocked: stance === 'idle' || Boolean(def.hollowBody) });
  if (stance === 'open' && def.goal === 'endure') s.timeLeft = Math.max(0, s.timeLeft - spent * 0.2);
  if (tech.id) s.stats.techs += 1;
  finishTech(cx, tech.id);
  if (stance === 'open' || stance === 'recover') raise(cx, 'strike');
  if (reserve) {
    if (spent >= RESERVE) raise(cx, 'reserve');
    if (spent >= RESERVE) s.stats.reserve += 1;
    me.ward = ME.wardTime;
    if (stance === 'windup' && spent >= 4) interruptFoe(cx, 'reserve');
  }
  if (regret) fallToRegret(cx);
}

function fallToRegret(cx) {
  enter(cx.s.me, 'regret');
  cx.s.stats.regrets += 1;
  cx.emit('regret');
}

// 사가라의 전부를 받은 뒤, 셋을 남긴 한 푼만이 닿는다
function finalTouch(cx, { spent, regret, reserve }) {
  const { s } = cx;
  cx.emit('strike', { spent, left: s.me.gi, regret, reserve, dealt: 0, stance: 'empty', blocked: !reserve });
  if (reserve) { s.stats.reserve += 1; s.foe.hp = 0; return finish(cx, 'win'); }
  if (!regret) return cx.emit('light');
  s.layer = Math.max(0, s.layer - 2);
  Object.assign(s.foe, { state: 'idle', st: 0, wait: 1.6 });
  cx.emit('refill', { layer: s.layer });
  fallToRegret(cx);
}

// ---- 받기
const canGuard = (cx) => cx.has('flow') || cx.has('circle') || cx.has('sky');
const guardKind = (cx) => (cx.has('sky') ? 'sky' : cx.has('circle') ? 'circle' : 'flow');

function startGuard(cx) {
  const { me } = cx.s;
  me.charge = 0; me.ring = null;
  enter(me, 'guard');
  cx.emit('guard', { art: guardKind(cx) });
}

function holdGuard(cx, dt, held) {
  const { me } = cx.s;
  if (me.ring) {
    me.ring.p += dt / ME.ringTime;
    if (me.ring.p > 1 + cx.diff.ring) return tangle(cx);
  }
  if (!held) return releaseGuard(cx);
  if (!me.ring) me.gi = clampGi(me.gi - ME.guardDrain * dt);
}

function releaseGuard(cx) {
  const { me } = cx.s;
  const ring = me.ring;
  me.ring = null;
  enter(me, 'idle');
  if (!ring) return;
  if (ring.p < 1 - cx.diff.ring) {
    me.gi = clampGi(me.gi + 1);
    return cx.emit('flow', { early: true });
  }
  me.gi = clampGi(me.gi + 1.5);
  enter(me, 'strike');
  const takes = (cx.def.returnTakes ?? 1) * (cx.def.hollowBody ? 0.2 : 1);
  const dealt = foeHurt(cx, ring.power * 0.85 * takes, 'return');
  cx.emit('return', { dealt, power: ring.power });
  openFoe(cx, 1.1, 'return');
}

function tangle(cx) {
  const { me } = cx.s;
  me.hp -= me.ring.power * 0.25 * cx.diff.power;
  me.ring = null;
  enter(me, 'tangle');
  cx.emit('tangle');
}

// ---- 상대의 공격이 닿는 순간. foe.js가 부른다
export function takeHit(cx, move, last) {
  const { me } = cx.s;
  if (me.state === 'dodge' && !move.ocean && me.st <= safeTime(cx, move)) return evade(cx, move, last);
  if (me.state === 'guard') return receive(cx, move, last);
  if (me.ward > 0 && me.state !== 'regret') return wardOff(cx, move);
  wound(cx, move, me.state === 'dodge' && move.ocean ? 0.75 : 1);
}

// 발이 땅을 떠나 있는 시간
const safeTime = (cx, move) => (move.type === 'sweep' && !move.blade ? cx.diff.sweepSafe : cx.diff.safe);

function evade(cx, move, last) {
  const { s } = cx;
  const { me } = s;
  me.evaded = true;
  me.taps = 0;
  const eager = me.eager && !cx.diff.keep; // 미리 눌러 둔 발은 몸만 구한다. 틈은 때를 맞춘 사람의 것
  const perfect = !eager && me.st <= cx.diff.perfect;
  if (perfect) s.stats.perfect += 1;
  me.gi = clampGi(me.gi + (perfect ? 1 : 0.3));
  raise(cx, perfect ? 'perfect' : 'evade');
  if (last && !eager) giveChance(cx, move.blade ? 'blade' : 'evade');
  if (perfect && s.techs.includes('step')) me.hp = Math.min(ME.hp, me.hp + 3);
  s.foe.dodged += perfect ? 1 : eager ? 0.2 : 0.5;
  cx.emit('evade', { perfect, move: move.type });
  if (last && s.foe.dodged >= move.hits.length * cx.diff.opens) openFoe(cx, move.allIn ? 2.4 : 1.35, 'dodge');
}

function wardOff(cx, move) {
  const { me } = cx.s;
  me.ward = 0;
  wound(cx, move, 0.25, true);
  const dealt = foeHurt(cx, RESERVE * 1.6 * (cx.def.hollowBody ? 0.2 : 1), 'ward');
  cx.emit('ward', { dealt });
}

function receive(cx, move, last) {
  const art = guardKind(cx);
  const { me } = cx.s;
  const fresh = (me.st <= cx.diff.fresh || me.received > 0) && me.gi >= RESERVE - 0.5;
  if (art !== 'sky' && (move.type === 'pull' || move.blade)) {
    me.ring = null;
    cx.emit('broken', { move: move.type, blade: Boolean(move.blade) });
    return wound(cx, move, 1.1);
  }
  cx.s.stats.received += 1;
  me.received = last ? 0 : 1;
  if (art === 'flow') receiveFlow(cx, move, fresh, last);
  if (art === 'circle') receiveCircle(cx, move, fresh);
  if (art === 'sky') receiveSky(cx, move, fresh, last);
  if (fresh) { raise(cx, 'receive'); if (last && art !== 'circle') giveChance(cx, 'flow'); }
  awaken(cx);
}

function chip(cx, move, ratio) {
  const loss = move.power * cx.diff.power * ratio;
  cx.s.me.hp -= loss;
  return loss;
}

function receiveFlow(cx, move, fresh, last) {
  const { me } = cx.s;
  const hurt = chip(cx, move, fresh ? 0.15 : 0.5);
  if (fresh) me.gi = clampGi(me.gi + move.power * 0.1);
  cx.emit('receive', { art: 'flow', fresh, hurt, power: move.power });
  if (fresh && last && move.type === 'palm' && !move.ocean) openFoe(cx, 1.5, 'flow');
}

function receiveCircle(cx, move, fresh) {
  const { me } = cx.s;
  const hurt = chip(cx, move, fresh ? 0 : 0.35);
  const power = move.power * (fresh ? 1 : 0.5);
  me.ring = me.ring ? { p: Math.min(me.ring.p, 0.55), power: me.ring.power + power } : { p: 0, power };
  cx.emit('receive', { art: 'circle', fresh, hurt, power });
}

function receiveSky(cx, move, fresh, last) {
  const { me } = cx.s;
  const hurt = chip(cx, move, fresh ? 0 : 0.35);
  me.gi = clampGi(me.gi + (fresh ? 1.3 : 0.2));
  me.sky = Math.min(1, me.sky + (fresh ? 0.1 : 0.04));
  const drained = cx.def.goal === 'layers' ? 0 : foeHurt(cx, move.power * (0.3 + 0.35 * me.sky) * (fresh ? 1 : 0.5), 'sky');
  cx.emit('receive', { art: 'sky', fresh, hurt, power: move.power, drained, sky: me.sky });
  if (move.type === 'pull' && fresh) openFoe(cx, 1.6, 'sky');
  else if (last && fresh && move.type === 'palm' && !move.ocean) openFoe(cx, 0.8, 'sky');
}

function awaken(cx) {
  const { s, def } = cx;
  if (!def.awaken || cx.has(def.awaken.art) || s.stats.received < def.awaken.after) return;
  s.arts = [...s.arts, def.awaken.art];
  s.techs = techsFor(s.chapter, s.arts);
  s.me.ring = null;
  cx.emit('awaken', { art: def.awaken.art });
}

function wound(cx, move, ratio, warded = false) {
  const { s } = cx;
  const { me } = s;
  const exposed = me.state === 'regret' ? 1.25 : 1;
  const hurt = chip(cx, move, ratio * exposed);
  if (move.type === 'pull') me.gi = clampGi(me.gi - 2.5);
  if (warded) return;
  s.stats.hitsTaken += 1;
  me.charge = 0; me.ring = null; me.received = 0;
  if (me.state !== 'regret') enter(me, 'hurt');
  cx.emit('hurt', { hurt, move: move.type });
}
