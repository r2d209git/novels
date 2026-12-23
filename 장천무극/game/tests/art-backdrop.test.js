// 배경 엔진 수명주기: 캔버스마다 루프는 하나, destroy 뒤에는 0
import test from 'node:test';
import assert from 'node:assert/strict';
import { createBackdrop } from '../js/art/backdrop.js';

const grad = { addColorStop() {} };
const context = () => new Proxy({}, { get: (o, k) => (k in o ? o[k] : (...a) => (String(k).endsWith('Gradient') ? grad : /ImageData$/.test(String(k)) && k !== 'putImageData' ? { data: new Uint8ClampedArray((k === 'getImageData' ? a[2] * a[3] : a[0] * a[1]) * 4) } : undefined)), set: (o, k, v) => { o[k] = v; return true; } });
const canvas = () => { const c = context(); return { width: 0, height: 0, clientWidth: 39, clientHeight: 84, getContext: () => c }; };
let queue = new Map(); let id = 0;
globalThis.document = { hidden: false, createElement: canvas };
globalThis.requestAnimationFrame = (f) => { queue.set(++id, f); return id; };
globalThis.cancelAnimationFrame = (n) => queue.delete(n);
const tick = () => { const q = [...queue.values()]; queue = new Map(); q.forEach((f) => f(performance.now())); return queue.size; };

test('같은 캔버스에 거듭 만들어도 루프는 하나이고 옛 핸들은 새 배경을 건드리지 않는다', () => {
  const c = canvas(); const xs = [1, 2, 3].map(() => createBackdrop(c, { bg: 'inn', weather: 'snow' }));
  assert.equal(tick(), 1); xs[0].destroy(); xs[0].resume(); xs[0].set({ bg: 'emei' }); assert.equal(tick(), 1);
  xs[2].destroy(); assert.equal(tick(), 0);
});
test('다른 캔버스의 배경은 서로 독립이고 pause/resume이 루프를 늘리지 않는다', () => {
  const a = createBackdrop(canvas(), { bg: 'tomb' }); const b = createBackdrop(canvas(), { bg: 'nope', weather: 'nope' });
  assert.equal(tick(), 2); a.pause(); assert.equal(tick(), 1); a.resume(); a.resume(); assert.equal(tick(), 2); a.destroy(); b.destroy(); assert.equal(tick(), 0);
});
