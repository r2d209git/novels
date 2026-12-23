import test from 'node:test';
import assert from 'node:assert/strict';
import { survey } from './duel-sim.js';
import { FOES, foeFor } from '../js/duel/foes.js';

const CIRCLE = ['soyo', 'hangryong', 'read', 'flow', 'circle'];
const SKY = [...CIRCLE, 'sky'];

test('처음 만난 상대는 그대로이고, 배울수록 자란다', () => {
  assert.equal(foeFor('jinsam', []), FOES.jinsam); assert.equal(foeFor('sohye', ['soyo']), FOES.sohye);
  assert.ok(foeFor('jinsam', SKY).hp > foeFor('jinsam', CIRCLE).hp && foeFor('jinsam', CIRCLE).hp > FOES.jinsam.hp);
  assert.notEqual(foeFor('sohye', SKY).phases, FOES.sohye.phases);
  assert.equal(foeFor('hasan', SKY), FOES.hasan);
});
for (const foe of ['jinsam', 'sohye']) for (const arts of [CIRCLE, SKY]) {
  test(`${foe}, 무공 ${arts.length}가지로 다시 만나면 25~45초`, () => {
    const novice = survey({ foe, arts, bot: 'novice' }, 100); const average = survey({ foe, arts, bot: 'average' }, 100);
    assert.ok(novice.win >= 0.6, `novice ${novice.win}`); assert.ok(average.win >= 0.9, `average ${average.win}`);
    assert.ok(average.median >= 25 && average.median <= 45, String(average.median));
  });
}
