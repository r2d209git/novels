// 뼈대에 옷을 입힌다. 결과는 뒤에서 앞으로 놓인 조각 목록 [{path, fill}|{path, line, width}]
import { mix } from './fighter-poses.js';

const sin = Math.sin; const cos = Math.cos; const PI = Math.PI;
const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k];
const lerp = (a, b, k) => [mix(a[0], b[0], k), mix(a[1], b[1], k)];
const dir = (a) => [cos(a), sin(a)];

/** 점들을 지나는 매끈한 닫힌 꼴 */
export function blob(points) {
  const path = new Path2D(); const n = points.length; const mid = (i) => lerp(points[i % n], points[(i + 1) % n], 0.5);
  path.moveTo(...mid(0));
  for (let i = 1; i <= n; i += 1) path.quadraticCurveTo(...points[i % n], ...mid(i));
  path.closePath(); return path;
}
export function poly(points) { const path = new Path2D(); points.forEach((q, i) => (i ? path.lineTo(...q) : path.moveTo(...q))); path.closePath(); return path; }
export function track(points) { const path = new Path2D(); points.forEach((q, i) => (i ? path.lineTo(...q) : path.moveTo(...q))); return path; }
export function disc(q, r) { const path = new Path2D(); path.arc(q[0], q[1], r, 0, PI * 2); return path; }
/** 굵기가 변하는 마디 */
export function limb(a, b, ra, rb) {
  const ang = Math.atan2(b[1] - a[1], b[0] - a[0]); const path = new Path2D();
  path.arc(a[0], a[1], ra, ang + PI / 2, ang + PI * 1.5); path.arc(b[0], b[1], rb, ang - PI / 2, ang + PI / 2); path.closePath(); return path;
}
/** 뿌리에서 끝으로 가늘어지는 끈·머리채. 끝은 drag만큼 끌린다 */
export function ribbon(root, tip, w0, w1, bow = 0) {
  const dx = tip[0] - root[0]; const dy = tip[1] - root[1]; const d = Math.hypot(dx, dy) || 1; const n = [-dy / d, dx / d];
  const m = add(lerp(root, tip, 0.5), n, bow); const path = new Path2D();
  path.moveTo(...add(root, n, w0)); path.quadraticCurveTo(...add(m, n, (w0 + w1) / 2), ...add(tip, n, w1));
  path.lineTo(...add(tip, n, -w1)); path.quadraticCurveTo(...add(m, n, -(w0 + w1) / 2), ...add(root, n, -w0)); path.closePath(); return path;
}

const part = (path, fill, extra) => ({ path, fill, ...extra });
const rod = (path, line, width, extra) => ({ path, line, width, ...extra });

function sleeve(s, elbow, hand, k, fill, edge) {
  const wide = k.sleeve ?? 0.3; const out = [part(limb(s, elbow, 8.6 * (k.w ?? 1), 6.4 + wide * 2), fill, { edge })];
  const cuff = lerp(elbow, hand, 0.86);
  out.push(part(limb(elbow, cuff, 6.2 + wide * 2, 4.8 + wide * 3), fill, { edge }));
  if (wide > 0.35) { // 너른 소매는 땅 쪽으로 늘어진다
    const hang = 26 * wide; const lag = k.lag.hand;
    out.push(part(blob([lerp(s, elbow, 0.7), elbow, cuff, add(cuff, [lag[0] * 0.5 - 1, hang * 0.7 + lag[1] * 0.3]), add(lerp(elbow, cuff, 0.45), [lag[0] - 3, hang + lag[1] * 0.4]), add(elbow, [lag[0] * 0.4, hang * 0.35])]), fill, { edge }));
  }
  return out;
}

function legs(j, k, far) {
  const [hip, knee, foot] = far ? [add(j.hip, [3, 0]), j.kneeFar, j.footFar] : [add(j.hip, [-3, 0]), j.knee, j.foot];
  const a = Math.atan2(foot[1] - knee[1], foot[0] - knee[0]) - PI / 2; const toe = dir(a * 0.75 + (Math.abs(j.rot) > 0.5 ? j.rot * 0.25 : 0));
  const boot = k.barefoot ? k.skin : '#1b1a26'; const ankle = add(foot, [0, -4]);
  const cloth = far ? k.shade(k.trim) : k.trim;
  return [part(limb(hip, knee, 10.5, 7.6), cloth), part(limb(knee, lerp(knee, ankle, 0.9), 7.4, 5), cloth),
    part(limb(lerp(knee, ankle, k.barefoot ? 0.86 : 0.55), ankle, k.barefoot ? 3.6 : 5.4, 4), boot), part(limb(add(ankle, [0, 0.6]), add(ankle, [toe[0] * 11, toe[1] * 11 + 1.4]), 4, 2.6), boot)];
}

/** 옷자락: 앞뒤 무릎을 덮고 움직임에 늦게 따라온다 */
function skirt(j, k) {
  const f = dir(j.rot); const front = (q) => q[0] * f[0] + q[1] * f[1];
  const along = (knee, foot) => (k.robe < 0.5 ? lerp(j.hip, knee, 0.35 + k.robe * 1.3) : lerp(knee, foot, (k.robe - 0.5) * 1.8));
  const pairs = [[j.knee, along(j.knee, j.foot)], [j.kneeFar, along(j.kneeFar, j.footFar)]].sort((a, b) => front(b[1]) - front(a[1]));
  const flare = 7 + k.robe * 7; const w = k.w ?? 1; const lag = k.lag.hem; const wave = sin(k.time * 2.4) * (1 + k.robe * 2);
  const [[kf, hf], [kb, hb]] = pairs; const side = dir(j.lean);
  const waistF = add(j.hip, side, 11.5 * w); const waistB = add(j.hip, side, -12 * w); const up = [sin(j.lean) * 10, -cos(j.lean) * 10];
  const kneeOut = k.robe > 0.5 ? 10 : 8;
  const hemF = add(add(hf, f, flare), [lag[0] * 0.7 + wave, lag[1] * 0.4]); const hemB = add(add(hb, f, -flare - 3), [lag[0] + wave, lag[1] * 0.5]);
  return blob([add(waistB, up), add(waistF, up), add(waistF, f, 3), add(kf, f, kneeOut), hemF, hemF, add(lerp(hemF, hemB, 0.5), [lag[0] * 0.5, 2]), hemB, hemB, add(lerp(kb, waistB, 0.35), f, -7), add(waistB, f, -2)]);
}

function torso(j, k) {
  const w = k.w ?? 1; const f = dir(j.lean); const u = [f[1], -f[0]]; const c = j.chest; const h = j.hip;
  return blob([add(h, f, -11.5 * w), add(h, f, 11 * w), add(add(c, f, 15 * w), u, -20), add(add(c, f, 13 * w), u, -2), add(add(c, f, 5), u, 6), add(add(c, f, -6), u, 6), add(add(c, f, -15 * w), u, -2), add(add(c, f, -15.5 * w), u, -20)]);
}

/** 머리 좌표계: (앞, 위) → 화면 */
const headSpace = (j) => { const c = cos(j.headAngle); const s = sin(j.headAngle); return (x, y) => [j.skull[0] + x * c + y * s, j.skull[1] + x * s - y * c]; };

const HATS = {
  furRound: (q, k) => [part(blob([q(-14, 4), q(-13, 15), q(0, 21), q(13, 15), q(14, 4)]), '#15151e'), part(blob([q(-17, 1), q(-16, 10), q(-8, 12), q(0, 10), q(9, 12), q(16, 9), q(16, 2), q(0, 4), q(-15, -7)]), k.fur)],
  furTail: (q, k) => [part(ribbon(q(-12, 6), add(q(-26, -26), k.lag.hair), 6, 5, -5), k.fur), part(blob([q(-13, 4), q(-11, 16), q(0, 24), q(11, 16), q(13, 4)]), k.hatCol), part(blob([q(-16, 0), q(-16, 9), q(0, 11), q(16, 9), q(16, 3), q(0, 4), q(-10, -12), q(-16, -10)]), k.fur)],
  hood: (q) => [part(blob([q(-14, -12), q(-15, 6), q(-6, 16), q(6, 15), q(12, 6), q(6, 3), q(1, -4), q(0, -14)]), '#141726')],
  goldBand: (q) => [part(poly([q(-12.6, 3), q(12.4, 4), q(12, 8), q(-12.6, 7)]), '#d8a84e'), part(disc(q(12, 6), 2.6), '#ff6a3a')],
  whiteBand: (q, k) => [part(poly([q(-12.6, 4), q(12.2, 5), q(12, 9), q(-12.6, 8.4)]), '#eef4f8'), part(ribbon(q(-12, 6), add(q(-31, -16), k.lag.hair, 1.4), 2.6, 1.3, 5), '#eef4f8'), part(ribbon(q(-12, 5), add(q(-26, -26), k.lag.hair, 1.2), 2.2, 1.1, 3), '#cfe0ea')],
  redBand: (q, k) => [part(poly([q(-12.6, 3), q(12.2, 4), q(12, 8), q(-12.6, 7.4)]), '#c0301f'), part(ribbon(q(-12, 5), add(q(-27, -3), k.lag.hair), 2.4, 1.2, 3), '#a3201c')],
  crown: (q) => [part(poly([q(-6, 11), q(-7, 22), q(-3, 19), q(0, 24), q(3, 19), q(7, 22), q(6, 11)]), '#d8b25c'), rod(track([q(-11, 17), q(11, 17)]), '#f0dca0', 1.6)],
  helmet: (q, k) => [part(blob([q(-14, 2), q(-12, 14), q(-2, 20), q(2, 20), q(12, 14), q(14, 2)]), '#66727f'), rod(track([q(0, 18), q(0, 29)]), '#c89a4a', 2.6), part(ribbon(q(0, 28), add(q(-13, 20), k.lag.hair), 3, 1.4, 3), '#a3201c'), part(blob([q(-15, 6), q(13, 7), q(14, 3), q(-3, 2), q(-5, -13), q(-15, -14)]), '#5a4638')],
  cloth: (q, k) => [part(blob([q(-14, -3), q(-13, 12), q(0, 17), q(12, 12), q(13, 5), q(0, 6)]), k.hatCol), part(ribbon(q(-12, 1), add(q(-20, -14), k.lag.hair), 3.4, 1.8, -3), k.hatCol)],
};
const TAILS = {
  pony: (q, k) => [part(ribbon(q(-7, 11), add(q(-34, -14), k.lag.hair), 5.4, 1.6, 11), k.hair), part(ribbon(q(-8, 12), add(q(-39, 8), k.lag.hair, 1.3), 1.9, 1.1, 6), k.cord), part(ribbon(q(-8, 11), add(q(-32, -2), k.lag.hair, 1.5), 1.7, 1, -4), k.cord)],
  long: (q, k) => [part(ribbon(q(-6, 2), add(q(-19, -46), k.lag.hair, 1.2), 8.5, 3.4, 5), k.hair)],
  bun: (q, k) => [part(disc(q(-3, 15.5), 5.6), k.hair)],
  nest: (q, k) => [part(poly(Array.from({ length: 17 }, (_, i) => { const a = PI * (1.32 - (i / 16) * 1.24); const r = i % 2 ? 21 : 13.5; return q(cos(a) * r - 1, sin(a) * r); })), k.hair)],
};
const BEARDS = {
  goatee: (q, k) => [part(blob([q(4, -8), q(11, -9), q(9, -18), q(5, -13)]), k.hair)],
  scruff: (q, k) => [part(blob([q(-1, -8), q(6, -7), q(11, -7), q(9, -14), q(2, -13)]), k.hair)],
  thin: (q, k) => [part(ribbon(q(8, -9), add(q(10, -32), k.lag.hair, 0.5), 2.4, 0.7, -2), k.hair)],
  full: (q, k) => [part(blob([q(-5, 0), q(-2, -6), q(11, -5), q(13, -11), q(8, -21), q(0, -18), q(-6, -8)]), k.hair)],
  long: (q, k) => [part(ribbon(q(6, -7), add(q(9, -42), k.lag.hair, 0.6), 6, 1.6, -3), k.hair)],
};

function head(j, k) {
  const q = headSpace(j); const out = [];
  out.push(part(limb(j.chest, j.skull, 5.2, 5), k.shade(k.skin)));
  out.push(part(blob([q(-10, -5), q(-11, 6), q(-4, 12.5), q(6, 12), q(11.4, 5), q(11.2, 1), q(14.4, -3), q(11, -5), q(10.6, -10), q(5, -13), q(-4, -10)]), k.skin));
  if (k.bald) out.push(part(blob([q(-11, -3), q(-11.6, 6), q(-6, 11), q(-7, 2)]), k.shade(k.skin)));
  else out.push(part(blob([q(-9, -10), q(-13, -2), q(-13, 9), q(-3, 14.5), q(8, 13), q(11.6, 6.4), q(4, 7.6), q(-1, 3), q(-3, -6)]), k.hair));
  out.push(part(ribbon(q(5.4, 1.4), q(10.2, 2), 0.9, 0.5), '#0c0a14', { flat: 1 }));
  if (k.mask) out.push(part(blob([q(-6, -1), q(4, -1.6), q(14.4, -1), q(13, -8), q(8, -14), q(-4, -12)]), '#10131f'));
  if (k.beard) out.push(...BEARDS[k.beard](q, k));
  if (k.pin) out.push(rod(track([q(-13, 14), q(8, 17)]), k.pin, 2));
  if (k.hat) out.push(...HATS[k.hat](q, k));
  return out;
}

/* ---------- 무기와 소지품 ---------- */
const ARMS = {
  dagger: (h, a, at) => [part(poly([at(4, -2), at(28, -1.6), at(35, 1), at(4, 2.4)]), '#aab6d8'), rod(track([at(-6, 0), at(5, 0)]), '#4a3426', 3.6)],
  sword: (h, a, at, k) => [part(poly([at(8, -2), at(76, -1.4), at(82, 0), at(76, 1.4), at(8, 2)]), '#c6d0ea'), rod(track([at(7, -5.4), at(7, 5.4)]), '#d8b25c', 3), rod(track([at(-9, 0), at(7, 0)]), '#2a2434', 4), part(ribbon(at(-9, 0), add(at(-13, 0), [k.lag.hand[0], 17 + k.lag.hand[1] * 0.4]), 1.8, 1.3, 2), k.guqin ? '#7fb8a4' : '#a3201c')],
  // 다치게 하지 않으려고 검집째 겨눈다
  sheathed: (h, a, at, k) => [part(poly([at(8, -3), at(74, -2.6), at(79, 0), at(74, 2.6), at(8, 3)]), '#e4ecf4'), rod(track([at(70, -2), at(70, 2)]), '#8fa6bc', 4, { flat: 1 }), rod(track([at(7, -5.4), at(7, 5.4)]), '#9fb4c8', 3), rod(track([at(-9, 0), at(7, 0)]), '#33405a', 4), part(ribbon(at(-9, 0), add(at(-13, 0), [k.lag.hand[0], 19 + k.lag.hand[1] * 0.4]), 2, 1.4, 2), '#7fb8e0')],
  cane: (h, a, at) => [rod(track([at(-24, 0), at(66, 0)]), '#a87c4c', 5), part(disc(at(-26, 0), 5), '#8a6238')],
  sabre: (h, a, at) => [part(blob([at(6, -2), at(40, -5), at(68, -9), at(66, -4), at(44, 4), at(6, 3)]), '#9aa6c6'), rod(track([at(6, -5), at(6, 6)]), '#8a6a34', 3), rod(track([at(-9, 0), at(6, 0)]), '#2a2020', 4)],
  // 도룡도: 넉 자, 손바닥 너비, 빛을 되비추지 않는 검은 날
  dragon: (h, a, at) => [part(poly([at(10, -6), at(30, -8), at(78, -13), at(104, -11), at(96, 0), at(82, 7), at(30, 7), at(10, 6)]), '#030409'), rod(track([at(9, -9), at(9, 9)]), '#6b1a16', 4), rod(track([at(-18, 0), at(8, 0)]), '#1c1016', 5)],
  spear: (h, a, at, k) => [rod(track([at(-58, 0), at(82, 0)]), '#5a4026', 3.6), part(poly([at(80, -4.6), at(106, 0), at(80, 4.6), at(76, 0)]), '#b4bfdc'), part(ribbon(at(78, 0), add(at(70, 0), [k.lag.hand[0], 14 + k.lag.hand[1] * 0.4]), 4, 1.6, 2), '#a3201c')],
  bamboo: (h, a, at) => [rod(track([at(-46, 0), at(74, 0)]), '#7c9c50', 5), ...[-30, -6, 20, 48].map((x) => rod(track([at(x, -3), at(x, 3)]), '#33451f', 2, { flat: 1 }))],
  wheel: (h, a, at) => [rod(disc(at(15, 0), 15), '#e0ac48', 4), ...Array.from({ length: 8 }, (_, i) => { const c = at(15, 0); const d = dir(a + (i * PI) / 4); return rod(track([add(c, d, 16), add(c, d, 21)]), '#e0ac48', 3); })],
};
function held(j, k) {
  const throws = j.fan > 0.4 && !k.flame && !['wheel', 'sheathed'].includes(k.weapon); // 하산은 불을, 사가라는 륜을 던지고, 소혜는 검집을 든다
  if (throws) return [-0.5, -0.17, 0.17, 0.5].map((q) => { const d = dir(-2.2 + q); return rod(track([add(j.hand, d, 4), add(j.hand, d, 30)]), '#e8eeff', 2.4); });
  if (!k.weapon || k.stowed) return [];
  const d = dir(j.weapon); const n = [-d[1], d[0]]; const at = (x, y) => add(add(j.hand, d, x), n, y);
  return ARMS[k.weapon](j.hand, j.weapon, at, k);
}
const flame = (q, t, s) => [part(blob([add(q, [-7 * s, 3]), add(q, [-8 * s, -8 * s]), add(q, [sin(t * 13) * 4, -26 * s]), add(q, [7 * s, -9 * s]), add(q, [7 * s, 3])]), '#e2572c', { flat: 1 }), part(blob([add(q, [-3.4 * s, 2]), add(q, [sin(t * 17) * 2, -14 * s]), add(q, [3.6 * s, 2])]), '#ffd27a', { flat: 1 })];

function bowInHand(j) {
  const g = j.handFar; const x = (v) => [g[0] + v[0], g[1] + v[1]]; const flex = j.pull * 7;
  const top = x([-9 - flex, -45 + flex * 0.6]); const low = x([-9 - flex, 45 - flex * 0.6]); const stave = new Path2D();
  stave.moveTo(...top); stave.quadraticCurveTo(...x([9, -24]), ...g); stave.quadraticCurveTo(...x([9, 24]), ...low);
  const nock = j.pull > 0.02 ? j.hand : lerp(top, low, 0.5);
  const out = [rod(stave, '#7a4c2a', 4.4), rod(track([top, nock, low]), '#e8dfc6', 1.1, { flat: 1 })];
  if (j.pull > 0.02) out.push(rod(track([j.hand, x([14, 0])]), '#cdb98a', 2), part(poly([x([13, -3.4]), x([23, 0]), x([13, 3.4])]), '#dfe6fa'));
  return out;
}
function onBack(j, k) {
  const f = dir(j.lean); const u = [f[1], -f[0]]; const b = (x, y) => add(add(j.chest, f, x), u, y); const out = [];
  if (k.guqin) out.push(part(poly([b(-27, 34), b(-15, 38), b(-6, -48), b(-19, -51)]), '#5a2a1e'), rod(track([b(-20, 34), b(-12, -46)]), '#d8c48f', 0.9, { flat: 1 }));
  if (k.backBow) {
    [0, 1, 2].forEach((i) => out.push(rod(track([b(-12 - i * 4, -18), b(-19 - i * 5, 17 - i * 2)]), '#8d97bd', 2)));
    out.push(part(poly([b(-9, -26), b(-21, -22), b(-25, 2), b(-13, 0)]), '#4a3222'));
    if (!j.bow) { const p = new Path2D(); p.moveTo(...b(-9, 33)); p.quadraticCurveTo(...b(-42, 2), ...b(-17, -50)); out.push(rod(p, '#7a4c2a', 3.6)); }
  }
  if (k.weapon === 'wheel') [[-24, 8], [-27, -12], [-22, -31]].forEach(([x, y]) => out.push(rod(disc(b(x, y), 9.5), '#b07c2c', 3)));
  return out;
}

const HUGS_BODY = new Set(['wrestle', 'swim', 'bow_draw', 'bow_loose', 'ride']);
/** 뼈대 하나 → 그릴 조각들(뒤에서 앞으로) */
export function dress(j, spec, { lag, time, pose, shade }) {
  const k = { w: 1, ...spec, lag, time, shade, stowed: HUGS_BODY.has(pose) };
  const f = dir(j.lean); const u = [f[1], -f[0]]; const c = (x, y) => add(add(j.chest, f, x), u, y); const w = k.w;
  const q = headSpace(j); const burns = k.flame && pose !== 'down' && !k.stowed; const out = pose === 'down' && k.weapon === 'wheel' ? [] : [...onBack(j, k)];
  const empty = add(j.shoulderFar, pose === 'down' ? [38, 6] : [-8 + sin(time * 2.2) * 4 + lag.hand[0] * 1.6, 44 + lag.hand[1] * 0.6]);
  if (k.oneArm) out.push(part(ribbon(add(j.shoulderFar, [0, -2]), empty, 7, 5, 4), shade(k.col))); // 빈 소매
  else out.push(...sleeve(j.shoulderFar, j.elbowFar, j.handFar, k, shade(k.col)), part(disc(j.handFar, 4.4), shade(k.skin)));
  if (j.bow > 0.5) out.push(...bowInHand(j));
  if (burns) out.push(...flame(add(j.handFar, [0, -2]), time + 1, 0.8));
  if (k.tail) out.push(...TAILS[k.tail](q, k));
  out.push(...legs(j, k, true), ...legs(j, k, false));
  out.push(part(skirt(j, k), k.robeOver ?? k.col), part(torso(j, k), k.col));
  if (k.robeOver) out.push(part(blob([c(7, 5), c(15 * w, -4), c(14 * w, -52), c(-14 * w, -54), c(-15 * w, -26)]), k.robeOver));
  if (k.inner) out.push(part(poly([c(1, 5), c(8, 4), c(13 * w, -20), c(9 * w, -24)]), k.inner, { flat: 1 }));
  if (k.scales) [-10, -20, -30, -40].forEach((y) => out.push(rod(track([c(-12 * w, y), c(13 * w, y)]), '#8a96a8', 1.2, { flat: 1 })));
  if (k.patches) out.push(part(poly([c(-9, -14), c(2, -12), c(1, -26), c(-10, -27)]), '#39405c', { flat: 1 }), part(poly([add(j.hip, [2, 4]), add(j.hip, [12, 5]), add(j.hip, [11, 17]), add(j.hip, [1, 15])]), '#a5794a', { flat: 1 }));
  out.push(part(poly([add(add(j.hip, f, -12.5 * w), u, 3), add(add(j.hip, f, 12 * w), u, 3), add(add(j.hip, f, 12.4 * w), u, 10), add(add(j.hip, f, -12.6 * w), u, 10)]), k.sash, { flat: 1 }));
  out.push(part(ribbon(add(add(j.hip, f, 7), u, 5), add(add(j.hip, f, 9), [lag.hem[0] * 0.8 + sin(time * 2.8) * 2, 27 + lag.hem[1] * 0.4]), 3, 2, 2), k.sash));
  if (k.beads) for (let i = 0; i < 9; i += 1) { const a = (i / 8) * PI; out.push(part(disc(c(3 + cos(a) * 11, 2 - sin(a) * 22), 2.7), k.beads)); }
  out.push(...head(j, k));
  if (k.fur) out.push(part(blob([c(-17 * w, 3), c(-10, 9), c(8, 8), c(16 * w, 2), c(12 * w, -8), c(0, -6), c(-14 * w, -9)]), k.fur));
  if (k.scarf) out.push(part(blob([c(-9, 8), c(8, 7), c(10, 0), c(-10, 0)]), k.scarf), part(ribbon(c(-8, 4), add(c(-30, -10), lag.hair, 1.3), 3.6, 1.8, 5), k.scarf));
  out.push(...held(j, k));
  if (k.bareArm) out.push(part(limb(j.shoulder, j.elbow, 8.4, 6.6), k.skin, { edge: 1 }), part(limb(j.elbow, j.hand, 6.4, 4.6), k.skin, { edge: 1 }), rod(track([lerp(j.elbow, j.hand, 0.7), lerp(j.elbow, j.hand, 0.82)]), '#e0ac48', 11, { flat: 1 }));
  else out.push(...sleeve(j.shoulder, j.elbow, j.hand, k, k.col, 1));
  out.push(part(disc(j.hand, 4.7), k.skin));
  if (burns) out.push(...flame(add(j.hand, [0, -2]), time, 1));
  return out;
}
