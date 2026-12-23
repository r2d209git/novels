import test from 'node:test';
import assert from 'node:assert/strict';
import { createBuh, isApexNow, isCatchable, scoreBuh, stepBuh } from '../js/mini/buh-logic.js';
import { LEVELS, play, seeds, winRate } from './mini-bots.js';

// lag: 무게를 느끼고 따라가기까지, pullAt: 틈이 열린 뒤 당기기까지
const wrestler = ({ lag, pullAt, miss }) => {
  const past = [];
  let isMissing = false;
  return (s, rng) => {
    past.push(s.weight);
    const felt = past[Math.max(0, past.length - 1 - Math.round(lag / 16))];
    if (s.pt < 17) isMissing = rng() < miss;
    const isPull = !isMissing && ((s.phase === 'gap' && s.pt > pullAt) || (isApexNow(s) && s.pt > 1500 + pullAt));
    const isFollowing = s.phase === 'shift' || s.phase === 'gap';
    return { lean: isFollowing ? felt : 0, held: isFollowing, pull: isPull, press: isCatchable(s) && s.pt > 1300 };
  };
};
const run = (cfg, hand) => play(createBuh(cfg), stepBuh, wrestler(hand), { seed: cfg.seed });

test('부흐: 아무것도 하지 않거나 거슬러 버티면 진다', () => {
  assert.equal(play(createBuh({}), stepBuh, () => ({})).s.result, 'lose');
  assert.equal(play(createBuh({}), stepBuh, (s) => ({ lean: -s.weight, held: true })).s.result, 'lose');
});

test('부흐: 늦고 가끔 놓치는 손도 보통에서 대체로 이긴다', () => {
  const human = { lag: 320, pullAt: 380, miss: 0.2 };
  const rate = (difficulty) => winRate(seeds(40).map((seed) => run({ difficulty, seed }, human)));
  assert.ok(rate('normal') >= 0.7, `보통 ${rate('normal')}`);
  assert.ok(rate('easy') >= 0.95, `쉬움 ${rate('easy')}`);
});

test('부흐: 끝까지 하면 머리를 받치고, 한 판은 28~70초', () => {
  for (const difficulty of LEVELS) {
    const { s, log, ms } = run({ difficulty, seed: 2 }, { lag: 150, pullAt: 200, miss: 0 });
    assert.equal(s.result, 'win');
    assert.ok(s.isCradled);
    assert.ok(ms > 28000 && ms < 70000, `${difficulty} ${ms}`);
    assert.deepEqual(['pour', 'throw', 'cradle'].map((t) => log.some((e) => e.type === t)), [true, true, true]);
  }
});

test('부흐: 틈이 아닐 때 당기면 제 힘에 흔들린다. 머리를 못 받치면 점수가 낮다', () => {
  const s = { ...createBuh({}), phase: 'shift', pt: 100 };
  assert.ok(stepBuh(s, 16, { pull: true }).state.balance < 100);
  const won = { ...createBuh({}), result: 'win' };
  assert.ok(scoreBuh({ ...won, isCradled: true }) > scoreBuh(won));
});
