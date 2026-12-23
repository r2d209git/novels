import test from 'node:test';
import assert from 'node:assert/strict';
import { ALLEYS, createEvac, isExposed, isLit, neighbors, scoreEvac, stepEvac, stepsToGate } from '../js/mini/evac-logic.js';
import { LEVELS, play } from './mini-bots.js';

/** 앞을 내다보고 안전할 때만 다음 등불을 켠다. every: 생각하는 간격(ms) */
const guide = ({ every }) => {
  let wait = 0;
  const isSafe = (s0, tap) => {
    let s = stepEvac(s0, 50, { tap }).state;
    for (let i = 0; i < 70; i += 1) {
      const out = stepEvac(s, 50);
      if (out.events.some((e) => e.type === 'caught' || e.type === 'glimpse')) return false;
      if (out.events.some((e) => e.type === 'saved')) return true;
      s = out.state;
    }
    return true;
  };
  return (s) => {
    wait -= 16;
    if (wait > 0 || s.clearT >= 0) return {};
    wait = every;
    const alley = ALLEYS[s.index];
    const steps = stepsToGate(alley);
    const lit = s.lamps.find((l) => s.groups.some((g) => g.to === null && g.mode === 'wait' && g.node === l.node));
    if (lit) return { tap: lit.node };
    for (const g of s.groups.filter((x) => x.mode === 'wait' && x.to === null && x.panic <= 0)) {
      const next = neighbors(alley, g.node).filter((n) => !isLit(s, n)).sort((a, b) => steps[a] - steps[b]);
      const tap = next.find((n) => steps[n] <= steps[g.node] && isSafe(s, n));
      if (tap !== undefined) return { tap };
    }
    return {};
  };
};

test('피난: 모든 골목은 출발지에서 수문까지 이어지고 순찰길은 실제 골목이다', () => {
  ALLEYS.forEach((alley) => {
    assert.ok(stepsToGate(alley).every(Number.isFinite), alley.id);
    alley.patrols.forEach((route) => route.slice(1).forEach((n, i) => assert.ok(neighbors(alley, route[i]).includes(n), `${alley.id} ${route[i]}-${n}`)));
    alley.nodes.forEach(([x, y], i) => alley.nodes.slice(i + 1).forEach(([a, b]) => assert.ok(Math.hypot((x - a) * 3.1, (y - b) * 3.1) >= 44)));
  });
});

test('피난: 때를 보아 켜고 끄면 세 골목을 모두 빼낸다', () => {
  for (const difficulty of LEVELS) {
    const { s, log, ms } = play(createEvac({ difficulty }), stepEvac, guide({ every: 450 }));
    assert.equal(s.result, 'win', `${difficulty} 골목 ${s.index} 들킴 ${s.alarms} ${ms}ms`);
    assert.equal(log.filter((e) => e.type === 'saved').length, 5);
    assert.ok(scoreEvac(s) >= 50);
  }
});

test('피난: 아무것도 켜지 않으면 달이 기울어 진다', () => {
  assert.equal(play(createEvac({}), stepEvac, () => ({})).s.result, 'lose');
});

test('피난: 꺼진 자리에 멈춘 사람은 보이지 않고, 등불은 정해진 수만 켜진다', () => {
  const s0 = createEvac({});
  const g = { ...s0.groups[0], node: 2, mode: 'wait', to: null };
  assert.equal(isExposed(s0, g), false);
  assert.equal(isExposed({ ...s0, lamps: [{ node: 2, at: 0 }] }, g), true);
  const s = [0, 1, 7].reduce((acc, tap) => stepEvac(acc, 16, { tap }).state, s0);
  assert.equal(s.lamps.length, 2);
  assert.equal(stepEvac(s, 16, { tap: 7 }).state.lamps.length, 1);
});
