import test from 'node:test';
import assert from 'node:assert/strict';
import { newState, applyChoice, recordBattle, addItem, topHeart, closest, MAX_BOND } from '../js/core/state.js';
import { startCursor, advance, takeOption, takeBranch } from '../js/core/reader.js';

const chapter = {
  id: 'x', start: 'a',
  scenes: {
    a: { next: 'b', steps: [
      { t: 'narr', text: '1' },
      { t: 'choice', options: [
        { text: 'p', heart: 'in', steps: [{ t: 'narr', text: 'p1' }] },
        { text: 'q', heart: 'ji', goto: 'c', steps: [{ t: 'narr', text: 'q1' }] },
        { text: 'r', heart: 'yong' },
      ] },
      { t: 'if', flag: 'f', then: [{ t: 'narr', text: 'yes' }] },
      { t: 'narr', text: '2' },
    ] },
    b: { steps: [{ t: 'narr', text: 'b' }] },
    c: { next: 'end', steps: [{ t: 'narr', text: 'c' }] },
  },
};

function walk(pick, flags = {}) {
  const seen = [];
  let cur = startCursor('a');
  for (let n = 0; n < 50; n += 1) {
    const r = advance(chapter, cur);
    if (r.end) return seen;
    // 저장과 복원을 거쳐도 같은 길을 걸어야 한다
    cur = JSON.parse(JSON.stringify(r.cursor));
    if (r.step.t === 'choice') cur = takeOption(cur, r.path, pick, r.step.options[pick]);
    else if (r.step.t === 'if') cur = takeBranch(cur, r.path, !!flags[r.step.flag]);
    else seen.push(r.step.text);
  }
  throw new Error('끝나지 않는 각본');
}

test('선택의 반응을 읽고 본래 줄기로 돌아온다', () => {
  assert.deepEqual(walk(0), ['1', 'p1', '2', 'b']);
});
test('goto 선택은 반응 뒤 다른 장면으로 간다', () => {
  assert.deepEqual(walk(1), ['1', 'q1', 'c']);
});
test('반응이 없는 선택과 표식 분기', () => {
  assert.deepEqual(walk(2, { f: true }), ['1', 'yes', '2', 'b']);
});
test('없는 장면은 분명한 오류를 낸다', () => {
  assert.throws(() => advance(chapter, startCursor('zzz')), /없는 장면/);
});
test('상태는 바뀌지 않고 새로 만들어진다', () => {
  const s = Object.freeze(newState());
  const s2 = applyChoice(s, { heart: 'ji', bond: { soso: 99, nobody: 3 }, flag: 'g' });
  assert.equal(s.heart.ji, 0);
  assert.equal(s2.heart.ji, 1);
  assert.equal(s2.bond.soso, MAX_BOND);
  assert.equal('nobody' in s2.bond, false);
  assert.equal(s2.flags.g, true);
  assert.deepEqual(addItem(addItem(s, 'bow'), 'bow').items, ['bow']);
});
test('싸움 기록과 마음의 갈래', () => {
  const s = recordBattle(newState(), 'win', { perfect: 2, reserve: 3 });
  assert.equal(s.flags.lastWin, true);
  assert.equal(s.tally.reserve, 3);
  assert.equal(recordBattle(s, 'skip').flags.lastWin, false);
  assert.equal(topHeart(applyChoice(s, { heart: 'yong' })), 'yong');
  assert.equal(closest(s), 'soso');
});
