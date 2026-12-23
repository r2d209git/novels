import test from 'node:test';
import assert from 'node:assert/strict';
import { createArchery, flightMs, hoofBob, markOf, scoreArchery, stepArchery, windDrift } from '../js/mini/archery-logic.js';
import { play, seeds, winRate } from './mini-bots.js';

// error: 겨눔 오차(가상 px), hold: 당기고 있는 시간, sense: 바람을 얼마나 헤아리는가
const archer = ({ error, hold, sense }) => {
  let off = null;
  return (s, rng) => {
    const g = s.targets.filter((x) => (x.mode === 'ride' && x.x > 10) || x.mode === 'up').sort((a, b) => b.x - a.x)[0];
    if (!g || s.arrows.length) return {};
    if (!off) off = { x: rng.range(-error, error), y: rng.range(-error, error) };
    const later = { ...g, x: g.x + (g.v ?? (g.stage === 2 ? -480 / (s.tune.limit * 0.62) : 0)) * flightMs(g.z) };
    const m = markOf(later);
    if (s.draw && s.draw.held > hold && (s.level === 1 || s.round < 6 || Math.abs(hoofBob(s.t)) < 8)) { off = null; return {}; }
    return { draw: { x: m.x - windDrift(s.wind, g.z) * sense + off.x, y: m.y + off.y } };
  };
};
const run = (cfg, hand) => play(createArchery(cfg), stepArchery, archer(hand), { seed: cfg.seed });

test('활: 쏘지 않으면 진다', () => {
  for (const level of [1, 2]) assert.equal(play(createArchery({ level }), stepArchery, () => ({})).s.result, 'lose');
});

test('활: 보통 손은 1~3판 안에 이기고 쉬움은 너그럽다. 한 판은 20~90초', () => {
  for (const level of [1, 2]) {
    const human = { error: 20, hold: 900, sense: 0.5 };
    const rate = (difficulty, hand) => {
      const runs = seeds(40).map((seed) => run({ level, difficulty, seed }, hand));
      runs.forEach((r) => assert.ok(r.ms > 15000 && r.ms < 100000, `${r.ms}`));
      return winRate(runs);
    };
    const normal = rate('normal', human);
    const easy = rate('easy', { ...human, error: 32, sense: 0 });
    assert.ok(normal >= 0.55, `${level}단 보통 ${normal}`);
    assert.ok(easy >= 0.9, `${level}단 쉬움 ${easy}`);
  }
});

test('활: 덜 당기고 놓으면 화살이 나가지 않는다', () => {
  let s = createArchery({});
  s = stepArchery(s, 16, { draw: { x: 200, y: 300 } }).state;
  const out = stepArchery(s, 16, {});
  assert.equal(out.state.arrows.length, 0);
  assert.equal(out.events[0].type, 'slack');
});

test('활: 사람 몸에 닿는 화살은 비껴가고 맞힌 것으로 세지 않는다', () => {
  const rider = { id: 1, type: 'rider', kind: 'flag', z: 0.4, x: 200, v: 0, mode: 'ride', modeT: 0 };
  const k = 0.83;
  const s = { ...createArchery({}), wind: 0, windAt: 1e9, spawnAt: 1e9, targets: [rider],
    arrows: [{ id: 9, x: 200, y: 420 - 72 * k, wind: 0, age: flightMs(0.4) - 5, seen: [] }] };
  const out = stepArchery(s, 16, {});
  assert.ok(out.events.some((e) => e.type === 'graze'));
  assert.equal(out.state.hits, 0);
  assert.equal(out.state.targets[0].mode, 'ride');
});

test('활: 나담은 아홉 발이고 점수는 0~100', () => {
  const { s } = run({ level: 2, seed: 3 }, { error: 4, hold: 700, sense: 1 });
  assert.equal(s.marks.length, 9);
  assert.equal(s.result, 'win');
  assert.ok(scoreArchery(s) > 60 && scoreArchery(s) <= 100);
});
