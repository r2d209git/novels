// 봇 승률 검사. 파일을 셋으로 나누어 node --test가 동시에 돌린다 (시험 파일이 아님)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { survey } from './duel-sim.js';
import { FOES } from '../js/duel/foes.js';

const N = 100;
/** 첫 대련: 누구나 이기고 25~35초. 그래도 가만히 있으면 진다 */
export function checkFirst(foe) {
  test(`${foe}: 아주 쉬운 첫 싸움`, () => {
    const novice = survey({ foe, bot: 'novice' }, N), average = survey({ foe, bot: 'average' }, N);
    assert.ok(novice.win >= 0.95, `novice ${novice.win}`); assert.equal(average.win, 1);
    assert.ok(average.median >= 25 && average.median <= 35, String(average.median));
    assert.ok(survey({ foe, bot: 'novice', difficulty: 'easy' }, N).win >= 0.98);
    assert.equal(survey({ foe, bot: 'idler' }, 20).win, 0);
  });
}
export function checkBalance(foes) {
  for (const foe of foes) {
    const rate = (bot, difficulty) => survey({ foe, bot, difficulty }, N);
    if (FOES[foe].goal === 'scripted') {
      test(`${foe}: 필패, 25~70초`, () => {
        const r = rate('average', 'normal');
        assert.equal(r.win, 0); assert.equal(r.timeouts, 0); assert.ok(r.median >= 25 && r.median <= 70, String(r.median));
      });
      continue;
    }
    test(`${foe}: 보통, 처음 하는 손도 세 번 안에 이긴다`, () => {
      const novice = rate('novice', 'normal'), average = rate('average', 'normal'), expert = rate('expert', 'normal');
      assert.ok(1 - (1 - novice.win) ** 3 >= 0.85, `novice ${novice.win}`);
      assert.ok(average.win >= 0.75, `average ${average.win}`);
      assert.ok(expert.win >= 0.93, `expert ${expert.win}`);
      assert.ok(average.median >= 30 && average.p90 <= 100, `${average.median} ${average.p90}`);
    });
    test(`${foe}: 쉬움은 너그럽고 어려움은 맵다`, () => {
      assert.ok(rate('novice', 'easy').win >= 0.9);
      const hard = rate('novice', 'hard').win;
      assert.ok(hard < rate('novice', 'normal').win, `hard ${hard}`);
      assert.ok(rate('expert', 'hard').win >= 0.8);
    });
    test(`${foe}: 가만히 있으면 지고, 매섭게에서는 두드리기가 통하지 않는다`, () => {
      assert.equal(rate('idler', 'normal').win, 0);
      assert.ok(rate('masher', 'hard').win <= 0.4);
    });
  }
}
