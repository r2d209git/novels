import test from 'node:test';
import assert from 'node:assert/strict';
import { MEMORIES, createDive, guideRadius, isNothing, scoreDive, stepDive } from '../js/mini/dive-logic.js';
import { LEVELS, play, seeds, winRate } from './mini-bots.js';

// late: 원이 꺾인 뒤 손이 따라가기까지의 평균 늦음(ms)과 흔들림
const breather = ({ late, shake, keepAt = 3.4 }) => {
  let last = 0; let rising = false; let turnT = 0; let held = false; let delay = 0; let restless = 0;
  return (s, rng) => {
    if (s.level === 1 && s.phase !== 'breath') {
      if (s.phase === 'reach') held = s.pt > 2300;
      else if (s.phase === 'grip') held = s.qi > keepAt;
      else held = false;
      return { held };
    }
    if (isNothing(s)) { restless += 16; held = false; return { held }; }
    if (s.phase !== 'breath') { held = false; return { held }; }
    const r = guideRadius(s);
    const nowRising = r > last + 1e-6;
    if (nowRising !== rising) { rising = nowRising; turnT = 0; delay = late + rng.range(-shake, shake); }
    last = r; turnT += 16;
    if (turnT >= delay) held = rising;
    return { held };
  };
};
const run = (cfg, hand) => play(createDive(cfg), stepDive, breather(hand), { seed: cfg.seed });

test('잠수: 숨을 돌리지 않으면 숨이 다한다', () => {
  assert.equal(play(createDive({ level: 1 }), stepDive, () => ({})).s.result, 'lose');
  assert.equal(play(createDive({ level: 1 }), stepDive, () => ({ held: true })).s.result, 'lose');
});

test('잠수: 어긋나는 손도 보통에서 이기고, 한 판은 30~75초', () => {
  for (const difficulty of LEVELS.slice(0, 2)) {
    const runs = seeds(30).map((seed) => run({ level: 1, difficulty, seed }, { late: 180, shake: 180 }));
    assert.ok(winRate(runs) >= 0.85, `${difficulty} ${winRate(runs)}`);
    runs.forEach((r) => assert.ok(r.ms > 25000 && r.ms < 80000, `${r.ms}`));
  }
});

test('잠수: 칼 앞에서 셋을 남기고 떼면 떠오르고, 다 내주면 놓친다', () => {
  const grip = { ...createDive({ level: 1 }), phase: 'grip', held: true, qi: 3.3 };
  assert.equal(stepDive(grip, 16, { held: false }).state.phase, 'rise');
  assert.equal(stepDive({ ...grip, qi: 7 }, 16, { held: false }).events.at(-1).type, 'early');
  assert.equal(stepDive({ ...grip, qi: 0.01 }, 16, { held: true }).events.at(-1).type, 'taken');
  const greedy = run({ level: 1, difficulty: 'easy', seed: 1 }, { late: 100, shake: 50, keepAt: -1 });
  assert.equal(greedy.s.result, 'lose');
});

test('비우기: 일곱을 놓고 나면 아무것도 하지 않는 것이 답이다', () => {
  const runs = seeds(20).map((seed) => run({ level: 2, seed }, { late: 150, shake: 150 }));
  assert.ok(winRate(runs) >= 0.95);
  assert.equal(runs[0].log.filter((e) => e.type === 'letgo').length, MEMORIES.length);
  runs.forEach((r) => assert.ok(r.ms > 25000 && r.ms < 80000, `${r.ms}`));
});

test('비우기: 끝까지 쥐려 들면 이기지 못한다', () => {
  let n = 0;
  const { s } = play(createDive({ level: 2 }), stepDive, () => ({ held: (n++ % 60) < 30 }));
  assert.equal(s.result, 'lose');
  assert.ok(scoreDive(s) < 41);
  const sky = { ...createDive({ level: 2 }), phase: 'sky', memory: 7, still: 3000 };
  assert.ok(stepDive(sky, 16, { held: true }).state.still < 3000);
});
