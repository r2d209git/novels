// 배경: 초원의 밤, 게르 안
import { H, TAU, rng, mix, vgrad, hgrad, wash, glow, poly, rect, line, curve, disc, stars, ridge, mist, vignette } from './paint.js';
import { person, horse, reedsRow } from './props.js';
import { flame } from './scenes-b.js';

/** 안에서 불빛이 배어 나오는 밤의 천막 */
function nightTent(c, x, y, s) {
  const w = 58 * s;
  poly(c, [[x - w * 0.92, y], [x - w * 0.9, y - 34 * s], [x + w * 0.9, y - 34 * s], [x + w * 0.92, y]], hgrad(c, x - w, x + w, [[0, '#1b2544'], [0.42, '#8a5a34'], [0.58, '#8a5a34'], [1, '#1b2544']]));
  c.beginPath(); c.moveTo(x - w, y - 32 * s); c.quadraticCurveTo(x - w * 0.5, y - 64 * s, x, y - 67 * s); c.quadraticCurveTo(x + w * 0.5, y - 64 * s, x + w, y - 32 * s); c.closePath(); c.fillStyle = vgrad(c, y - 67 * s, y - 32 * s, [[0, '#53607f'], [1, '#222c4c']]); c.fill();
  curve(c, [x - w, y - 32 * s], [x - w * 0.6, y - 62 * s], [x, y - 67 * s], 'rgba(190,206,255,0.5)', 1.8 * s);
  rect(c, x - w * 0.92, y - 20 * s, w * 1.84, 2.4 * s, '#141b34'); rect(c, x - 11 * s, y - 29 * s, 22 * s, 29 * s, '#ffc873'); rect(c, x - 1 * s, y - 29 * s, 2 * s, 29 * s, '#8a4a1c'); rect(c, x - 9 * s, y - 70 * s, 18 * s, 5 * s, '#ffb75e');
  glow(c, x, y + 4 * s, 78 * s, '#ffb347', 0.55, 0.3);
}

export function steppenight(S) {
  const { cx } = S; const tents = [[cx - 118, 676, 1.15], [cx + 128, 662, 0.92], [cx + 12, 636, 0.55], ...(S.wide ? [[cx - 500, 690, 1.35], [cx + 470, 684, 1.2], [cx - 300, 640, 0.6], [cx + 300, 634, 0.5]] : [])];
  return {
    layers: [
      { d: 0.05, paint(c) {
        wash(c, S, [[0, '#03061a'], [0.34, '#0b1a44'], [0.55, '#27457a'], [0.63, '#5a7ba0'], [1, '#0a1428']]);
        const r = rng(71); const way = (k) => [cx - 250 + k * 520, 560 - k * 620]; // 비스듬한 은하수
        for (let i = 0; i < 26; i++) { const [x, y] = way(i / 25); glow(c, x + (r() - 0.5) * 50, y + (r() - 0.5) * 40, 70 + r() * 60, i % 3 ? '#9fb4f0' : '#d8c4ea', 0.17); }
        stars(c, S, 72, 330, 600); for (let i = 0; i < 260; i++) { const [x, y] = way(r()); const q = (r() + r() + r() - 1.5) * 84; const z = 0.5 + r() ** 5 * 1.6; disc(c, x + q, y + q * 0.8, z, z, `rgba(236,240,255,${(0.3 + r() * 0.6).toFixed(2)})`); }
        for (let i = 0; i < 11 * S.W / 460; i++) { const x = r() * S.W; const y = 40 + r() * 380; glow(c, x, y, 15, '#dfe8ff', 0.8); disc(c, x, y, 2.1, 2.1, '#ffffff'); }
      } },
      { d: 0.18, paint(c) { ridge(c, S, { y: 582, amp: 74, seed: 131, freq: 0.0045, rough: 0.35, fill: [[0, '#1d3560'], [1, '#2c4a74']], fadeTo: 600 }); mist(c, S, 600, 22, '#9fbbe0', 0.3, 5); } },
      { d: 0.38, paint(c) {
        wash(c, S, [[0, '#24425a'], [0.2, '#152c3c'], [1, '#060d18']], 604, H); tents.slice().sort((a, b) => a[1] - b[1]).forEach(([x, y, s]) => nightTent(c, x, y, s));
        horse(c, cx + 44, 712, 0.62, '#081020'); horse(c, cx + 88, 720, 0.66, '#0b1428'); person(c, cx - 26, 716, 46, '#070d1c');
      } },
      { d: 0.7, paint(c) { reedsRow(c, S, 830, 62, 6, '#1a3444', { n: 170, lean: 0.55 }); wash(c, S, [[0, 'rgba(5,11,20,0)'], [0.4, 'rgba(5,11,20,0.92)'], [1, '#03070f']], 770, H); reedsRow(c, S, 920, 84, 9, '#0a1a26', { n: 130, lean: 0.55 }); wash(c, S, [[0, 'rgba(3,7,15,0)'], [0.8, '#03070f'], [1, '#03070f']], 840, H); vignette(c, S, 0.4); } },
    ],
    lights: tents.map(([x, y, s]) => ({ x, y: y - 16 * s, r: 96 * s, d: 0.38, a: 0.55 })),
    live(c, t, _, sway) { tents.slice(0, 2).forEach(([x, y, s], n) => { for (let i = 0; i < 9; i++) { const k = ((t * 0.09 + i / 9 + n * 0.3) % 1); glow(c, x + sway(0.38) + Math.sin(k * 5 + n) * 7 + k * 34, y - 74 * s - k * 120, 15 + k * 30, '#b0c2e2', 0.42 * (1 - k) * Math.min(1, k * 6)); } }); },
  };
}

/** 격자벽과 서까래가 둥글게 두르는 천막 안. 천창으로 밤하늘이 보인다 */
export function ger(S) {
  const { cx } = S; const R = Math.max(360, S.W * 0.56); const ring = { y: 176, rx: 104, ry: 46 };
  const top = (x) => 498 - 96 * ((x - cx) / R) ** 2; const foot = (x) => 652 + 92 * ((x - cx) / R) ** 2;
  const span = []; for (let x = -S.M; x <= S.W + S.M + 8; x += 8) span.push(x);
  const hub = (x) => { const a = Math.max(-1.45, Math.min(1.45, (x - cx) / R * 1.5)); return [cx + Math.sin(a) * ring.rx, ring.y + Math.cos(a) * ring.ry]; };
  const chest = (c, x, y, w, h, col) => { rect(c, x - w / 2, y - h, w, h, vgrad(c, y - h, y, [[0, mix(col, '#ffcf78', 0.25)], [1, mix(col, '#1a0a08', 0.5)]])); c.strokeStyle = '#e2b24a'; c.lineWidth = 2; c.strokeRect(x - w / 2 + 5, y - h + 5, w - 10, h - 10); c.beginPath(); c.arc(x, y - h / 2, h * 0.2, 0, TAU); c.stroke(); };
  return {
    layers: [
      { d: 0.05, paint(c) { wash(c, S, [[0, '#0a1436'], [1, '#1b2c5e']]); const r = rng(5); for (let i = 0; i < 46; i++) { const z = 0.8 + r() ** 3 * 2.2; disc(c, cx + (r() - 0.5) * 230, ring.y + (r() - 0.5) * 110, z, z, '#eef2ff'); } } },
      { d: 0.14, paint(c) {
        c.save(); c.beginPath(); c.rect(-S.M, 0, S.W + S.M * 2, H); c.ellipse(cx, ring.y, ring.rx, ring.ry, 0, 0, TAU, true); c.clip('evenodd');
        wash(c, S, [[0, '#1c0f0c'], [0.24, '#4a2a1a'], [0.5, '#a8703c'], [1, '#2a140c']]); glow(c, cx, 470, 420, '#ffc070', 0.35);
        const n = Math.round(R / 24); for (let i = -n; i <= n; i++) { const x = cx + i * 34; const [hx, hy] = hub(x); line(c, [[hx, hy], [x, top(x) + 4]], '#3a140c', 9); line(c, [[hx, hy], [x, top(x) + 4]], i % 2 ? '#b8482a' : '#c8622e', 5.5); }
        for (let i = 0; i < 9; i++) { const a = Math.PI + (i / 8) * Math.PI; line(c, [[cx + Math.cos(a) * ring.rx, ring.y + Math.sin(a) * ring.ry], [cx + Math.cos(a) * R * 1.5, ring.y - 60 + Math.sin(a) * 330]], '#7a2c1a', 7); }
        c.restore();
        c.beginPath(); c.ellipse(cx, ring.y, ring.rx + 4, ring.ry + 4, 0, 0, TAU); c.strokeStyle = '#8a3018'; c.lineWidth = 13; c.stroke(); c.strokeStyle = '#e2a24a'; c.lineWidth = 2.4; c.stroke();
        [-0.5, 0, 0.5].forEach((k) => { const h = Math.sqrt(1 - k * k); line(c, [[cx + k * ring.rx, ring.y - h * ring.ry], [cx + k * ring.rx, ring.y + h * ring.ry]], '#6a2414', 5); line(c, [[cx - h * ring.rx, ring.y + k * ring.ry], [cx + h * ring.rx, ring.y + k * ring.ry]], '#6a2414', 4); });
      } },
      { d: 0.22, paint(c) {
        const wallPath = () => { c.beginPath(); span.forEach((x, i) => (i ? c.lineTo(x, top(x)) : c.moveTo(x, top(x)))); [...span].reverse().forEach((x) => c.lineTo(x, foot(x))); c.closePath(); };
        wallPath(); c.fillStyle = hgrad(c, cx - R, cx + R, [[0, '#3a1c12'], [0.5, '#c08a50'], [1, '#3a1c12']]); c.fill(); c.save(); wallPath(); c.clip();
        for (let x = cx - R * 1.4; x < cx + R * 1.4; x += 26) { line(c, [[x, 380], [x + 170, 760]], 'rgba(90,36,18,0.75)', 4); line(c, [[x + 170, 380], [x, 760]], 'rgba(130,60,28,0.75)', 4); } c.restore();
        [[top, '#a3432c', 13], [top, '#e2b24a', 2.4]].forEach(([f, col, w]) => line(c, span.map((x) => [x, f(x)]), col, w));
        c.beginPath(); c.moveTo(-S.M, H); span.forEach((x) => c.lineTo(x, foot(x))); c.lineTo(S.W + S.M, H); c.closePath(); c.fillStyle = vgrad(c, 650, H, [[0, '#8a4226'], [0.3, '#4a1e16'], [1, '#0c0506']]); c.fill();
        chest(c, cx - 52, 662, 94, 58, '#b8402a'); chest(c, cx + 52, 662, 94, 58, '#c86a2a'); rect(c, cx - 26, 580, 52, 24, '#2a100c'); [-14, 0, 14].forEach((d) => { disc(c, cx + d, 582, 4.4, 5, '#ffd98a'); glow(c, cx + d, 578, 22, '#ffcf78', 0.6); });
        [-1, 1].forEach((s) => { const x = cx + s * (S.wide ? 330 : 184); const y = foot(x) + 6; poly(c, [[x - 78, y - 34], [x + 78, y - 34], [x + 78, y + 14], [x - 78, y + 14]], '#6a2418'); poly(c, [[x - 78, y - 50], [x + 78, y - 50], [x + 78, y - 26], [x - 78, y - 26]], s < 0 ? '#2f5a74' : '#8a6a3a'); disc(c, x + s * 52, y - 54, 24, 11, '#d8c6a0'); for (let i = -3; i < 4; i++) rect(c, x + i * 21 - 3, y - 14, 6, 20, '#d89a42'); });
        [[340, 82, '#7a2018'], [312, 72, '#c0803a'], [292, 66, '#5a1a18']].forEach(([w, h, col]) => disc(c, cx, 762, S.wide ? w : w * 0.66, h, col)); for (let i = 0; i < 20; i++) { const a = (i / 20) * TAU; disc(c, cx + Math.cos(a) * (S.wide ? 268 : 176), 762 + Math.sin(a) * 58, 7, 4, '#d89a42'); }
      } },
      { d: 0.4, paint(c) {
        [-1, 1].forEach((s) => { const x = cx + s * 92; rect(c, x - 6, 214, 12, 520, hgrad(c, x - 6, x + 6, s < 0 ? [[0, '#5a1c12'], [1, '#e07a3a']] : [[0, '#e07a3a'], [1, '#5a1c12']])); [0.3, 0.62, 0.94].forEach((k) => rect(c, x - 9, 214 + 520 * k, 18, 7, '#e2b24a')); });
        glow(c, cx, 742, 210, '#ff9a3c', 0.6, 0.35); [-1, 0, 1].forEach((k) => line(c, [[cx + k * 38, 736], [cx + k * 52, 776]], '#0c0608', 8));
        c.beginPath(); c.moveTo(cx - 58, 706); c.quadraticCurveTo(cx - 52, 752, cx, 756); c.quadraticCurveTo(cx + 52, 752, cx + 58, 706); c.closePath(); c.fillStyle = hgrad(c, cx - 58, cx + 58, [[0, '#120a0c'], [0.5, '#54301e'], [1, '#120a0c']]); c.fill(); disc(c, cx, 706, 58, 13, '#ff9a3c'); disc(c, cx, 708, 46, 9, '#ffdf94');
        wash(c, S, [[0, 'rgba(10,4,5,0)'], [1, 'rgba(10,4,5,0.94)']], 770, H); vignette(c, S, 0.55, '#080203');
      } },
    ],
    lights: [{ x: cx, y: 690, r: 270, hex: '#ff9a3c', d: 0.4, a: 0.6 }, { x: cx, y: ring.y, r: 130, hex: '#8fa8f0', d: 0.14, a: 0.25, sy: 0.6 }],
    live(c, t, _, sway) {
      for (let i = 0; i < 7; i++) { const k = (t * 0.07 + i / 7) % 1; glow(c, cx + sway(0.4) * (1 - k) + Math.sin(k * 7) * 12, 630 - k * 440, 34 + k * 40, '#e2ceba', 0.2 * Math.sin(k * Math.PI)); }
      flame(c, cx + sway(0.4), 712, 40, 96, t);
    },
  };
}
