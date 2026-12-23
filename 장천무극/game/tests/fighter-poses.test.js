import test from 'node:test';
import assert from 'node:assert/strict';
import { POSES, keysOf, mixKeys, skeleton } from '../js/art/fighter-poses.js';
import { CAST, FIGHTERS } from '../js/art/fighter-cast.js';

const CONTRACT = 'idle ready windup_thrust windup_sweep windup_palm windup_pull windup_dart strike dodge receive turn sky hurt down bow_draw bow_loose run ride wrestle swim'.split(' ');
const TIMES = [0, 0.05, 0.2, 0.45, 1, 3.7, 60];
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const points = (j) => [j.hip, j.chest, j.skull, j.elbow, j.hand, j.elbowFar, j.handFar, j.knee, j.foot, j.kneeFar, j.footFar];

test('계약의 모든 몸짓과 인물이 있다', () => {
  assert.deepEqual([...POSES].sort(), [...CONTRACT].sort());
  FIGHTERS.filter((who) => who !== 'singjo').forEach((who) => assert.ok(CAST[who], who));
});
test('어느 순간에도 관절이 숫자이고 발이 땅을 뚫지 않는다', () => {
  for (const id of POSES) for (const t of TIMES) {
    const j = skeleton(keysOf(id, t));
    points(j).forEach((q) => assert.ok(q.every(Number.isFinite), `${id} ${t}`));
    [j.foot, j.footFar, j.knee, j.kneeFar].forEach((q) => assert.ok(q[1] < 6, `${id} ${t}: ${q[1]}`));
  }
});
test('몸짓 사이를 이을 때 관절이 한 번에 튀지 않는다', () => {
  const a = keysOf('idle', 1); const b = keysOf('windup_palm', 0); let last = points(skeleton(a));
  for (let k = 0.05; k <= 1; k += 0.05) { const now = points(skeleton(mixKeys(a, b, k))); now.forEach((q, i) => assert.ok(dist(q, last[i]) < 22)); last = now; }
});
test('다섯 신호는 서로 크게 다르다', () => {
  const ids = POSES.filter((id) => id.startsWith('windup_')); assert.equal(ids.length, 5);
  const shape = (id) => { const j = skeleton(keysOf(id, 0.4)); return [j.skull, j.hand, j.handFar, j.hip]; };
  ids.forEach((a, i) => ids.slice(i + 1).forEach((b) => { const x = shape(a); const y = shape(b); assert.ok(x.reduce((n, q, k) => n + dist(q, y[k]), 0) > 75, `${a} ${b}`); }));
});
