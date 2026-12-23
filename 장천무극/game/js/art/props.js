// 소품: 지붕, 나무, 등불, 성벽, 배, 말, 깃발. 모두 paint.js 좌표계.
import { TAU, rng, rgba, mix, vgrad, hgrad, poly, rect, line, curve, disc, stroke, glow } from './paint.js';

/** 처마가 휘어 오른 기와지붕. (x,y)=처마 밑 가운데, w=처마 너비, h=지붕 높이 */
export function roof(c, x, y, w, h, o = {}) {
  const e = w / 2; const t = e * (o.top ?? 0.62); const lift = h * (o.lift ?? 0.34); const col = o.col ?? '#0b0f1e';
  c.beginPath(); c.moveTo(x - t, y - h);
  c.quadraticCurveTo(x - t * 1.02, y - h * 0.3, x - e, y - lift);
  c.quadraticCurveTo(x - e * 0.82, y + h * 0.05, x - e * 0.6, y); c.lineTo(x + e * 0.6, y);
  c.quadraticCurveTo(x + e * 0.82, y + h * 0.05, x + e, y - lift);
  c.quadraticCurveTo(x + t * 1.02, y - h * 0.3, x + t, y - h); c.closePath();
  c.fillStyle = o.lit ? vgrad(c, y - h, y, [[0, col], [1, mix(col, o.lit, 0.34)]]) : col; c.fill();
  if (o.tile) {
    c.save(); c.clip(); const n = Math.max(6, Math.round(w / 9));
    for (let i = 0; i <= n; i++) {
      const k = i / n * 2 - 1; curve(c, [x + k * t, y - h], [x + k * t * 1.06, y - h * 0.3], [x + k * e, y + 2], o.tile, 1);
    }
    c.restore();
  }
  const rh = Math.max(2, h * 0.09);
  poly(c, [[x - t - rh, y - h - rh * 2.2], [x - t + rh * 1.5, y - h - rh], [x + t - rh * 1.5, y - h - rh], [x + t + rh, y - h - rh * 2.2], [x + t, y - h + rh * 0.5], [x - t, y - h + rh * 0.5]], col);
  if (o.edge) {
    c.beginPath(); c.moveTo(x - e, y - lift); c.quadraticCurveTo(x - t * 1.02, y - h * 0.3, x - t, y - h);
    c.lineTo(x + t, y - h); c.quadraticCurveTo(x + t * 1.02, y - h * 0.3, x + e, y - lift);
    c.strokeStyle = o.edge; c.lineWidth = o.edgeW ?? 1.6; c.stroke();
  }
  if (o.snow) {
    c.beginPath(); c.moveTo(x - e, y - lift - 1); c.quadraticCurveTo(x - t * 1.02, y - h * 0.3, x - t, y - h - rh);
    c.lineTo(x + t, y - h - rh); c.quadraticCurveTo(x + t * 1.02, y - h * 0.3, x + e, y - lift - 1);
    c.quadraticCurveTo(x + t * 0.96, y - h * 0.24, x + t * 0.86, y - h * 0.55); c.lineTo(x - t * 0.86, y - h * 0.55);
    c.quadraticCurveTo(x - t * 0.96, y - h * 0.24, x - e, y - lift - 1); c.closePath(); c.fillStyle = o.snow; c.fill();
  }
}

/** 전각 한 채. y=바닥 */
export function hall(c, x, y, w, h, o = {}) {
  const body = o.body ?? '#0a0e1c'; const rh = h * (o.roofK ?? 0.46); const bh = h - rh; const col = o.roof ?? '#080b17';
  if (o.base !== 0) { const b = o.base ?? 0.09; rect(c, x - w * 0.47, y - h * b * 0.4, w * 0.94, h * b, o.stone ?? mix(body, '#5d6890', 0.2)); }
  rect(c, x - w * 0.4, y - bh - 2, w * 0.8, bh + 2, body);
  const n = o.bays ?? 5; const bw = (w * 0.8) / n;
  for (let i = 0; i < n; i++) {
    const bx = x - w * 0.4 + i * bw;
    if (o.lit) {
      const a = (o.litA ?? 0.85) * (o.dark?.includes(i) ? 0.15 : 1);
      rect(c, bx + bw * 0.14, y - bh * 0.8, bw * 0.72, bh * 0.74, rgba(o.lit, a));
      for (let k = 1; k < 4; k++) rect(c, bx + bw * (0.14 + 0.18 * k) - 0.5, y - bh * 0.8, 1.2, bh * 0.74, rgba(body, 0.85));
      rect(c, bx + bw * 0.14, y - bh * 0.34, bw * 0.72, 1.4, rgba(body, 0.85));
    }
    rect(c, bx - bw * 0.05, y - bh, bw * 0.1, bh, o.post ?? col);
  }
  rect(c, x + w * 0.4 - bw * 0.05, y - bh, bw * 0.1, bh, o.post ?? col);
  if (o.lit) glow(c, x, y - bh * 0.45, w * 0.62, o.lit, 0.24, 0.6);
  roof(c, x, y - bh + 2, w * 1.12, rh, { col, tile: o.tile, edge: o.edge, snow: o.snow, lit: o.under, top: o.top, lift: o.lift });
}

/** 여러 층 누각. floors층, 위로 갈수록 좁아진다 */
export function tower(c, x, y, w, h, floors, o = {}) {
  const fh = h / (floors + 0.35);
  for (let i = 0; i < floors; i++) {
    const k = 1 - i * (o.taper ?? 0.17);
    hall(c, x, y - i * fh * 0.94, w * k, fh * 1.22, { bays: Math.max(3, 5 - i), base: i ? 0 : 0.08, roofK: 0.42, ...o });
    if (i) rect(c, x - w * k * 0.44, y - i * fh * 0.94 - fh * 0.12, w * k * 0.88, 2, o.edge ?? rgba('#5d6890', 0.6));
  }
}

export function pagoda(c, x, y, w, h, floors, o = {}) {
  const fh = h / (floors + 1); const col = o.col ?? '#0b1020';
  for (let i = 0; i < floors; i++) {
    const k = 1 - (i / floors) * 0.55; const by = y - i * fh;
    rect(c, x - (w * k) / 2 * 0.62, by - fh, w * k * 0.62, fh + 1, col);
    if (o.lit) rect(c, x - w * k * 0.09, by - fh * 0.62, w * k * 0.18, fh * 0.4, rgba(o.lit, 0.8));
    roof(c, x, by - fh * 0.68, w * k, fh * 0.42, { col, edge: o.edge, top: 0.5 });
  }
  line(c, [[x, y - floors * fh], [x, y - h * 1.08]], col, 3);
}

export function lantern(c, x, y, s = 1, o = {}) {
  const hex = o.hex ?? '#ffcf7d';
  if (o.cord !== 0) line(c, [[x, y - 34 * s - (o.cord ?? 14)], [x, y - 30 * s]], o.frame ?? '#05070f', 1.4 * s);
  glow(c, x, y, 95 * s * (o.spread ?? 1), o.glow ?? '#ffb347', 0.5);
  const g = c.createRadialGradient(x, y, 0, x, y, 32 * s); g.addColorStop(0, '#fff2cf'); g.addColorStop(0.45, hex); g.addColorStop(1, mix(hex, '#a34a10', 0.5));
  if (o.round) disc(c, x, y, 25 * s, 21 * s, g);
  else { c.beginPath(); c.moveTo(x - 15 * s, y - 26 * s); c.quadraticCurveTo(x - 21 * s, y, x - 15 * s, y + 26 * s); c.lineTo(x + 15 * s, y + 26 * s); c.quadraticCurveTo(x + 21 * s, y, x + 15 * s, y - 26 * s); c.closePath(); c.fillStyle = g; c.fill(); }
  const top = o.round ? 21 : 27; const f = o.frame ?? '#2a1a0a';
  [-0.5, 0, 0.5].forEach((k) => curve(c, [x + k * 18 * s, y - top * s], [x + k * 40 * s, y], [x + k * 18 * s, y + top * s], rgba('#7a3a10', 0.45), 1 * s));
  rect(c, x - 14 * s, y - (top + 3) * s, 28 * s, 5 * s, f); rect(c, x - 14 * s, y + (top - 2) * s, 28 * s, 5 * s, f);
  line(c, [[x, y + (top + 3) * s], [x, y + (top + 20) * s]], o.tassel ?? '#8d1f18', 2.4 * s);
}

export function lampPole(c, x, y, h, s = 1, o = {}) {
  const col = o.col ?? '#03050b';
  poly(c, [[x - 5 * s, y], [x - 2.5 * s, y - h], [x + 2.5 * s, y - h], [x + 5 * s, y]], col);
  line(c, [[x - 6 * s, y - h + 8 * s], [x + 42 * s, y - h - 6 * s]], col, 4.5 * s);
  lantern(c, x + 38 * s, y - h + 48 * s, s * 0.82, { cord: 22 * s, ...o });
  return [x + 38 * s, y - h + 48 * s];
}

/** 성벽. gaps=[x0,x1,깊이] 무너진 자리 */
export function wall(c, S, y, h, seed, col, o = {}) {
  const r = rng(seed); const x0 = o.x0 ?? -S.M - 10; const x1 = o.x1 ?? S.W + S.M + 10; const m = o.merlon ?? 15;
  c.beginPath(); c.moveTo(x0, y); let x = x0; let up = true;
  while (x < x1) {
    const gap = (o.gaps ?? []).find((g) => x > g[0] && x < g[1]);
    const top = gap ? y - h + gap[2] * (0.6 + r() * 0.6) : y - h - (up ? m * 0.6 : 0);
    c.lineTo(x, top); x += m * (gap ? 0.5 + r() : 1); c.lineTo(x, top); up = !up;
  }
  c.lineTo(x, y); c.closePath(); c.fillStyle = col; c.fill();
  if (o.brick) {
    c.save(); c.clip();
    for (let i = 0; i < ((x1 - x0) * h) / 420; i++) rect(c, x0 + r() * (x1 - x0), y - r() * h, 8 + r() * 12, 1.2, o.brick);
    c.restore();
  }
  if (o.edge) { c.strokeStyle = o.edge; c.lineWidth = 1.3; c.stroke(); }
}

export function gate(c, x, y, w, h, col, o = {}) {
  poly(c, [[x - w / 2, y], [x - w * 0.45, y - h * 0.55], [x + w * 0.45, y - h * 0.55], [x + w / 2, y]], col);
  c.beginPath(); c.moveTo(x - w * 0.15, y); c.lineTo(x - w * 0.15, y - h * 0.24); c.arc(x, y - h * 0.24, w * 0.15, Math.PI, 0); c.lineTo(x + w * 0.15, y); c.closePath();
  c.fillStyle = o.arch ?? '#04060d'; c.fill();
  hall(c, x, y - h * 0.54, w * 0.86, h * 0.46, { body: col, roof: col, lit: o.lit, edge: o.edge, base: 0, bays: 5, snow: o.snow, litA: o.litA });
}

export function bareTree(c, x, y, h, seed, col, o = {}) {
  const r = rng(seed);
  const limb = (px, py, a, L, w, d) => {
    const qx = px + Math.cos(a) * L; const qy = py + Math.sin(a) * L; const b = (r() - 0.5) * L * 0.3;
    c.beginPath(); c.moveTo(px, py); c.quadraticCurveTo((px + qx) / 2 + b, (py + qy) / 2, qx, qy);
    c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.stroke();
    if (o.snow && w > 1.2 && Math.abs(Math.cos(a)) > 0.3) { c.beginPath(); c.moveTo(px, py - w * 0.5); c.quadraticCurveTo((px + qx) / 2 + b, (py + qy) / 2 - w * 0.5, qx, qy - w * 0.5); c.strokeStyle = o.snow; c.lineWidth = w * 0.4; c.stroke(); }
    if (d <= 0) return;
    const n = d > 3 ? 2 : 2 + (r() > 0.6 ? 1 : 0);
    for (let i = 0; i < n; i++) limb(qx, qy, a + (i - (n - 1) / 2) * (0.62 + r() * 0.4) + (r() - 0.5) * 0.3 + (o.lean ?? 0) * 0.08, L * (0.62 + r() * 0.2), w * 0.62, d - 1);
  };
  limb(x, y, -Math.PI / 2 + (o.lean ?? 0) * 0.16, h * 0.3, h * 0.045 * (o.fat ?? 1), o.depth ?? 6);
}

/** 바위에 붙은 소나무: 굽은 줄기 + 층층 솔잎 구름 */
export function pine(c, x, y, h, seed, col, o = {}) {
  const r = rng(seed); const dir = o.dir ?? 1; const leaf = o.leaf ?? col; const w = h * 0.055;
  const P = [[x, y], [x + dir * h * 0.1, y - h * 0.3], [x - dir * h * 0.02, y - h * 0.62], [x + dir * h * 0.16, y - h * 0.95]];
  c.beginPath(); c.moveTo(...P[0]); c.bezierCurveTo(...P[1], ...P[2], ...P[3]); c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.stroke();
  const at = (k) => [0, 1].map((i) => (1 - k) ** 3 * P[0][i] + 3 * (1 - k) ** 2 * k * P[1][i] + 3 * (1 - k) * k * k * P[2][i] + k ** 3 * P[3][i]);
  const n = o.tiers ?? 6;
  for (let i = 0; i < n; i++) {
    const k = 0.38 + (i / (n - 1)) * 0.62; const [px, py] = at(k); const s = i % 2 ? -dir : dir;
    const L = h * (0.42 - k * 0.22) * (0.8 + r() * 0.5); const ex = px + s * L; const ey = py - h * 0.03 - r() * h * 0.05;
    curve(c, [px, py], [px + s * L * 0.5, py + h * 0.03], [ex, ey], col, w * 0.4);
    needles(c, ex - s * L * 0.2, ey - h * 0.015, L * 0.72, h * 0.055, r, leaf, o.snow);
  }
  needles(c, P[3][0], P[3][1], h * 0.16, h * 0.06, r, leaf, o.snow);
}
function needles(c, x, y, w, h, r, col, snow) {
  for (let i = 0; i < 9; i++) disc(c, x + (r() - 0.5) * w * 1.5, y + (r() - 0.6) * h, w * (0.22 + r() * 0.2), h * (0.34 + r() * 0.3), col);
  for (let i = 0; i < 26; i++) { const a = Math.PI + r() * Math.PI; const px = x + (r() - 0.5) * w * 1.7; line(c, [[px, y], [px + Math.cos(a) * h * 0.9, y + Math.sin(a) * h * 1.05]], col, 1); }
  if (snow) for (let i = 0; i < 5; i++) disc(c, x + (r() - 0.5) * w * 1.2, y - h * 0.5, w * 0.24, h * 0.18, snow);
}

export function fir(c, x, y, h, col, seed = 1, snow) {
  const r = rng(seed); const n = 7;
  rect(c, x - h * 0.012, y - h * 0.2, h * 0.024, h * 0.2, col);
  for (let i = 0; i < n; i++) {
    const k = i / n; const w = h * 0.2 * (1 - k) + 2; const by = y - h * (0.1 + k * 0.82); const th = h * 0.21;
    c.beginPath(); c.moveTo(x, by - th); c.quadraticCurveTo(x - w * 0.3, by - th * 0.3, x - w * (0.9 + r() * 0.25), by);
    c.quadraticCurveTo(x, by - th * 0.16, x + w * (0.9 + r() * 0.25), by); c.quadraticCurveTo(x + w * 0.3, by - th * 0.3, x, by - th); c.fillStyle = col; c.fill();
    if (snow) { c.beginPath(); c.moveTo(x, by - th); c.quadraticCurveTo(x - w * 0.3, by - th * 0.3, x - w * 0.9, by); c.quadraticCurveTo(x - w * 0.2, by - th * 0.4, x, by - th); c.fillStyle = snow; c.fill(); }
  }
}

/** 화면 위에서 드리운 버들. side=-1 왼쪽, 1 오른쪽. 안쪽으로 갈수록 짧아진다 */
export function willow(c, S, side, seed, col, leaf, o = {}) {
  const r = rng(seed); const edge = side < 0 ? -S.M : S.W + S.M; const span = o.span ?? 250; const n = o.n ?? 46;
  const limb = (y0, reach, drop, w) => stroke(c, edge, y0, edge - side * reach, y0 + drop, w, col, side * 26);
  limb(70, span * 1.05, 40, 9); limb(20, span * 0.8, 10, 7); limb(150, span * 0.6, 60, 7);
  for (let i = 0; i < n; i++) {
    const k = r(); const x = edge - side * k * span; const y = 10 + r() * 60 + k * 40; const L = (o.len ?? 520) * (1 - k * 0.62) * (0.45 + r() * 0.65); const sw = -side * (8 + r() * 18); const near = r() > 0.55;
    curve(c, [x, y], [x + sw * 0.2, y + L * 0.6], [x + sw, y + L], near ? col : leaf, near ? 1.8 : 1.3);
    for (let m = 0.06; m < 1; m += 13 / L) { const px = x + sw * m * m; const py = y + L * m; const d = r() > 0.5 ? 1 : -1; stroke(c, px, py, px + d * (4 + r() * 5), py + 15 + r() * 5, 2.6, near ? col : leaf, d * 2); }
  }
}

export function bamboo(c, x, y, h, seed, col, leaf) {
  const r = rng(seed); const lean = (r() - 0.5) * h * 0.14; const w = Math.max(2, h * 0.012); const n = 11;
  for (let i = 0; i < n; i++) {
    const a = i / n; const b = (i + 0.94) / n; const px = (k) => x + lean * k * k;
    line(c, [[px(a), y - h * a], [px(b), y - h * b]], col, w * (1 - a * 0.5));
    if (i > 3) for (let q = 0; q < 5; q++) { const t = (r() > 0.5 ? 0 : Math.PI) + (r() - 0.5) * 1.1 + 0.25; const L = h * (0.04 + r() * 0.05); stroke(c, px(b), y - h * b, px(b) + Math.cos(t) * L, y - h * b + Math.abs(Math.sin(t)) * L + L * 0.3, 3, leaf ?? col, 3); }
  }
}

/** 갈대·풀 포기 */
export function reedsRow(c, S, y, h, seed, col, o = {}) {
  const r = rng(seed); const n = Math.round((o.n ?? 90) * (S.W / 460));
  for (let i = 0; i < n; i++) {
    const x = r() * (S.W + 80) - 40; const L = h * (0.55 + r() * 0.6); const b = (o.lean ?? 0.2) * L * (0.4 + r());
    curve(c, [x, y + 20], [x + b * 0.2, y - L * 0.6], [x + b, y - L], col, o.w ?? 1.8);
    if (o.plume && r() < (o.plumeN ?? 0.6)) for (let k = 0; k < 7; k++) stroke(c, x + b - k * 1.2, y - L + k * 5 - 8, x + b + 11 + r() * 8 - k * 0.5, y - L + k * 5 + 8 + r() * 5, 2.4, o.plume, -3);
    else if (r() < 0.5) stroke(c, x + b * 0.3, y - L * 0.45, x + b * 0.3 + L * 0.2, y - L * 0.62, 2, col, 4);
  }
}

export function banner(c, x, y, h, col, o = {}) {
  line(c, [[x, y], [x, y - h]], o.pole ?? '#05070f', o.pw ?? 3); const s = o.dir ?? 1; const w = o.w ?? h * 0.28; const L = o.len ?? h * 0.5; const t = y - h + 4;
  c.beginPath(); c.moveTo(x, t); c.quadraticCurveTo(x + s * w * 0.5, t - 8, x + s * w, t + 6); c.quadraticCurveTo(x + s * w * 0.8, t + L * 0.5, x + s * w * 1.1, t + L);
  c.lineTo(x + s * w * 0.6, t + L * 0.86); c.lineTo(x + s * w * 0.3, t + L * 1.02); c.quadraticCurveTo(x + s * w * 0.1, t + L * 0.5, x, t + L * 0.9); c.closePath(); c.fillStyle = col; c.fill();
  if (o.edge) { c.strokeStyle = o.edge; c.lineWidth = 1; c.stroke(); }
}

export function boat(c, x, y, s, col, o = {}) {
  c.beginPath(); c.moveTo(x - 60 * s, y - 13 * s); c.quadraticCurveTo(x, y + 20 * s, x + 66 * s, y - 17 * s); c.quadraticCurveTo(x, y + 1 * s, x - 60 * s, y - 13 * s); c.fillStyle = col; c.fill();
  if (o.cabin !== 0) { c.beginPath(); c.moveTo(x - 20 * s, y - 3 * s); c.quadraticCurveTo(x - 18 * s, y - 28 * s, x + 4 * s, y - 28 * s); c.quadraticCurveTo(x + 26 * s, y - 28 * s, x + 28 * s, y - 4 * s); c.closePath(); c.fill(); }
  if (o.man) { person(c, x - 42 * s, y - 6 * s, 44 * s, col, { hat: 1 }); line(c, [[x - 38 * s, y - 40 * s], [x - 72 * s, y + 16 * s]], col, 1.8 * s); }
}

export function person(c, x, y, h, col, o = {}) {
  const w = h * (o.w ?? 0.17);
  c.beginPath(); c.moveTo(x - w * 0.55, y - h * 0.8); c.quadraticCurveTo(x, y - h * 0.87, x + w * 0.55, y - h * 0.8);
  c.quadraticCurveTo(x + w * 0.8, y - h * 0.4, x + w * 1.05, y); c.lineTo(x - w * 1.05, y); c.quadraticCurveTo(x - w * 0.8, y - h * 0.4, x - w * 0.55, y - h * 0.8); c.fillStyle = col; c.fill();
  disc(c, x, y - h * 0.9, h * 0.068, h * 0.08, col);
  if (o.hat) poly(c, [[x - h * 0.17, y - h * 0.91], [x, y - h * 1.05], [x + h * 0.17, y - h * 0.91]], col); else disc(c, x, y - h * 0.99, h * 0.035, h * 0.03, col);
  if (o.staff) line(c, [[x + w * 1.3, y], [x + w * 1.3, y - h * 1.06]], col, Math.max(1, h * 0.022));
}

export function horse(c, x, y, s, col, o = {}) {
  c.save(); c.translate(x, y); c.scale(s * (o.dir ?? 1), s); c.fillStyle = col; const run = o.run ? 1 : 0;
  c.beginPath(); c.moveTo(-34, -48); c.quadraticCurveTo(0, -58, 22, -50); c.lineTo(38, -78); c.quadraticCurveTo(44, -84, 50, -77); c.lineTo(65, -64); c.lineTo(61, -57); c.lineTo(48, -61);
  c.quadraticCurveTo(38, -36, 28, -29); c.quadraticCurveTo(0, -23, -30, -28); c.quadraticCurveTo(-42, -36, -34, -48); c.fill();
  const legs = run ? [[-30, -32, -52, -2], [-24, -30, -40, -6], [22, -32, 48, -8], [26, -34, 56, -18]] : [[-31, -32, -33, 0], [-23, -30, -22, 0], [20, -30, 19, 0], [27, -32, 29, 0]];
  legs.forEach(([a, b, d, e]) => line(c, [[a, b], [(a + d) / 2 + 2, (b + e) / 2], [d, e]], col, 5));
  curve(c, [-34, -46], [-52, -44], [run ? -62 : -46, run ? -40 : -12], col, 6);
  if (o.rider) { c.beginPath(); c.moveTo(-12, -48); c.quadraticCurveTo(-13, -82, 0, -90); c.quadraticCurveTo(13, -82, 12, -48); c.fill(); disc(c, 1, -97, 8, 9, col); if (o.spear) line(c, [[14, -40], [20, -140]], col, 2); }
  c.restore();
}

export function bird(c, x, y, s, col, tilt = 0) {
  c.save(); c.translate(x, y); c.rotate(tilt); c.scale(s, s); c.beginPath(); c.moveTo(-26, 4); c.quadraticCurveTo(-13, -11, 0, 0); c.quadraticCurveTo(14, -12, 27, 1); c.quadraticCurveTo(12, -4, 3, 6); c.quadraticCurveTo(0, 9, -4, 6); c.quadraticCurveTo(-12, -3, -26, 4); c.fillStyle = col; c.fill(); c.restore();
}

/** 가파른 돌봉우리(화산·아미) */
export function crag(c, x, y, w, h, seed, o) {
  const r = rng(seed); const n = 13; const L = []; const R = [];
  for (let i = 0; i <= n; i++) {
    const k = i / n; const ww = w * (0.13 + 0.87 * k ** (o.pow ?? 1.25)) / 2; const sk = (o.skew ?? 0) * (1 - k) * w;
    L.push([x + sk - ww * (0.82 + r() * 0.36), y - h * (1 - k) + (i ? (r() - 0.5) * h * 0.03 : 0)]); R.push([x + sk + ww * (0.82 + r() * 0.36), y - h * (1 - k) + (i ? (r() - 0.5) * h * 0.03 : 0)]);
  }
  poly(c, [...L, ...R.slice().reverse()], vgrad(c, y - h, y, o.fill));
  c.save(); c.clip();
  const side = o.side ?? 1;
  for (let i = 0; i < (o.n ?? 26); i++) {
    const k = r() * 0.8; const j = Math.floor(k * n); const a = L[j]; const b = R[j]; const q = r(); const px = a[0] + (b[0] - a[0]) * q; const len = h * (0.1 + r() * 0.2);
    const lit = side > 0 ? q > 0.52 : q < 0.48;
    stroke(c, px, a[1], px + (q - 0.5) * w * 0.22, a[1] + len, w * (0.012 + r() * 0.028) * (o.sw ?? 1), lit ? o.hi : o.lo, (r() - 0.5) * 8);
  }
  if (o.snow) for (let i = 0; i < n; i++) { const a = L[i]; const b = R[i]; for (let q = 0; q < 4; q++) { const px = a[0] + (b[0] - a[0]) * r(); const py = a[1] + r() * 16; const L2 = w * (0.05 + r() * 0.09); const s = px < x ? 1 : -1; poly(c, [[px, py], [px - s * L2, py + 9 + r() * 7], [px - s * L2 * 0.3, py + 7], [px + s * L2 * 0.2, py + 13 + r() * 9], [px + s * L2 * 0.35, py + 4]], o.snow); } }
  c.restore();
  if (o.edge) line(c, side > 0 ? R : L, o.edge, o.edgeW ?? 1.8);
  return [L[0], R[0]];
}

export function rock(c, x, y, w, h, seed, col, hi) {
  const r = rng(seed); const p = []; const n = 9;
  for (let i = 0; i <= n; i++) { const a = Math.PI + (i / n) * Math.PI; p.push([x + Math.cos(a) * w / 2 * (0.86 + r() * 0.25), y + Math.sin(a) * h * (0.8 + r() * 0.3)]); }
  poly(c, [...p, [x + w * 0.55, y + 4], [x - w * 0.55, y + 4]], col);
  if (hi) line(c, p.slice(2, 8), hi, 1.8);
}

/** 땅에 꽂힌 환두도와 붉은 끈(표지의 칼) */
export function graveSword(c, x, y, s) {
  c.save(); c.translate(x, y); c.scale(s, s); c.rotate(0.07);
  c.beginPath(); c.moveTo(-14, -250); c.lineTo(14, -250); c.quadraticCurveTo(17, -110, 7, 6); c.lineTo(-8, 6); c.quadraticCurveTo(-10, -120, -14, -250);
  c.fillStyle = hgrad(c, -14, 16, [[0, '#1b2133'], [0.5, '#363e56'], [0.8, '#8d98b6'], [0.92, '#ffd9a0'], [1, '#6b5a40']]); c.fill();
  curve(c, [13, -248], [16, -110], [7, 2], 'rgba(255,226,176,0.85)', 1.6);
  disc(c, 0, -254, 36, 8, '#1a140e'); disc(c, 0, -258, 32, 4, 'rgba(244,246,255,0.8)');
  rect(c, -10, -350, 20, 92, hgrad(c, -10, 10, [[0, '#0c0a08'], [0.7, '#2b2118'], [1, '#6a4b2c']])); for (let i = 0; i < 8; i++) line(c, [[-10, -344 + i * 11], [10, -339 + i * 11]], 'rgba(0,0,0,0.6)', 2);
  c.beginPath(); c.arc(0, -362, 12, 0, TAU); c.strokeStyle = '#1a140e'; c.lineWidth = 6; c.stroke(); c.strokeStyle = 'rgba(200,154,90,0.6)'; c.lineWidth = 1.4; c.stroke();
  c.restore(); return [x + 24 * s, y - 352 * s];
}

/** 바람에 나부끼는 끈(움직임용) */
export function ribbon(c, x, y, L, t, col, o = {}) {
  const dir = o.dir ?? -1; const n = 14; const up = []; const dn = [];
  for (let i = 0; i <= n; i++) {
    const k = i / n; const px = x + dir * L * k; const py = y + Math.sin(t * 3.4 - k * 5) * L * 0.07 * k + k * L * (o.drop ?? 0.12); const w = (o.w ?? 7) * (1 - k * 0.75) * (0.75 + 0.25 * Math.sin(t * 4 - k * 8));
    up.push([px, py - w]); dn.push([px, py + w]);
  }
  poly(c, [...up, ...dn.reverse()], col);
}
