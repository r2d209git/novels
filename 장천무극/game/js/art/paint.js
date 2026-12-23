// 그림 도구: 붓·빛·산·물. 좌표계는 높이 1000 고정, 너비 S.W는 화면 비율에 따른다.
export const TAU = Math.PI * 2;
export const H = 1000;

export function rng(seed) {
  let a = (seed * 2654435761) >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function rgba(hex, a = 1) {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`;
}

export function mix(a, b, k) {
  const p = parseInt(a.slice(1), 16); const q = parseInt(b.slice(1), 16);
  const ch = (s) => Math.round(((p >> s) & 255) * (1 - k) + ((q >> s) & 255) * k);
  return `#${((ch(16) << 16) | (ch(8) << 8) | ch(0)).toString(16).padStart(6, '0')}`;
}

export function noise1(seed) {
  const r = rng(seed); const v = Array.from({ length: 512 }, r);
  return (x) => {
    const i = Math.floor(x); const f = x - i; const s = f * f * (3 - 2 * f);
    return v[i & 511] * (1 - s) + v[(i + 1) & 511] * s;
  };
}

export function vgrad(c, y0, y1, stops) {
  const g = c.createLinearGradient(0, y0, 0, y1);
  stops.forEach(([o, col]) => g.addColorStop(o, col));
  return g;
}
export function hgrad(c, x0, x1, stops) {
  const g = c.createLinearGradient(x0, 0, x1, 0);
  stops.forEach(([o, col]) => g.addColorStop(o, col));
  return g;
}

export function wash(c, S, stops, y0 = 0, y1 = H) {
  c.fillStyle = vgrad(c, y0, y1, stops);
  c.fillRect(-S.M, y0, S.W + S.M * 2, y1 - y0);
}

export function glow(c, x, y, r, hex, a = 0.5, sy = 1) {
  c.save(); c.translate(x, y); c.scale(1, sy);
  const g = c.createRadialGradient(0, 0, 0, 0, 0, r);
  g.addColorStop(0, rgba(hex, a)); g.addColorStop(0.15, rgba(hex, a * 0.62));
  g.addColorStop(0.45, rgba(hex, a * 0.2)); g.addColorStop(1, rgba(hex, 0));
  c.fillStyle = g; c.fillRect(-r, -r, r * 2, r * 2); c.restore();
}

export function poly(c, pts, fill) {
  c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.closePath(); if (fill) { c.fillStyle = fill; c.fill(); }
}
export function rect(c, x, y, w, h, fill) { c.fillStyle = fill; c.fillRect(x, y, w, h); }
export function line(c, pts, stroke, w = 1) {
  c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.strokeStyle = stroke; c.lineWidth = w; c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke();
}
export function curve(c, a, q, b, stroke, w = 1) {
  c.beginPath(); c.moveTo(a[0], a[1]); c.quadraticCurveTo(q[0], q[1], b[0], b[1]);
  c.strokeStyle = stroke; c.lineWidth = w; c.lineCap = 'round'; c.stroke();
}
export function disc(c, x, y, rx, ry, fill, rot = 0) {
  c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, TAU); c.fillStyle = fill; c.fill();
}
/** 양끝이 가늘어지는 붓 자국 */
export function stroke(c, x0, y0, x1, y1, w, fill, bend = 0) {
  const dx = x1 - x0; const dy = y1 - y0; const L = Math.hypot(dx, dy) || 1;
  const nx = -dy / L; const ny = dx / L; const mx = (x0 + x1) / 2 + nx * bend; const my = (y0 + y1) / 2 + ny * bend;
  c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo(mx + nx * w, my + ny * w, x1, y1);
  c.quadraticCurveTo(mx - nx * w, my - ny * w, x0, y0); c.fillStyle = fill; c.fill();
}

export function stars(c, S, seed, n, yMax = 600, hex = '#f4f6ff') {
  const r = rng(seed); const total = Math.round(n * (S.W / 460));
  for (let i = 0; i < total; i++) {
    const y = r() ** 1.3 * yMax; const big = r();
    disc(c, r() * (S.W + 40) - 20, y, 0.5 + big ** 4 * 1.7, 0.5 + big ** 4 * 1.7, rgba(hex, (0.18 + r() * 0.6) * (1 - y / yMax * 0.7)));
  }
}

export function moon(c, x, y, r, hex = '#eef0ff', halo = 0.3) {
  glow(c, x, y, r * 6, hex, halo);
  glow(c, x, y, r * 2.2, hex, halo * 0.8);
  disc(c, x, y, r, r, hex);
  c.save(); c.beginPath(); c.arc(x, y, r, 0, TAU); c.clip();
  [[-0.3, -0.2, 0.34, 0.24], [0.25, 0.05, 0.28, 0.36], [-0.1, 0.45, 0.42, 0.2], [0.42, -0.45, 0.16, 0.13]]
    .forEach(([a, b, u, v]) => disc(c, x + a * r, y + b * r, u * r, v * r, 'rgba(60,70,110,0.09)', 0.5));
  c.restore();
}

/** 능선. 봉우리에서 밑으로 갈수록 안개에 녹는다. 높이 함수를 돌려준다. */
export function ridge(c, S, o) {
  const n = noise1(o.seed); const f = o.freq ?? 0.006; const jag = o.jag ?? 0;
  const h = (x) => {
    let v = 0; let a = 1; let q = f; let sum = 0;
    for (let k = 0; k < 6; k++) {
      const m = n((x + 900) * q + k * 37);
      v += a * (jag ? (1 - Math.abs(m * 2 - 1)) * jag + m * (1 - jag) : m);
      sum += a; a *= o.rough ?? 0.46; q *= 2.07;
    }
    return o.y - (v / sum) * o.amp * (o.shape ? o.shape(x) : 1);
  };
  const L = -S.M; const R = S.W + S.M; const bottom = o.bottom ?? H;
  c.beginPath(); c.moveTo(L, bottom);
  for (let x = L; x <= R + 2; x += 2) c.lineTo(x, h(x));
  c.lineTo(R + 2, bottom); c.closePath();
  c.fillStyle = typeof o.fill === 'string' ? o.fill : vgrad(c, o.y - o.amp, o.fadeTo ?? bottom, o.fill);
  c.fill();
  if (o.edge) {
    c.beginPath(); for (let x = L; x <= R; x += 2) (x > L ? c.lineTo(x, h(x)) : c.moveTo(x, h(x)));
    c.strokeStyle = o.edge; c.lineWidth = o.edgeW ?? 1.6; c.stroke();
  }
  return h;
}

/** 능선 아래로 흐르는 준법(산주름) */
export function creases(c, S, h, seed, col, { n = 60, len = 90, w = 3, lean = 0.4 } = {}) {
  const r = rng(seed); const total = Math.round(n * (S.W / 460));
  for (let i = 0; i < total; i++) {
    const x = r() * S.W; const y = h(x) + 3 + r() * 14; const L = len * (0.3 + r() * 0.9);
    const s = h(x + 6) > h(x - 6) ? 1 : -1;
    stroke(c, x, y, x + s * L * lean, y + L, w * (0.4 + r()), col, s * L * 0.12);
  }
}

/** 안개 띠: 아주 넓은 타원 여럿 */
export function mist(c, S, y, th, hex, a, seed = 1) {
  const r = rng(seed); const n = Math.ceil(S.W / 95) + 3;
  for (let i = 0; i < n; i++) {
    const w = 150 + r() * 190; const x = (i / (n - 1)) * (S.W + 160) - 80;
    glow(c, x, y + (r() - 0.5) * th, w, hex, a * (0.5 + r() * 0.5), (th / w) * (0.7 + r() * 0.6));
  }
}

/** 뭉게구름 바다: 크고 작은 둥근 덩이를 세 줄로 포갠다 */
export function cloudSea(c, S, y, seed, hi, lo, o = {}) {
  const r = rng(seed); const n = noise1(seed + 5); const R0 = o.r ?? 30; const depth = o.depth ?? 130;
  for (let row = 0; row < 3; row++) {
    const by = y + row * R0 * 0.85; c.beginPath();
    for (let x = -S.M - 80; x < S.W + S.M + 80; x += R0 * (0.3 + r() * 0.45)) {
      const heap = n(x * 0.011 + row * 9) ** 1.5; const q = R0 * (0.3 + heap * 1.25) * (0.7 + r() * 0.5);
      const cy = by - heap * R0 * 0.75 + (r() - 0.5) * R0 * 0.3; c.moveTo(x + q * 1.35, cy); c.ellipse(x, cy, q * 1.35, q, 0, 0, TAU);
    }
    c.rect(-S.M - 60, by, S.W + S.M * 2 + 120, H - by);
    c.fillStyle = vgrad(c, by - R0 * 1.5, by + (row === 2 ? depth : R0 * 1.6), [[0, hi], [0.45, mixA(hi, lo)], [1, lo]]); c.fill();
  }
}
const mixA = (a, b) => (a[0] === '#' && b[0] === '#' ? mix(a, b, 0.45) : b);

export function water(c, S, y0, y1, stops, o = {}) {
  wash(c, S, stops, y0, y1);
  const r = rng(o.seed ?? 5); const n = Math.round((o.n ?? 90) * (S.W / 460));
  for (let i = 0; i < n; i++) {
    const k = r() ** 1.6; const y = y0 + 3 + k * (y1 - y0 - 6); const w = (12 + r() * 60) * (0.35 + k);
    rect(c, r() * (S.W + 60) - 30 - w / 2, y, w, 0.8 + k * 1.3, rgba(o.hex ?? '#c8d2ff', (0.04 + r() * 0.13) * (o.a ?? 1)));
  }
}

/** y선 아래로 거꾸로 비친 상 */
export function mirror(c, y, squash, draw) {
  c.save(); c.translate(0, y); c.scale(1, -squash); c.translate(0, -y); draw(c); c.restore();
}

/** 빛줄기 기둥(물에 비친 등불) */
export function shimmer(c, x, y, h, w, hex, a, seed = 3) {
  const r = rng(seed + Math.round(x));
  c.fillStyle = vgrad(c, y, y + h, [[0, rgba(hex, a * 0.5)], [1, rgba(hex, 0)]]); c.fillRect(x - w * 0.28, y, w * 0.56, h);
  for (let i = 0; i < h / 7; i++) {
    const k = (i * 7) / h; const ww = w * (0.5 + r() * 0.9) * (1 - k * 0.4);
    rect(c, x - ww / 2 + (r() - 0.5) * w * 0.5, y + i * 7 + r() * 3, ww, 1.6, rgba(hex, a * (1 - k)));
  }
}

export function snowBank(c, S, y, amp, seed, top, bot, edge) {
  return ridge(c, S, { y, amp, seed, freq: 0.0032, rough: 0.3, fill: [[0, top], [0.35, bot], [1, bot]], fadeTo: y + 260, edge, edgeW: 2.4 });
}

export function vignette(c, S, a = 0.55, hex = '#03040a') {
  const g = c.createRadialGradient(S.cx, 430, 260, S.cx, 480, Math.max(S.W, 1000) * 0.72);
  g.addColorStop(0, rgba(hex, 0)); g.addColorStop(1, rgba(hex, a));
  c.fillStyle = g; c.fillRect(-S.M, 0, S.W + 2 * S.M, H);
  wash(c, S, [[0, rgba(hex, 0)], [1, rgba(hex, a * 0.95)]], 700, H);
}

export function rays(c, x, y, len, hex, a, seed, n = 7, dir = Math.PI / 2, spread = 0.9) {
  const r = rng(seed);
  for (let i = 0; i < n; i++) {
    const t = dir + (i / (n - 1) - 0.5) * spread + (r() - 0.5) * 0.06; const w = 0.018 + r() * 0.04;
    const g = c.createRadialGradient(x, y, 0, x, y, len);
    g.addColorStop(0, rgba(hex, a * (0.5 + r() * 0.5))); g.addColorStop(1, rgba(hex, 0));
    poly(c, [[x, y], [x + Math.cos(t - w) * len, y + Math.sin(t - w) * len], [x + Math.cos(t + w) * len, y + Math.sin(t + w) * len]], g);
  }
}
