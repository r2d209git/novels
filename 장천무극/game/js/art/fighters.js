// 결투·놀이의 인물 그림. 납작한 실루엣에 오른쪽 등불과 왼쪽 달빛의 테두리를 두른다.
import { CAST, FIGHTERS } from './fighter-cast.js';
import { POSES, blendTime, keysOf, mixKeys, skeleton, smooth } from './fighter-poses.js';
import { dress } from './fighter-body.js';
import { dressBird } from './fighter-bird.js';

export { FIGHTERS, POSES };

const LAMP = '#ffcf78'; const MOON = '#a9bcf5'; const NIGHT = [5, 7, 15];
const DIM = 0.24; // 겉옷을 밤빛으로 가라앉히는 정도
const LAG_SECONDS = 0.1; const LAG_MAX = 26;
const VIA = { windup_thrust: 'thrust', windup_sweep: 'sweep', windup_palm: 'palm', windup_pull: 'pull', windup_dart: 'dart' };

const tones = new Map();
function toNight(hex, k) {
  const key = `${hex}${k}`;
  if (!tones.has(key)) { const n = parseInt(hex.slice(1), 16); tones.set(key, `rgb(${[n >> 16, (n >> 8) & 255, n & 255].map((v, i) => Math.round(v * (1 - k) + NIGHT[i] * k)).join(',')})`); }
  return tones.get(key);
}

// 화면마다 인물의 직전 몸짓을 기억해, 몸짓이 바뀔 때 거기서부터 잇는다
const memory = new WeakMap();
function recall(ctx, who, pose, facing) {
  if (!memory.has(ctx)) memory.set(ctx, new Map());
  const shelf = memory.get(ctx); const key = `${who}${facing}`; const old = shelf.get(key);
  if (old?.pose === pose) return old;
  const next = { pose, from: old?.last ?? null, via: pose === 'strike' ? VIA[old?.pose] ?? null : null, last: null };
  shelf.set(key, next); return next;
}

const limit = (n) => Math.max(-LAG_MAX, Math.min(LAG_MAX, n));
const trail = (now, then, k) => [limit((then[0] - now[0]) * k), limit((then[1] - now[1]) * k)];

function paint(ctx, parts, facing, scale) {
  const rim = Math.max(1.5, 1.25 / scale); // 작게 그려도 테두리가 남는다
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const pass = (dx, dy, tone) => {
    ctx.save(); ctx.translate(dx * facing, dy);
    ctx.fillStyle = tone; ctx.strokeStyle = tone;
    for (const s of parts) { if (s.flat) continue; if (s.line) { ctx.lineWidth = s.width; ctx.stroke(s.path); } else ctx.fill(s.path); }
    ctx.restore();
  };
  pass(-rim, -rim * 0.35, MOON); pass(rim, -rim * 0.7, LAMP);
  for (const s of parts) {
    if (s.line) { ctx.strokeStyle = toNight(s.line, 0.1); ctx.lineWidth = s.width; ctx.stroke(s.path); continue; }
    if (s.edge) { ctx.strokeStyle = 'rgba(5,7,15,.55)'; ctx.lineWidth = 2; ctx.stroke(s.path); }
    ctx.fillStyle = s.flat ? toNight(s.fill, 0.08) : toNight(s.fill, DIM); ctx.fill(s.path);
  }
}

let scratch = null;
/** 반투명일 때는 겹친 조각이 비치지 않게 따로 그려 한 번에 얹는다 */
function paintFaded(ctx, parts, facing, scale, alpha) {
  const m = ctx.getTransform(); const px = Math.min(4, Math.hypot(m.a, m.b)); const size = Math.ceil(480 * px);
  scratch ??= document.createElement('canvas');
  scratch.width = size; scratch.height = size;
  const c = scratch.getContext('2d'); c.setTransform(px, 0, 0, px, size / 2, size * 0.66);
  paint(c, parts, facing, scale);
  ctx.globalAlpha = alpha; ctx.drawImage(scratch, -240, -480 * 0.66, 480, 480);
}

export function drawFighter(ctx, who, pose, t, { x = 0, y = 0, scale = 1, facing = 1, alpha = 1 } = {}) {
  const isBird = who === 'singjo'; const spec = Object.hasOwn(CAST, who) ? CAST[who] : CAST.shade;
  const age = Number.isFinite(t) ? Math.max(0, t) : 0;
  const mem = recall(ctx, who, pose, facing); const span = blendTime(pose);
  const info = { via: mem.via, who, armed: Boolean(spec.weapon) || isBird };
  const keysAt = (s) => { const to = keysOf(pose, Math.max(0, s), info); return mem.from && s < span ? mixKeys(mem.from, to, smooth(s / span)) : to; };
  const now = keysAt(age); mem.last = now;
  const j = skeleton(now); const then = skeleton(keysAt(age - LAG_SECONDS));
  const lag = { hem: trail(j.hip, then.hip, 1.1), hair: trail(j.skull, then.skull, 1), hand: trail(j.hand, then.hand, 0.4) };
  if (pose === 'run') { lag.hair[0] -= 14; lag.hair[1] -= 10; lag.hem[0] -= 9; }
  if (pose === 'sky') { const b = Math.sin(age * 1.7) * 3; lag.hair[1] -= 12 + b; lag.hem[0] -= 4 + b; }
  const extra = { lag, time: age, pose, shade: (hex) => toHexNight(hex) };
  const parts = isBird ? dressBird(j, extra) : dress(j, spec, extra);
  const size = scale * (spec.h ?? 1) * (isBird ? 1.12 : 1);
  ctx.save();
  ctx.translate(x, y); ctx.scale(size * facing, size);
  const solid = ctx.globalAlpha * alpha;
  if (solid < 0.995 && typeof document !== 'undefined') paintFaded(ctx, parts, facing, size, solid);
  else paint(ctx, parts, facing, size);
  ctx.restore();
}

const shades = new Map();
/** 먼 쪽 팔다리의 그늘색(#rrggbb) */
function toHexNight(hex) {
  if (!shades.has(hex)) { const n = parseInt(hex.slice(1), 16); shades.set(hex, `#${[n >> 16, (n >> 8) & 255, n & 255].map((v, i) => Math.round(v * 0.58 + NIGHT[i] * 0.42).toString(16).padStart(2, '0')).join('')}`); }
  return shades.get(hex);
}
