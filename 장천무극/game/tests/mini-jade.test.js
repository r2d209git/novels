import test from 'node:test';
import assert from 'node:assert/strict';
import { STAGES, createJade, isHinting, scoreJade, stepJade } from '../js/mini/jade-logic.js';
import { play, seeds, winRate } from './mini-bots.js';

const reader = ({ every, miss }) => {
  let wait = 0;
  return (s, rng) => {
    wait -= 16;
    if (wait > 0 || s.solvedT >= 0) return {};
    wait = every;
    return { touch: rng() < miss ? s.stars.length - 1 : s.linked };
  };
};

test('옥패: 별은 서로 충분히 떨어져 있어 손가락으로 가를 수 있다', () => {
  STAGES.forEach((stage) => {
    const all = [...stage.path, ...stage.decoys];
    all.forEach(([x, y], i) => all.slice(i + 1).forEach(([a, b]) => {
      assert.ok(Math.hypot((x - a) * 280, (y - b) * 300) >= 44, `${stage.id} ${[x, y, a, b]}`);
    }));
  });
});

test('옥패: 차례대로 이으면 세 단계를 풀고 이긴다', () => {
  const { s, log } = play(createJade({}), stepJade, reader({ every: 900, miss: 0 }));
  assert.equal(s.result, 'win');
  assert.equal(log.filter((e) => e.type === 'solved').length, 3);
  assert.ok(scoreJade(s) > 85);
});

test('옥패: 틀리면 물결이 일고 한 별 뒤로 물러나며, 거듭되면 진다', () => {
  let s = stepJade(createJade({}), 16, { touch: 0 }).state;
  const out = stepJade(s, 16, { touch: 5 });
  assert.equal(out.state.linked, 0);
  assert.equal(out.state.ripples, 1);
  assert.equal(play(createJade({}), stepJade, () => ({ touch: 6 })).s.result, 'lose');
  s = play(createJade({}), stepJade, () => ({})).s;
  assert.equal(s.result, 'lose');
});

test('옥패: 가끔 틀리는 손도 이기고, 오래 멈추면 길을 귀띔한다', () => {
  const rate = (difficulty, miss) => winRate(seeds(40).map((seed) => play(createJade({ difficulty }), stepJade, reader({ every: 1500, miss }), { seed })));
  assert.ok(rate('normal', 0.12) >= 0.75, `${rate('normal', 0.12)}`);
  assert.ok(rate('easy', 0.2) >= 0.9, `${rate('easy', 0.2)}`);
  let s = createJade({ difficulty: 'easy' });
  for (let i = 0; i < 300; i += 1) s = stepJade(s, 16).state;
  assert.ok(isHinting(s));
});
