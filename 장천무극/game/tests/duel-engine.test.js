import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createDuel, cueOf, step } from '../js/duel/engine.js';
import { FOES } from '../js/duel/foes.js';
import { DIFFICULTY, ME, MOVES, RESERVE } from '../js/duel/rules.js';
import { play } from './duel-sim.js';

const DT = 10;
function drive(state, seconds, input = {}) {
  const events = [];
  let s = state;
  for (let i = 0; i < Math.round(seconds * 1000 / DT); i++) {
    const r = step(s, DT, typeof input === 'function' ? input(s, i) : input);
    s = r.state; events.push(...r.events);
  }
  return { s, events, types: events.map((e) => e.type) };
}
// 상대를 가만히 세워 둔다
const still = (s) => ({ ...s, foe: { ...s.foe, state: 'idle', st: 0, wait: 999, next: null } });
const make = (foe, arts, more = {}) => still(createDuel({ foe, arts, seed: 5, ...more }));
// 정한 공격이 seconds 뒤에 닿게 한다
function incoming(s, id, seconds) {
  const m = MOVES[id];
  const hits = m.hits.map((h) => h - m.hits[0] + 2);
  return { ...s, foe: { ...s.foe, state: 'windup', st: 2 - seconds, wait: 0, move: { ...m, id, hits, fake: null }, done: 0, marked: 0, dodged: 0, faked: false } };
}
const spend = (s, until) => {
  let cur = s, all = [];
  while (cur.me.gi - cur.me.charge > until) { const r = step(cur, DT, { strike: true }); cur = r.state; all.push(...r.events); }
  const r = step(cur, DT, {});
  return { s: r.state, events: [...all, ...r.events] };
};
const find = (events, type) => events.find((e) => e.type === type);

test('기는 저절로 차오르되 열을 넘지 않는다', () => {
  const s = make('orak2'); s.me.gi = 2;
  assert.ok(drive(s, 1).s.me.gi > 3);
  assert.equal(drive(s, 20).s.me.gi, 10);
});
test('셋을 남기면 유회: 같은 힘보다 크게 닿고 셋이 몸을 지킨다', () => {
  const s = make('orak2');
  const good = spend(s, 3.5), plain = spend(s, 4.5);
  const a = find(good.events, 'strike'), b = find(plain.events, 'strike');
  assert.equal(a.reserve, true); assert.equal(b.reserve, false);
  assert.ok(a.dealt > b.dealt * 1.5);
  assert.equal(good.s.stats.reserve, 1); assert.ok(good.s.me.ward > 0);
});
test('셋 미만이면 회: 몸이 비고 기가 돌아오지 않는다', () => {
  const { s, events } = spend(make('orak2'), 1);
  assert.ok(find(events, 'regret')); assert.equal(s.me.state, 'regret');
  const later = drive(s, ME.regretTime - 0.1, { dodge: true, strike: true });
  assert.equal(later.s.me.state, 'regret');
  assert.ok(Math.abs(later.s.me.gi - s.me.gi) < 1e-9);
  assert.ok(drive(s, ME.regretTime + 0.2).s.me.state === 'idle');
});
test('다 쏟은 열보다 셋을 남긴 일곱이 낫다', () => {
  const seven = find(spend(make('orak2'), 3.2).events, 'strike');
  const ten = find(spend(make('orak2'), 0.05).events, 'strike');
  assert.ok(seven.dealt >= ten.dealt * 0.95);
});
test('항룡유회를 배우기 전에는 덤이 없고 회만 있다', () => {
  const { events, s } = spend(make('assassin', ['soyo']), 3.4);
  assert.equal(find(events, 'strike').reserve, false); assert.equal(s.me.ward, 0);
  assert.ok(find(spend(make('assassin', ['soyo']), 1).events, 'regret'));
});
test('넷에서 셋 사이에서는 기가 천천히 나간다', () => {
  const s = make('orak2');
  let cur = s, inGrip = 0;
  for (let i = 0; i < 300; i++) { cur = step(cur, DT, { strike: true }).state; const r = cur.me.gi - cur.me.charge; if (r <= 4 && r > 3) inGrip += DT; }
  assert.ok(inGrip >= 780 && inGrip <= 900, String(inGrip));
});
test('때맞춰 비키면 다치지 않고 틈이 열린다', () => {
  const s = incoming(make('orak2'), 'thrust', 0.12);
  const r = drive(s, 0.3, (_, i) => ({ dodge: i === 0 }));
  assert.equal(find(r.events, 'evade').perfect, true);
  assert.equal(r.s.foe.state, 'open'); assert.equal(r.s.me.hp, 100); assert.equal(r.s.stats.perfect, 1);
});
test('매섭게: 너무 일찍 비키면 헛걸음이 되어 맞는다', () => {
  const r = drive(incoming(make('orak2', undefined, { difficulty: 'hard' }), 'thrust', 0.6), 0.8, (_, i) => ({ dodge: i === 0 }));
  assert.ok(find(r.events, 'hurt'));
});
test('보통: 금빛이 켜진 동안에는 언제 눌러도 비킨다', () => {
  for (const id of ['thrust', 'sweep', 'cleave', 'dive']) for (let d = 0.02; d < DIFFICULTY.normal.lead; d += 0.03) {
    const r = drive(incoming(make('orak2'), id, d), d + 0.1, (_, i) => ({ dodge: i === 0 }));
    assert.ok(find(r.events, 'evade') && !find(r.events, 'hurt'), `${id} ${d.toFixed(2)}`);
  }
});
test('보통: 빛보다 조금 이르게 누르면 기다렸다가 비키고, 마구 두드리면 봐주지 않는다', () => {
  const early = (taps) => drive(incoming(make('orak2'), 'thrust', 1), 1.2, (_, i) => ({ dodge: taps.includes(i) }));
  assert.ok(find(early([5]).events, 'evade'));
  assert.ok(find(early([0, 8, 16, 24]).events, 'hurt'));
});
test('느려진 상대에게도 금빛의 약속은 지켜진다', () => {
  const s = incoming(make('orak2'), 'thrust', 0.55); s.slow = 5;
  assert.ok(find(drive(s, 1.3, (_, i) => ({ dodge: i === 0 })).events, 'evade'));
});
test('순하게: 치기를 아무리 눌러도 셋은 남는다', () => {
  const r = drive(make('orak2', undefined, { difficulty: 'easy' }), 4, { strike: true });
  assert.ok(r.s.me.gi - r.s.me.charge >= RESERVE - 1e-9); assert.ok(!find(r.events, 'regret'));
});
test('지금 누를 단추를 알려 준다', () => {
  assert.equal(cueOf(incoming(make('orak2'), 'thrust', 0.3)).act, 'dodge');
  assert.equal(cueOf(incoming(make('orak2'), 'thrust', 1)).act, null);
  assert.equal(cueOf(incoming(make('sagara1'), 'sea1', 0.3)).act, 'guard');
  const open = make('orak2'); open.foe.state = 'open';
  assert.equal(cueOf(open).act, 'strike');
  const holding = make('sagara1'); holding.me.state = 'guard';
  assert.equal(cueOf(holding).act, 'let:guard');
});
test('매섭게: 쓸기는 비키기 더 어렵다', () => {
  const at = (id, d) => drive(incoming(make('orak2', undefined, { difficulty: 'hard' }), id, d), 0.6, (_, i) => ({ dodge: i === 0 })).types;
  assert.ok(at('thrust', 0.36).includes('evade')); assert.ok(at('sweep', 0.36).includes('hurt')); assert.ok(at('sweep', 0.12).includes('evade'));
});
test('모으다가 비키면 기를 잃지 않는다', () => {
  const s = drive(make('orak2'), 0.4, { strike: true }).s;
  assert.ok(s.me.charge > 2);
  const r = step(s, DT, { strike: false, dodge: true });
  assert.equal(r.state.me.state, 'dodge'); assert.ok(r.state.me.gi > 9.9); assert.ok(!find(r.events, 'strike'));
});
test('속임은 빛이 없고, 진짜는 빛이 먼저 온다', () => {
  let s = createDuel({ foe: 'orak2', seed: 1 }); s = { ...s, foe: { ...s.foe, wait: 0, next: 'feint' } };
  const { types } = drive(s, 2);
  assert.ok(types.indexOf('feint') >= 0 && types.indexOf('feint') < types.indexOf('glint'));
});
test('흘리기: 피해가 줄고 기가 돌아오며 장력을 쏟은 상대가 열린다', () => {
  const base = incoming(make('hasan'), 'palm', 0.2); base.me.gi = 5;
  const open = drive(base, 0.3), flow = drive(base, 0.3, { guard: true });
  assert.ok(100 - flow.s.me.hp < (100 - open.s.me.hp) * 0.25);
  assert.ok(flow.s.me.gi > 6); assert.equal(flow.s.foe.state, 'open');
});
test('배우지 않은 받기는 나오지 않는다', () => {
  assert.equal(drive(make('orak2', ['soyo', 'hangryong']), 0.2, { guard: true }).s.me.state, 'idle');
});
test('원: 닫힐 때 떼면 되돌아가고, 일찍 떼면 땅으로, 늦으면 엉킨다', () => {
  const run = (hold) => drive(incoming(make('janggunbo'), 'vajra', 0.1), 1.6, (_, i) => ({ guard: i * DT / 1000 < 0.1 + hold }));
  const good = run(ME.ringTime), early = run(0.3), late = run(1.4);
  assert.ok(find(good.events, 'return')); assert.ok(good.s.foe.hp < good.s.foe.maxHp - 10); assert.equal(good.s.me.hp, 100);
  assert.ok(find(early.events, 'flow')); assert.ok(!find(early.events, 'return'));
  assert.ok(find(late.events, 'tangle')); assert.ok(late.s.me.hp < 100);
});
test('당기는 힘은 원을 끊고, 하늘만 받는다', () => {
  const circle = drive(incoming(make('namgung1'), 'pull', 0.2), 0.25, { guard: true });
  assert.ok(find(circle.events, 'broken')); assert.ok(circle.s.me.hp < 90);
  const sky = drive(incoming(make('namgung2'), 'pull', 0.2), 0.3, { guard: true });
  assert.equal(find(sky.events, 'receive').art, 'sky'); assert.equal(sky.s.me.hp, 100); assert.equal(sky.s.foe.state, 'open');
});
test('하늘: 받을수록 넓어지고 상대가 더 많이 빈다', () => {
  let s = make('namgung2'); const drained = [];
  for (let i = 0; i < 4; i++) { s = incoming({ ...s, me: { ...s.me, gi: 8 } }, 'palm', 0.2); const r = drive(s, 0.3, { guard: true }); drained.push(find(r.events, 'receive').drained); s = still(drive(r.s, 0.3).s); }
  assert.ok(drained[3] > drained[0]); assert.ok(s.me.sky > 0.3);
});
test('셋이 없으면 제대로 받지 못한다', () => {
  const s = incoming(make('namgung2'), 'palm', 0.2); s.me.gi = 1;
  assert.equal(find(drive(s, 0.25, { guard: true }).events, 'receive').fresh, false);
});
test('용상반야공은 비켜도 닿는다', () => {
  const r = drive(incoming(make('sagara1'), 'sea1', 0.1), 0.2, (_, i) => ({ dodge: i === 0 }));
  assert.ok(find(r.events, 'hurt'));
});
test('남긴 셋이 다음 공격을 막고 되받는다', () => {
  const s = spend(make('orak2'), 3.5).s;
  const r = drive(incoming(s, 'thrust', 0.1), 0.2);
  assert.ok(find(r.events, 'ward')); assert.ok(!find(r.events, 'hurt')); assert.ok(r.s.me.hp > 95);
});
test('동료는 한 번만 돕고, 저마다 다르게 돕는다', () => {
  const call = (ally, prep = (s) => s) => { const s = prep(make('orak2', undefined, { ally })); return step(s, DT, { ally: true }).state; };
  const hurt = (s) => ({ ...s, me: { ...s.me, hp: 40 } });
  assert.ok(call('soso', hurt).me.hp >= 75);
  assert.ok(call('cheongwan').slow > 4); assert.equal(call('sohye').foe.state, 'open');
  const regret = (s) => ({ ...s, me: { ...s.me, state: 'regret', gi: 0, st: 0 } });
  const a = call('aisha', regret); assert.equal(a.me.state, 'idle'); assert.ok(a.me.gi >= RESERVE);
  const windup = call('arana', (s) => incoming(s, 'palm', 0.5)); assert.equal(windup.foe.state, 'open');
  const twice = step(call('soso', hurt), DT, { ally: true }); assert.ok(!find(twice.events, 'ally'));
});
test('버티기는 시간이 다하면 이긴다', () => {
  const s = { ...make('orak1'), timeLeft: 0.05 };
  assert.equal(drive(s, 0.1).s.over.result, 'win');
});
test('남궁벽 첫 싸움은 누가 해도 구음백골조에서 진다', () => {
  for (const bot of ['expert', 'average', 'novice', 'masher', 'idler']) for (const seed of [1, 2, 3]) {
    const r = play({ foe: 'namgung1', bot, seed });
    assert.equal(r.result, 'lose'); assert.equal(r.state.over.scripted, true); assert.ok(r.seen.shatter); assert.ok(r.state.foe.pulls >= 1);
  }
});
test('폭포 아래에서 세 번 받으면 하늘이 열린다', () => {
  let s = make('singjo');
  for (let i = 0; i < 3; i++) s = still(drive(incoming({ ...s, me: { ...s.me, gi: 9 } }, 'wing', 0.2), 1.4, (_, k) => ({ guard: k < 100 })).s);
  assert.ok(s.arts.includes('sky'));
});
test('열두 층 뒤에는 셋을 남긴 한 푼만이 끝낸다', () => {
  const base = make('sagara2'); base.layer = 12; base.foe.state = 'empty';
  assert.equal(spend(base, 3.5).s.over.result, 'win'); assert.equal(spend(base, 3.5).s.over.gather, true);
  const all = spend(base, 0.05).s; assert.equal(all.over, null); assert.equal(all.layer, 10);
  assert.equal(spend(base, 7).s.over, null);
});
test('금 소리는 박자 위에 떨어진다', () => {
  const { events } = drive(createDuel({ foe: 'hajokdo', seed: 3 }), 12, { });
  const t = events.filter((e) => e.type === 'swing' || e.type === 'hollow').map((e) => e.t);
  assert.ok(t.length > 5);
  for (const x of t) { const off = ((x * DIFFICULTY.normal.tempo + 0.3) % 0.6) - 0.3; assert.ok(Math.abs(off) < 0.05 || Math.abs(Math.abs(off) - 0.15) < 0.05 || Math.abs(off) < 0.18, String(off)); }
});
test('같은 씨앗, 같은 손이면 같은 결투이고 옛 상태를 건드리지 않는다', () => {
  const a = play({ foe: 'hasan', seed: 9 }), b = play({ foe: 'hasan', seed: 9 });
  assert.deepEqual(a.state, b.state);
  const s = createDuel({ foe: 'hasan', seed: 2 }); const copy = structuredClone(s);
  step(s, 500, { strike: true, dodge: true, guard: true }); assert.deepEqual(s, copy);
  assert.equal(step(s, 0, {}).state.t, 0);
});
test('프레임 길이가 달라도 결과가 크게 다르지 않다', () => {
  const a = drive(createDuel({ foe: 'orak2', seed: 4 }), 6).s;
  let b = createDuel({ foe: 'orak2', seed: 4 }); for (let i = 0; i < 120; i++) b = step(b, 50).state;
  assert.ok(Math.abs(a.me.hp - b.me.hp) < 1);
});
test('모든 상대가 코어가 읽는 항목을 갖춘다', () => {
  assert.deepEqual(Object.keys(FOES), ['jinsam', 'sohye', 'orak1', 'assassin', 'orak2', 'hasan', 'sagara1', 'janggunbo', 'namgung1', 'singjo', 'namgung2', 'hajokdo', 'sagara2']);
  for (const [id, f] of Object.entries(FOES)) {
    for (const key of ['name', 'title', 'hint', 'bg', 'who']) assert.ok(f[key], `${id}.${key}`);
    for (const p of f.phases) for (const m of Object.keys(p.moves)) assert.ok(MOVES[m], `${id}:${m}`);
  }
  assert.throws(() => createDuel({ foe: 'nobody' }));
});
