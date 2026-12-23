import test from 'node:test';
import assert from 'node:assert/strict';
import { buildCourse, createEscape, scoreEscape, stepEscape } from '../js/mini/escape-logic.js';
import { LEVELS, average, play, seeds, winRate } from './mini-bots.js';

// react: 장애물이 닿기 몇 ms 전에야 알아보는가, slip: 못 보고 지나칠 확률
const runner = ({ react, slip }) => {
  const decided = new Map();
  return (s, rng) => {
    const ahead = s.order.slice(s.next).filter((i) => i.at - s.t < react);
    const first = ahead.find((i) => i.kind !== 'lamp');
    if (!first) return {};
    const row = ahead.filter((i) => i.at === first.at);
    if (!decided.has(first.at)) decided.set(first.at, rng() >= slip);
    if (first.kind === 'gust' || !decided.get(first.at)) return {};
    const blocked = new Set(row.map((i) => i.lane));
    if (!blocked.has(s.lane)) return {};
    const free = [0, 1, 2].filter((l) => !blocked.has(l)).sort((a, b) => Math.abs(a - s.lane) - Math.abs(b - s.lane))[0];
    return { move: Math.sign(free - s.lane) };
  };
};
const run = (cfg, hand) => play(createEscape(cfg), stepEscape, hand, { seed: cfg.seed });

test('도주: 어떤 씨앗에서도 정답 길은 막히지 않고 한 칸씩만 바뀐다', () => {
  for (const level of [1, 2]) for (const difficulty of LEVELS) for (const seed of seeds(40)) {
    const { items, path } = buildCourse({ level, difficulty, seed });
    path.forEach((p, i) => {
      if (i) assert.ok(Math.abs(p.lane - path[i - 1].lane) <= 1);
      assert.ok(!items.some((it) => it.at === p.at && it.lane === p.lane && ['rock', 'dagger'].includes(it.kind)));
    });
  }
});

test('도주: 가만히 서 있으면 보통 난이도에서 잡힌다', () => {
  assert.equal(winRate(seeds(30).map((seed) => run({ level: 1, seed }, () => ({})))), 0);
});

test('도주: 보통 사람은 대체로 이기고 쉬움은 거의 다 이긴다. 한 판은 30~70초', () => {
  for (const level of [1, 2]) {
    const rate = (difficulty, slip) => {
      const runs = seeds(40).map((seed) => run({ level, difficulty, seed }, runner({ react: 520, slip })));
      runs.filter((r) => r.s.result === 'win').forEach((r) => assert.ok(r.ms >= 30000 && r.ms <= 70000));
      return winRate(runs);
    };
    assert.ok(rate('normal', 0.12) >= 0.6, `보통 ${rate('normal', 0.12)}`);
    assert.ok(rate('easy', 0.25) >= 0.9, `쉬움 ${rate('easy', 0.25)}`);
  }
});

test('도주: 모래바람은 한 칸을 밀고, 등불 셋은 숨 하나를 돌려준다', () => {
  const base = createEscape({ level: 2 });
  const gust = { ...base, order: [{ id: 0, kind: 'gust', dir: 1, at: 10 }] };
  assert.equal(stepEscape(gust, 16).state.lane, 2);
  const lamps = { ...base, breath: 2, lamps: 2, order: [{ id: 0, kind: 'lamp', lane: 1, at: 10 }] };
  assert.equal(stepEscape(lamps, 16).state.breath, 3);
});

test('도주: 부딪힌 뒤 잠깐은 다시 다치지 않고, 원래 상태는 바뀌지 않는다', () => {
  const base = createEscape({});
  const s0 = Object.freeze({ ...base, order: [{ id: 0, kind: 'rock', lane: 1, at: 10 }, { id: 1, kind: 'rock', lane: 1, at: 20 }] });
  const s1 = stepEscape(s0, 16).state;
  assert.equal(s1.breath, base.breath - 1);
  assert.equal(stepEscape(s1, 16).state.breath, base.breath - 1);
  assert.equal(s0.t, 0);
});

test('도주: 점수는 0~100이고 이기면 지는 것보다 높다', () => {
  const wins = seeds(10).map((seed) => run({ seed }, runner({ react: 700, slip: 0 })));
  const score = average(wins.map((r) => scoreEscape(r.s)));
  assert.ok(score > 70 && score <= 100, `${score}`);
  assert.ok(scoreEscape(run({ seed: 1 }, () => ({})).s) < 41);
});
