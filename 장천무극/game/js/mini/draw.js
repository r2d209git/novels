// 놀이 공용 붓질. 표지의 문법: 납작한 그림자 + 등불 하나의 빛.
import { clamp, createRng } from './common.js';

export const INK = {
  night: '#05070f', deep: '#0e1430', dusk: '#232b4a', mist: '#8d97bd', moon: '#cdd3ea',
  paper: '#f4efe2', gold: '#d8c48f', lamp: '#ffcf78', blood: '#a3201c', jade: '#7fb8a4',
};
const TAU = Math.PI * 2;

const rgbOf = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const tints = new Map();
export function tint(hex, alpha) {
  if (!tints.has(hex)) tints.set(hex, rgbOf(hex).join(','));
  return `rgba(${tints.get(hex)},${clamp(alpha).toFixed(3)})`;
}

let families = null;
export function fontOf(px, kind = 'serif', weight = 400) {
  if (!families) {
    const css = getComputedStyle(document.documentElement);
    families = {
      serif: css.getPropertyValue('--serif').trim() || '"Nanum Myeongjo", "Batang", serif',
      brush: css.getPropertyValue('--brush').trim() || '"Nanum Brush Script", "Batang", serif',
    };
  }
  return `${weight} ${px}px ${families[kind]}`;
}

export function text(ctx, str, x, y, { px = 16, color = INK.paper, alpha = 1, align = 'center', kind = 'serif', weight = 400 } = {}) {
  ctx.save();
  ctx.globalAlpha *= clamp(alpha);
  ctx.font = fontOf(px, kind, weight);
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillStyle = color;
  ctx.fillText(str, x, y);
  ctx.restore();
}

export function wash(ctx, w, h, stops) {
  const g = ctx.createLinearGradient(0, 0, 0, h);
  stops.forEach(([at, color]) => g.addColorStop(at, color));
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
}

const glows = new Map();
function glowSprite(hex) {
  if (glows.has(hex)) return glows.get(hex);
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d');
  const grad = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  [[0, 0.95], [0.12, 0.5], [0.45, 0.13], [1, 0]].forEach(([at, a]) => grad.addColorStop(at, tint(hex, a)));
  g.fillStyle = grad;
  g.fillRect(0, 0, 128, 128);
  glows.set(hex, c);
  return c;
}
export function glow(ctx, x, y, r, hex = INK.lamp, alpha = 1) {
  if (alpha <= 0 || r <= 0) return;
  ctx.save();
  ctx.globalAlpha *= clamp(alpha);
  ctx.globalCompositeOperation = 'lighter';
  ctx.drawImage(glowSprite(hex), x - r, y - r, r * 2, r * 2);
  ctx.restore();
}

export function disc(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, Math.max(0, r), 0, TAU);
  ctx.fill();
}

export function stroke(ctx, points, width, color, close = false) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = ctx.lineJoin = 'round';
  ctx.beginPath();
  points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  if (close) ctx.closePath();
  ctx.stroke();
}

export function shape(ctx, points, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.closePath();
  ctx.fill();
}

/** 붓으로 한 번에 그은 원. 굵기가 한 바퀴 돌며 변한다. span<1이면 덜 닫힌 원. */
export function brushRing(ctx, x, y, r, width, color, { alpha = 1, spin = 0, span = 1, wobble = 0 } = {}) {
  if (r <= 1 || alpha <= 0 || span <= 0) return;
  const n = 72;
  const edge = (side) => Array.from({ length: n + 1 }, (_, i) => {
    const k = i / n;
    const a = spin + k * TAU * span;
    const w = width * (0.35 + 0.65 * Math.sin(Math.PI * Math.min(1, k * 1.15 + 0.08)));
    const rr = r + (side * w) / 2 + wobble * Math.sin(a * 3 + spin * 2);
    return [x + Math.cos(a) * rr, y + Math.sin(a) * rr];
  });
  ctx.save();
  ctx.globalAlpha *= clamp(alpha);
  shape(ctx, [...edge(1), ...edge(-1).reverse()], color);
  ctx.restore();
}

/** 기 열 점. 셋의 금 뒤에 작은 틈을 둔다. */
export function qiDots(ctx, x, y, filled, { r = 6, gap = 20, color = INK.gold } = {}) {
  const width = gap * 9 + gap * 0.7;
  for (let i = 0; i < 10; i += 1) {
    const px = x - width / 2 + i * gap + (i >= 3 ? gap * 0.7 : 0);
    const isKept = i < 3;
    ctx.lineWidth = 1.2;
    ctx.strokeStyle = tint(isKept ? INK.lamp : INK.mist, 0.8);
    ctx.beginPath();
    ctx.arc(px, y, r, 0, TAU);
    ctx.stroke();
    const amount = clamp(filled - i);
    if (amount > 0) disc(ctx, px, y, r * 0.78 * amount, isKept ? INK.lamp : color);
  }
}

/** 멀리 겹친 산등성이. offset으로 흘려보낸다. */
export function ridge(ctx, w, h, baseY, amp, seed, offset, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, h);
  for (let x = 0; x <= w + 12; x += 12) {
    const u = (x + offset) / 100;
    const y = baseY - amp * (0.55 * Math.sin(u * 0.9 + seed) + 0.3 * Math.sin(u * 2.3 + seed * 2.7) + 0.15 * Math.sin(u * 5.1 + seed));
    ctx.lineTo(x, y);
  }
  ctx.lineTo(w + 12, h);
  ctx.closePath();
  ctx.fill();
}

export function starField(seed, n) {
  const rng = createRng(seed);
  return Array.from({ length: n }, () => ({ x: rng(), y: rng(), r: rng.range(0.6, 1.7), a: rng.range(0.15, 0.6), p: rng() * TAU }));
}
export function drawStars(ctx, stars, w, h, t, alpha = 1) {
  stars.forEach((s) => disc(ctx, s.x * w, s.y * h, s.r, tint(INK.paper, alpha * s.a * (0.75 + 0.25 * Math.sin(t * 1.3 + s.p)))));
}

/** 눈·모래·재. 프레임 안에서만 쓰는 알갱이라 제자리에서 고친다. */
export function createFlakes(n, seed, { color = INK.paper, size = [0.8, 2.6], streak = 0 } = {}) {
  const rng = createRng(seed);
  const flakes = Array.from({ length: n }, () => ({ x: rng(), y: rng(), z: rng.range(0.35, 1), p: rng() * TAU }));
  return {
    draw(ctx, w, h, dt, vx, vy, alpha = 1) {
      for (const f of flakes) {
        f.x = (f.x + (vx * f.z * dt) / 1000 / w + 1) % 1;
        f.y = (f.y + (vy * f.z * dt) / 1000 / h + 1) % 1;
        const r = size[0] + (size[1] - size[0]) * f.z * f.z;
        const px = f.x * w;
        const py = f.y * h + Math.sin(f.p + px / 60) * 4;
        const col = tint(color, alpha * (0.2 + 0.6 * f.z));
        if (streak) stroke(ctx, [[px, py], [px - vx * streak * f.z, py - vy * streak * f.z]], r * 0.8, col);
        else disc(ctx, px, py, r, col);
      }
    },
  };
}

/** 종이 등롱 하나 */
export function lantern(ctx, x, y, s, isLit, t = 0, alpha = 1) {
  ctx.save();
  ctx.globalAlpha *= alpha;
  if (isLit) glow(ctx, x, y, 46 * s * (1 + 0.04 * Math.sin(t * 7 + x)), INK.lamp, 0.9);
  ctx.fillStyle = isLit ? INK.lamp : '#59658f';
  ctx.strokeStyle = isLit ? '#7a4a17' : tint(INK.mist, 0.55);
  ctx.lineWidth = 1.2 * s;
  ctx.beginPath();
  ctx.ellipse(x, y, 7 * s, 9 * s, 0, 0, TAU);
  ctx.fill();
  ctx.stroke();
  stroke(ctx, [[x - 4 * s, y - 9 * s], [x + 4 * s, y - 9 * s]], 2 * s, isLit ? '#5a3512' : tint(INK.mist, 0.6));
  stroke(ctx, [[x, y + 9 * s], [x, y + 15 * s]], 1.4 * s, INK.blood);
  ctx.restore();
}

/** 남은 숨·기회. 붓점으로 센다. */
export function pips(ctx, x, y, n, max, color = INK.lamp) {
  for (let i = 0; i < max; i += 1) {
    const px = x + i * 17;
    ctx.lineWidth = 1.2;
    ctx.strokeStyle = tint(INK.mist, 0.7);
    ctx.beginPath();
    ctx.arc(px, y, 5, 0, TAU);
    ctx.stroke();
    if (i < n) disc(ctx, px, y, 4.2, color);
  }
}

/** 가는 줄 위의 걸음 */
export function track(ctx, x, y, w, k, color = INK.gold) {
  stroke(ctx, [[x, y], [x + w, y]], 1, tint(INK.mist, 0.4));
  stroke(ctx, [[x, y], [x + w * clamp(k), y]], 2, color);
  disc(ctx, x + w * clamp(k), y, 4, color);
}

/** 잠깐 떴다 사라지는 자국들(고리·불티). 프레임 안에서만 쓴다. */
export function createSparks() {
  let list = [];
  return {
    ring: (x, y, color, size = 40, life = 500) => list.push({ kind: 'ring', x, y, color, size, life, age: 0 }),
    burst(x, y, color, n = 10, speed = 110) {
      for (let i = 0; i < n; i += 1) {
        const a = (i / n) * TAU + Math.random();
        const v = speed * (0.4 + Math.random() * 0.8);
        list.push({ kind: 'dot', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, color, size: 1 + Math.random() * 2, life: 620, age: 0 });
      }
    },
    word: (str, x, y, color = INK.paper, px = 22, life = 1100) => list.push({ kind: 'word', str, x, y, color, size: px, life, age: 0 }),
    draw(ctx, dt) {
      list = list.filter((p) => (p.age += dt) < p.life);
      for (const p of list) {
        const k = p.age / p.life;
        if (p.kind === 'ring') {
          ctx.lineWidth = 3 * (1 - k) + 0.5;
          ctx.strokeStyle = tint(p.color, 1 - k);
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * (0.3 + 0.7 * k), 0, TAU);
          ctx.stroke();
        } else if (p.kind === 'word') text(ctx, p.str, p.x, p.y - 26 * k, { px: p.size, color: p.color, alpha: Math.min(1, (1 - k) * 2.2), kind: 'brush' });
        else {
          p.x += (p.vx * dt) / 1000;
          p.y += (p.vy * dt) / 1000;
          disc(ctx, p.x, p.y, p.size * (1 - k), tint(p.color, 1 - k));
        }
      }
    },
  };
}
