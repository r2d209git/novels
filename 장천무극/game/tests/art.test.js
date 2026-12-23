// 배경·날씨·초상 검사 (DOM 없이 가짜 캔버스로 그린다)
import test from 'node:test';
import assert from 'node:assert/strict';
import { SCENES } from '../js/art/scenes.js';
import { createWeather, WEATHERS } from '../js/art/weather.js';
import { portraitSVG, WHO } from '../js/art/portraits.js';

const BG = 'inn innhill ruins snowroad reeds manor banquet manornight emei goldpeak desert firehall crescent daidu steppe archive wudang hanriver underwater guiyun tomb cliff yangzhou bloodmoon bridge huashan huashandawn black hill steppenight ger'.split(' ');
const CAST = 'sobaek soso cheongwan sohye aisha arana jinsam bang hwang goun orak temur namgung jodaebung wangmaeng gwakyang hasan borokhan batu sagara janggunbo yukcheonu nojangno yanggwa yongnyeo hajokdo musaek singjo soldier rebel crowd assassin villager disciple elder narrator sobaekold sosoold'.split(' ');
const MOODS = 'calm laugh sad angry shock soft'.split(' ');

function fakeCtx() {
  const log = { depth: 0, calls: 0 };
  const check = (name) => (...a) => {
    log.calls += 1; if (name === 'save') log.depth += 1; if (name === 'restore') log.depth -= 1;
    a.forEach((v) => { if (typeof v === 'number') assert.ok(Number.isFinite(v), `${name}(${a})`); });
    if (name === 'arc') assert.ok(a[2] >= 0, `arc 반지름 ${a[2]}`); if (name === 'ellipse') assert.ok(a[2] >= 0 && a[3] >= 0, `ellipse 반지름 ${a}`);
    if (name.endsWith('Gradient')) return { addColorStop(o, col) { assert.ok(o >= 0 && o <= 1); assert.doesNotMatch(String(col), /NaN|undefined/); } };
    return undefined;
  };
  const ctx = new Proxy({ log }, { get: (o, k) => (k in o ? o[k] : check(String(k))), set: (o, k, v) => { if (typeof v === 'string') assert.doesNotMatch(v, /NaN|undefined/); o[k] = v; return true; } });
  return ctx;
}
const space = (W, weather) => ({ W, H: 1000, cx: W / 2, M: 22, weather, wide: W > 760 });

test('계약서의 배경 31종이 모두 있다', () => assert.deepEqual(Object.keys(SCENES).sort(), [...BG].sort()));
for (const id of BG) {
  test(`배경 ${id}: 세로·가로·날씨 변형에서 값이 깨지지 않는다`, () => {
    for (const [W, wx] of [[462, 'none'], [1600, 'none'], [563, 'embers']]) {
      const S = space(W, wx); const s = SCENES[id](S); assert.ok(s.layers.length > 0);
      for (const l of s.layers) { const c = fakeCtx(); l.paint(c, S); assert.equal(c.log.depth, 0, 'save/restore 짝'); }
      for (const t of [0, 0.7, 33]) if (s.live) { const c = fakeCtx(); s.live(c, t, S, () => 0); assert.equal(c.log.depth, 0); }
      for (const l of s.lights ?? []) assert.ok(Number.isFinite(l.x + l.y + l.r));
    }
  });
}
test('날씨 10종: 오래 돌려도 화면 안에 머문다', () => {
  assert.deepEqual([...WEATHERS].sort(), 'none snow blizzard rain mist sand embers petals stars leaves'.split(' ').sort());
  globalThis.document ??= { createElement: () => ({ getContext: fakeCtx }) };
  for (const w of WEATHERS) for (const reduced of [false, true]) { const x = createWeather(w, 462, reduced); for (let i = 0; i < 400; i++) x.step(0.05); const c = fakeCtx(); x.draw(c); assert.equal(c.log.depth, 0); }
});
test('초상: 모든 인물과 표정이 온전한 SVG다', () => {
  assert.deepEqual([...WHO].sort(), [...CAST].sort());
  for (const who of CAST) for (const mood of MOODS) {
    const s = portraitSVG(who, mood); assert.match(s, /^<svg [^>]*viewBox="0 0 400 520"/); assert.doesNotMatch(s, /NaN|undefined|null/, `${who} ${mood}`);
    const open = []; for (const m of s.matchAll(/<(\/?)([a-zA-Z]+)[^>]*?(\/?)>/g)) { if (m[1]) assert.equal(open.pop(), m[2]); else if (!m[3]) open.push(m[2]); } assert.equal(open.length, 0);
    const ids = new Set([...s.matchAll(/ id="([^"]+)"/g)].map((m) => m[1])); for (const m of s.matchAll(/url\(#([^)]+)\)/g)) assert.ok(ids.has(m[1]), `${who}: ${m[1]}`);
  }
});
test('초상: 한 쪽에 여러 장을 넣어도 id가 겹치지 않는다', () => { const id = (s) => s.match(/ id="([^"]+)"/)[1]; assert.notEqual(id(portraitSVG('soso')), id(portraitSVG('soso'))); });
test('초상: 모르는 이름은 그림자로, 이름은 SVG에 새지 않는다', () => { for (const w of ['nobody', '<script>', '__proto__', 'constructor', undefined]) { const s = portraitSVG(w); assert.match(s, /^<svg/); assert.doesNotMatch(s, /script|nobody/); } });
