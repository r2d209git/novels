import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createDuel, step } from '../js/duel/engine.js';
import { FOES } from '../js/duel/foes.js';
import { FOE_CHAPTER, TECHS, techsFor, ultOf } from '../js/duel/techs.js';
import { play } from './duel-sim.js';

const DT = 10;
const ALL = ['soyo', 'hangryong', 'read', 'flow', 'circle', 'sky'];
const make = (foe, more = {}) => { const s = createDuel({ foe, seed: 5, ...more }); return { ...s, foe: { ...s.foe, state: 'open', st: 0, wait: 9 } }; };
function drive(state, seconds, input) {
  let s = state; const events = [];
  for (let i = 0; i < Math.round(seconds * 1000 / DT) && !s.over; i++) { const r = step(s, DT, input(s, i)); s = r.state; events.push(...r.events); }
  return { s, events, techs: events.filter((e) => e.type === 'tech').map((e) => e.id) };
}
const jab = (_, i) => ({ strike: i % 32 < 4 });

test('장을 지날수록 기술이 늘고, 절기는 가장 새것이 걸린다', () => {
  for (let ch = 1; ch <= 10; ch++) assert.ok(Object.values(TECHS).some((t) => t.ch === ch), `${ch}장에 새 기술이 없다`);
  const counts = Array.from({ length: 10 }, (_, i) => techsFor(i + 1, ALL).length);
  assert.ok(counts.every((n, i) => i === 0 || n > counts[i - 1]), counts.join());
  assert.equal(ultOf(techsFor(1, [])), 'flour'); assert.equal(ultOf(techsFor(10, ALL)), 'five');
  assert.ok(!techsFor(8, ['soyo']).includes('bowl'));
  assert.deepEqual(Object.keys(FOE_CHAPTER).sort(), Object.keys(FOES).sort());
});
test('짧게 세 번이면 걷어차기, 5장부터는 메치기', () => {
  assert.deepEqual(drive(make('jinsam'), 0.9, jab).techs, ['kick']);
  assert.deepEqual(drive(make('hasan', { chapter: 5 }), 0.9, jab).techs, ['throw']);
});
test('마무리를 되풀이해 상대를 영영 묶어 둘 수 없다', () => {
  const r = drive({ ...make('namgung1'), foe: { ...make('namgung1').foe, wait: 1.3 } }, 12, (s, i) => ({ strike: s.foe.state === 'open' && i % 32 < 4 }));
  assert.ok(r.events.some((e) => e.type === 'windup'));
  for (const bot of ['masher', 'average']) assert.notEqual(play({ foe: 'namgung1', bot }).result, 'timeout');
});
test('비켜 낸 바로 뒤의 치기는 파고들기, 도룡도 앞에서는 칼 안으로', () => {
  const hit = (foe, kind, chapter) => { const s = make(foe, { chapter }); return drive({ ...s, me: { ...s.me, chance: { kind, left: 0.5 } } }, 0.4, jab); };
  assert.deepEqual(hit('assassin', 'evade', 2).techs, ['dash']);
  assert.deepEqual(hit('hasan', 'flow', 4).techs, ['sand']);
  assert.deepEqual(hit('namgung2', 'blade', 9).techs, ['inside']);
});
test('절기는 기세가 차야 나가고, 쓰는 동안 맞지 않으며, 틈을 연다', () => {
  for (const foe of Object.keys(FOES)) {
    const s = make(foe);
    assert.equal(step(s, DT, { ult: true }).state.act, null);
    const r = drive({ ...s, spirit: 1 }, TECHS[ultOf(s.techs)].ult.time + 0.1, (_, i) => ({ ult: i === 0 }));
    assert.equal(r.events.filter((e) => e.type === 'ultHit').length, TECHS[ultOf(s.techs)].ult.hits.length, foe);
    assert.equal(r.s.act, null); assert.equal(r.s.spirit, 0); assert.ok(!r.events.some((e) => e.type === 'hurt'));
    if (!r.s.over) assert.equal(r.s.foe.state, 'open', foe);
  }
});
test('힘겨루기: 두드리면 밀어내고, 가만히 있으면 밀리되 죽지는 않는다', () => {
  const base = make('orak2'); const s = { ...base, clash: { p: 0.45, t: 0 }, foe: { ...base.foe, state: 'clash' }, me: { ...base.me, hp: 3 } };
  const won = drive(s, 3, (_, i) => ({ tap: i % 16 === 0 })), lost = drive(s, 3, () => ({}));
  assert.equal(won.events.find((e) => e.type === 'clashEnd').won, true);
  assert.equal(lost.events.find((e) => e.type === 'clashEnd').won, false); assert.ok(lost.events.every((e) => e.type !== 'over' || e.result !== 'lose') || lost.s.me.hp >= 0);
});
test('폭포에서 하늘을 깨치면 절기도 하늘의 그릇이 된다', () => {
  const { state } = play({ foe: 'singjo', bot: 'expert' });
  assert.ok(state.arts.includes('sky')); assert.equal(ultOf(state.techs), 'bowl');
});
