// 배경 나: 인의장 밤, 아미산, 금정, 사막, 성화당, 월아천, 대도
import { H, TAU, rng, rgba, mix, wash, glow, poly, rect, line, curve, disc, stroke, stars, moon, ridge, creases, mist, cloudSea, water, mirror, shimmer, rays, vignette, vgrad, hgrad } from './paint.js';
import { roof, hall, tower, pagoda, lantern, pine, fir, reedsRow, banner, person, horse, bird, crag, rock, willow } from './props.js';

export function manornight(S) {
  const { cx } = S; const tx = cx + 46;
  const st = { body: '#1a1436', roof: '#0d0a22', edge: 'rgba(196,188,246,0.6)', tile: 'rgba(170,160,230,0.12)', lit: '#ffc870', under: '#c9742a' };
  return {
    layers: [
      { d: 0.05, paint(c) { wash(c, S, [[0, '#0b0820'], [0.45, '#2b2158'], [0.7, '#5a4386'], [1, '#120d28']]); stars(c, S, 71, 70, 420); moon(c, tx - 64, 262, 118, '#f3ecff', 0.26); for (let i = 0; i < 6; i++) stroke(c, cx - 300 + i * 90, 300 + (i % 3) * 40, cx - 40 + i * 90, 292 + (i % 3) * 40, 9, 'rgba(40,30,84,0.5)', 7); } },
      { d: 0.2, paint(c) { ridge(c, S, { y: 640, amp: 90, seed: 73, fill: [[0, '#2f2560'], [1, '#6a52a0']], fadeTo: 660 }); [-1, 1].forEach((s) => hall(c, cx + s * (S.wide ? 420 : 240), 676, 220, 120, { ...st, body: '#241b4a', roof: '#17113a', litA: 0.5 })); mist(c, S, 668, 40, '#9d86d8', 0.35, 4); } },
      { d: 0.45, paint(c) {
        tower(c, tx, 712, 236, 478, 3, st); person(c, tx - 26, 384, 36, '#0a0720'); person(c, tx - 2, 384, 38, '#efe8da'); // 난간의 두 사람
        line(c, [[tx - 72, 376], [tx + 72, 376]], '#0d0a22', 3); for (let i = 0; i < 13; i++) line(c, [[tx - 72 + i * 12, 376], [tx - 72 + i * 12, 388]], '#0d0a22', 2);
        [[-98, 598], [98, 598], [-82, 452], [82, 452]].forEach(([x, y]) => lantern(c, tx + x, y, 0.36, { round: 1, hex: '#ff8c4a' }));
        rect(c, -S.M, 706, S.W + 2 * S.M, 8, '#0d0a22');
      } },
      { d: 0.75, paint(c) {
        water(c, S, 712, H, [[0, '#4a3a78'], [0.4, '#1d1540'], [1, '#07051a']], { hex: '#d9ccff', n: 90 }); shimmer(c, tx - 40, 716, 150, 40, '#ffc46b', 0.55); shimmer(c, tx + 50, 716, 130, 34, '#ffc46b', 0.45);
        // 구불구불한 난간 다리
        c.beginPath(); c.moveTo(-S.M, 846); c.lineTo(cx - 70, 832); c.lineTo(cx - 40, 772); c.lineTo(tx + 20, 764); c.lineTo(tx + 24, 776); c.lineTo(cx - 22, 786); c.lineTo(cx - 52, 852); c.lineTo(-S.M, 870); c.closePath(); c.fillStyle = '#0b0820'; c.fill();
        for (let x = -S.M; x < cx - 60; x += 24) { line(c, [[x, 846], [x, 812]], '#0b0820', 4); } line(c, [[-S.M, 818], [cx - 66, 804], [cx - 40, 748], [tx + 20, 742]], '#0b0820', 5); line(c, [[-S.M, 815], [cx - 66, 801]], 'rgba(196,188,246,0.5)', 1.3);
        willow(c, S, 1, 74, '#07051a', '#1c1440', { span: S.wide ? 420 : 170, n: 40, len: 460 }); vignette(c, S, 0.45, '#05031a');
      } },
    ],
    lights: [{ x: tx, y: 640, r: 210, hex: '#ffb054', d: 0.45, a: 0.4 }, { x: tx, y: 500, r: 150, hex: '#ffb054', d: 0.45, a: 0.32 }, { x: tx, y: 350, r: 110, hex: '#ffb054', d: 0.45, a: 0.3 }],
  };
}

export function emei(S) {
  const { cx } = S; const f = (t, b) => [[0, t], [0.6, mix(t, b, 0.6)], [1, rgba(b, 0)]];
  const P = (c, x, y, w, h, s, t, b, o = {}) => crag(c, x, y, w, h, s, { fill: f(t, b), hi: 'rgba(238,246,236,0.35)', lo: 'rgba(14,38,38,0.3)', ...o });
  return {
    layers: [
      { d: 0.05, paint(c) { wash(c, S, [[0, '#8fb3ab'], [0.35, '#cbdccd'], [0.7, '#f3f1df'], [1, '#d3e0d2']]); glow(c, cx + 90, 210, 300, '#fffbe6', 0.8);
        P(c, cx - 170, 620, 150, 320, 3, '#a5c0b6', '#eef0de'); P(c, cx + 20, 640, 170, 420, 6, '#9cbab0', '#eef0de'); P(c, cx + 205, 640, 160, 360, 9, '#a5c0b6', '#eef0de'); if (S.wide) for (let i = 0; i < 6; i++) P(c, cx + (i < 3 ? -760 + i * 190 : 60 + i * 150), 640, 170, 300 + (i % 3) * 60, 60 + i, '#a5c0b6', '#eef0de'); mist(c, S, 600, 90, '#fbfaec', 0.85, 3); } },
      { d: 0.25, paint(c) {
        P(c, cx - 92, 760, 210, 520, 12, '#587f78', '#e4ecdc'); if (S.wide) { P(c, cx - 480, 760, 260, 480, 14, '#587f78', '#e4ecdc'); P(c, cx + 520, 760, 260, 540, 16, '#587f78', '#e4ecdc'); }
        hall(c, cx - 82, 256, 74, 46, { body: '#2d4a46', roof: '#1f3835', bays: 3, lit: '#ffe0a0', base: 0 }); pine(c, cx - 128, 276, 62, 4, '#1f3835', { dir: -1 }); pine(c, cx - 30, 300, 56, 7, '#1f3835');
        cloudSea(c, S, 620, 31, 'rgba(255,255,250,0.96)', 'rgba(214,228,216,0.75)', { r: 36, step: 44 }); } },
      { d: 0.5, paint(c) {
        P(c, cx + 176, 880, 260, 520, 21, '#24453f', '#a9c4b5', { skew: 0.05 }); [[128, 560], [158, 400], [206, 452], [112, 668]].forEach(([x, y], i) => pine(c, cx + x, y, 84 - i * 6, 40 + i, '#12302b', { dir: i % 2 ? 1 : -1 }));
        // 벼랑을 감아 오르는 돌계단
        const pts = [[cx - 130, 905], [cx - 20, 800], [cx + 86, 742], [cx + 138, 650], [cx + 112, 575], [cx + 168, 500]];
        for (let i = 0; i < pts.length - 1; i++) { const [a, b] = [pts[i], pts[i + 1]]; const n = 13; for (let k = 0; k < n; k++) { const t = k / n; const w = 40 - i * 7 - t * 5; rect(c, a[0] + (b[0] - a[0]) * t - w / 2, a[1] + (b[1] - a[1]) * t, w, 4.5 - i * 0.6, '#e9ecd9'); rect(c, a[0] + (b[0] - a[0]) * t - w / 2, a[1] + (b[1] - a[1]) * t + 4 - i * 0.5, w, 2, 'rgba(18,48,43,0.6)'); } }
        person(c, cx + 60, 752, 40, '#12302b', { staff: 1 }); person(c, cx + 34, 770, 34, '#7a2a22');
        cloudSea(c, S, 806, 37, 'rgba(255,255,250,0.95)', 'rgba(150,182,170,0.9)', { r: 46, step: 60 }); } },
      { d: 1, paint(c) { pine(c, cx - 236, 1010, 380, 55, '#0c2320', { dir: 1, tiers: 6 }); if (S.wide) pine(c, cx + 700, 1000, 520, 58, '#0c2320', { dir: -1, tiers: 7 }); wash(c, S, [[0, 'rgba(12,35,32,0)'], [1, 'rgba(8,24,22,0.95)']], 800, H); } },
    ],
  };
}

export function goldpeak(S) {
  const { cx } = S;
  return {
    layers: [
      { d: 0.05, paint(c) { wash(c, S, [[0, '#070b22'], [0.4, '#1d3266'], [0.62, '#6d8cc0'], [1, '#31456f']]); stars(c, S, 81, 120, 460); moon(c, cx - 84, 246, 64, '#f6f3e2', 0.4); } },
      { d: 0.18, paint(c) { [[-190, 60, 120], [150, 80, 170], [40, 50, 84]].forEach(([x, w, h], i) => crag(c, cx + x, 640, w * 2, h, 90 + i, { fill: [[0, '#2a4478'], [1, '#7d9acb']], hi: 'rgba(214,228,255,0.3)', lo: 'rgba(16,28,64,0.3)' })); cloudSea(c, S, 590, 41, '#dfe8fb', '#6a86bb', { r: 26, step: 34, depth: 90 }); glow(c, cx - 84, 610, 230, '#fbfaf0', 0.45, 0.3); } },
      { d: 0.35, paint(c) { cloudSea(c, S, 660, 43, '#c9d7f4', '#46619a', { r: 38, step: 52, depth: 150 }); } },
      { d: 0.6, paint(c) {
        // 혀처럼 내민 바위와 금빛 전각
        c.beginPath(); c.moveTo(S.W + S.M, 560); c.lineTo(cx + 150, 588); c.lineTo(cx + 60, 640); c.lineTo(cx - 60, 660); c.lineTo(cx - 158, 676); c.lineTo(cx - 172, 690); c.lineTo(cx - 90, 716); c.lineTo(cx - 20, 760); c.lineTo(cx + 30, 850); c.lineTo(cx + 60, H); c.lineTo(S.W + S.M, H); c.closePath(); c.fillStyle = vgrad(c, 570, H, [[0, '#283a68'], [0.2, '#131c3c'], [1, '#060919']]); c.fill();
        line(c, [[S.W + S.M, 560], [cx + 150, 588], [cx + 60, 640], [cx - 60, 660], [cx - 158, 676]], 'rgba(230,238,255,0.8)', 2.6);
        const r = rng(7); for (let i = 0; i < 26; i++) { const x = cx - 60 + r() * 300; stroke(c, x, 690 + r() * 60, x + 20, 760 + r() * 120, 4, 'rgba(110,136,196,0.2)', 6); }
        hall(c, cx + 160, 592, 196, 172, { body: '#5a3a14', roof: '#a8741f', tile: 'rgba(255,232,160,0.35)', edge: '#ffe9a8', lit: '#ffdf90', post: '#3a230b', stone: '#54669a', roofK: 0.52 }); roof(c, cx + 160, 432, 122, 52, { col: '#b98326', edge: '#ffe9a8', tile: 'rgba(255,232,160,0.35)' });
        pine(c, cx + 36, 652, 150, 47, '#0a1128', { dir: -1, snow: 'rgba(214,226,255,0.25)' }); person(c, cx - 128, 678, 54, '#0a1128'); 
      } },
      { d: 0.95, paint(c) { cloudSea(c, S, 860, 49, 'rgba(154,178,224,0.95)', '#121b3e', { r: 54, step: 80, depth: 130 }); vignette(c, S, 0.45, '#040718'); } },
    ],
    lights: [{ x: cx + 160, y: 540, r: 170, hex: '#ffc860', d: 0.6, a: 0.4 }],
  };
}

const dune = (c, S, y, amp, seed, lit, dark, crest) => {
  const h = ridge(c, S, { y, amp, seed, freq: 0.0024, rough: 0.18, fill: lit }); // 능선 그늘면
  c.beginPath(); const r = rng(seed); const px = [];
  for (let x = -S.M; x <= S.W + S.M; x += 3) px.push([x, h(x)]);
  c.moveTo(...px[0]); px.forEach((p) => c.lineTo(...p));
  for (let i = px.length - 1; i >= 0; i--) { const x = px[i][0]; c.lineTo(x + 20, h(x) + 14 + 70 * Math.max(0, Math.sin(x * 0.009 + seed)) ** 1.4 + r() * 1.5); }
  c.closePath(); c.fillStyle = dark; c.fill(); line(c, px, crest, 1.8); return h;
};
export function desert(S) {
  const { cx } = S;
  return {
    layers: [
      { d: 0.05, paint(c) { wash(c, S, [[0, '#8c3b22'], [0.3, '#d9762e'], [0.55, '#ffc26a'], [1, '#c4682b']]); glow(c, cx - 30, 330, 420, '#fff0c4', 0.75); disc(c, cx - 30, 330, 92, 92, '#fff6da'); } },
      { d: 0.2, paint(c) { dune(c, S, 560, 110, 91, [[0, '#f0a558'], [1, '#e08d42']], 'rgba(176,84,38,0.6)', '#ffdc9c'); mist(c, S, 560, 40, '#ffd995', 0.45, 2); } },
      { d: 0.4, paint(c) {
        const h = dune(c, S, 660, 130, 95, [[0, '#dd8436'], [1, '#b85a24']], 'rgba(128,50,26,0.75)', '#ffd085');
        for (let i = 0; i < 5; i++) { const x = cx - 96 + i * 46; const y = h(x) + 2; horse(c, x, y, 0.36, '#4a1a12', { dir: 1, rider: i % 2 === 0 }); if (i % 2) { disc(c, x - 2, y - 24, 8, 7, '#4a1a12'); } stroke(c, x - 10, y, x - 70, y + 20, 4, 'rgba(90,30,16,0.3)'); }
      } },
      { d: 0.7, paint(c) {
        dune(c, S, 800, 150, 99, [[0, '#a84a20'], [1, '#5a2214']], 'rgba(72,24,16,0.85)', '#ffb765');
        const r = rng(4); for (let i = 0; i < 60; i++) { const y = 740 + r() * 200; curve(c, [r() * S.W, y], [r() * S.W, y + 8], [r() * S.W, y + 3], 'rgba(255,180,100,0.07)', 1.6); }
        // 삭은 성루의 잔해
        const x = cx + 158; poly(c, [[x - 56, 740], [x - 46, 620], [x - 30, 626], [x - 24, 590], [x + 12, 582], [x + 18, 604], [x + 40, 610], [x + 58, 740]], '#3c150e'); rect(c, x - 10, 640, 14, 24, '#c4682b'); line(c, [[x - 46, 620], [x - 30, 626], [x - 24, 590], [x + 12, 582]], '#ffb765', 1.8);
      } },
      { d: 1, paint(c) { dune(c, S, 930, 110, 103, [[0, '#3f170e'], [1, '#170706']], 'rgba(20,6,5,0.9)', 'rgba(255,160,84,0.7)'); reedsRow(c, S, 930, 60, 8, '#1c0806', { n: 9, lean: 0.8 }); } },
    ],
  };
}

export function firehall(S) {
  const { cx } = S; const fy = 560;
  return {
    layers: [
      { d: 0.1, paint(c) {
        wash(c, S, [[0, '#160406'], [0.5, '#5c160f'], [1, '#120406']]); const R = S.wide ? 560 : 330;
        // 둥근 천장: 동심 아치와 갈비살
        for (let i = 7; i >= 0; i--) { const k = i / 7; disc(c, cx, 420, R * (0.28 + k * 0.9), 400 * (0.2 + k * 0.92), mix('#c4481c', '#1c0607', k ** 0.7)); }
        for (let i = 0; i <= 16; i++) { const a = Math.PI + (i / 16) * Math.PI; line(c, [[cx + Math.cos(a) * R * 0.27, 420 + Math.sin(a) * 78], [cx + Math.cos(a) * R * 1.2, 420 + Math.sin(a) * 450]], 'rgba(255,150,70,0.18)', 2); }
        disc(c, cx, 352, 34, 12, '#0a1030'); disc(c, cx + 5, 351, 2, 2, '#fff');
        rect(c, -S.M, 420, S.W + 2 * S.M, 200, vgrad(c, 420, 620, [[0, '#7a2413'], [1, '#3a0f0b']]));
        for (let i = -4; i <= 4; i++) { const x = cx + i * (S.wide ? 150 : 84); c.beginPath(); c.moveTo(x - 27, 620); c.lineTo(x - 27, 500); c.quadraticCurveTo(x - 25, 462, x, 442); c.quadraticCurveTo(x + 25, 462, x + 27, 500); c.lineTo(x + 27, 620); c.closePath(); c.fillStyle = '#1a0607'; c.fill(); c.strokeStyle = '#e08a3c'; c.lineWidth = 2; c.stroke(); if (i % 2) { disc(c, x, 566, 5, 8, '#ffd27a'); glow(c, x, 564, 36, '#ff9a3c', 0.6); } }
        rect(c, -S.M, 616, S.W + 2 * S.M, H - 616, vgrad(c, 616, H, [[0, '#7c2a14'], [0.4, '#2c0b09'], [1, '#0a0304']]));
        for (let i = 1; i < 8; i++) { c.beginPath(); c.ellipse(cx, 700, i * 62, i * 21, 0, 0, TAU); c.strokeStyle = 'rgba(255,150,70,0.22)'; c.lineWidth = 1.6; c.stroke(); }
      } },
      { d: 0.45, paint(c) {
        disc(c, cx, 716, 150, 34, 'rgba(0,0,0,0.55)'); poly(c, [[cx - 104, 700], [cx + 104, 700], [cx + 126, 722], [cx - 126, 722]], '#3a130c'); poly(c, [[cx - 80, 682], [cx + 80, 682], [cx + 92, 702], [cx - 92, 702]], '#54200f');
        // 청동 화로
        [-54, 0, 54].forEach((d) => poly(c, [[cx + d - 9, 620], [cx + d + 9, 620], [cx + d * 1.18 + 5, 686], [cx + d * 1.18 - 5, 686]], '#1c0f0a'));
        c.beginPath(); c.moveTo(cx - 98, 572); c.bezierCurveTo(cx - 92, 662, cx + 92, 662, cx + 98, 572); c.closePath(); c.fillStyle = hgrad(c, cx - 98, cx + 98, [[0, '#1a0f0a'], [0.3, '#7a4c22'], [0.55, '#c08a42'], [0.75, '#5a3416'], [1, '#170c08']]); c.fill();
        for (let i = -4; i <= 4; i++) stroke(c, cx + i * 18, 606, cx + i * 16, 636, 3, 'rgba(20,8,4,0.55)'); disc(c, cx, 572, 100, 17, '#8a5a28'); disc(c, cx, 572, 90, 12, '#ffb04a');
        [-1, 1].forEach((s) => { c.beginPath(); c.arc(cx + s * 106, 596, 15, 0, TAU); c.strokeStyle = '#8a5a28'; c.lineWidth = 6; c.stroke(); person(c, cx + s * 176, 730, 124, '#160506', { w: 0.2 }); line(c, [[cx + s * (176 - 24), 625], [cx + s * (176 - 30), 728]], 'rgba(255,150,70,0.6)', 2); });
        vignette(c, S, 0.55, '#080203');
      } },
    ],
    lights: [{ x: cx, y: 520, r: 380, hex: '#ff6a20', d: 0.45, a: 0.55 }, { x: cx, y: 520, r: 150, hex: '#ffcf78', d: 0.45, a: 0.65 }],
    live(c, t, _, sway) { flame(c, cx + sway(0.45), fy + 6, 72, 210, t); },
  };
}
/** 겹불꽃 */
export function flame(c, x, y, w, h, t) {
  [['rgba(214,52,18,0.75)', 1, 1], ['rgba(255,128,32,0.85)', 0.72, 0.78], ['rgba(255,206,110,0.95)', 0.45, 0.55], ['rgba(255,250,224,0.95)', 0.22, 0.3]].forEach(([col, kw, kh], i) => {
    const s = (q) => Math.sin(t * (4 + i) + q) * w * 0.13; const hh = h * kh * (1 + 0.07 * Math.sin(t * 6.1 + i)); const ww = w * kw;
    c.beginPath(); c.moveTo(x - ww, y); c.bezierCurveTo(x - ww * 1.15, y - hh * 0.4, x - ww * 0.3 + s(0), y - hh * 0.5, x - ww * 0.36 + s(1), y - hh * 0.8); c.quadraticCurveTo(x - ww * 0.1 + s(1), y - hh * 0.62, x + s(2), y - hh);
    c.quadraticCurveTo(x + ww * 0.2 + s(2), y - hh * 0.62, x + ww * 0.45 + s(3), y - hh * 0.7); c.bezierCurveTo(x + ww * 0.4 + s(3), y - hh * 0.4, x + ww * 1.15, y - hh * 0.36, x + ww, y); c.quadraticCurveTo(x + ww * 0.7, y + ww * 0.5, x, y + ww * 0.42); c.quadraticCurveTo(x - ww * 0.7, y + ww * 0.5, x - ww, y); c.fillStyle = col; c.fill();
  });
}

export function crescent(S) {
  const { cx } = S; const spring = (c, col, k = 1) => { c.beginPath(); c.ellipse(cx + 6, 706, 196 * k, 62 * k, -0.03, 0, TAU); c.fillStyle = col; c.fill(); };
  const islet = (c, k = 1) => { c.beginPath(); c.ellipse(cx + 34, 681, 172 * k, 45 * k, -0.05, 0, TAU); c.fillStyle = vgrad(c, 640, 730, [[0, '#4b5853'], [1, '#6d7462']]); c.fill(); };
  return {
    layers: [
      { d: 0.05, paint(c) { wash(c, S, [[0, '#04101e'], [0.45, '#0f3346'], [0.65, '#3f6f74'], [1, '#1c2a30']]); stars(c, S, 101, 150, 560); glow(c, cx + 80, 230, 280, '#fff4cc', 0.3);
        c.save(); c.translate(cx + 80, 230); c.rotate(-0.5); c.beginPath(); c.arc(0, 0, 54, -Math.PI / 2, Math.PI / 2); c.quadraticCurveTo(48, 0, 0, -54); c.fillStyle = '#fff6d6'; c.fill(); c.restore(); } },
      { d: 0.2, paint(c) { dune(c, S, 560, 190, 111, [[0, '#8d8a6a'], [1, '#56625a']], 'rgba(14,34,46,0.72)', 'rgba(255,248,214,0.85)'); } },
      { d: 0.4, paint(c) {
        dune(c, S, 620, 90, 117, [[0, '#6f7260'], [1, '#28363c']], 'rgba(10,26,36,0.75)', 'rgba(255,248,214,0.6)');
        // 둥근 지붕의 성화당
        const x = cx - 96; rect(c, x - 54, 552, 108, 82, '#1a2a30'); c.beginPath(); c.moveTo(x - 46, 554); c.bezierCurveTo(x - 62, 494, x - 18, 486, x, 456); c.bezierCurveTo(x + 18, 486, x + 62, 494, x + 46, 554); c.closePath(); c.fillStyle = hgrad(c, x - 50, x + 50, [[0, '#14222a'], [0.7, '#3d5253'], [1, '#c8c49c']]); c.fill(); line(c, [[x, 456], [x, 436]], '#c8c49c', 2.6); rect(c, x + 58, 512, 22, 122, '#17262c'); c.beginPath(); c.arc(x + 69, 512, 13, Math.PI, 0); c.fillStyle = '#17262c'; c.fill();
        c.beginPath(); c.moveTo(x - 13, 634); c.lineTo(x - 13, 598); c.quadraticCurveTo(x - 10, 580, x, 572); c.quadraticCurveTo(x + 10, 580, x + 13, 598); c.lineTo(x + 13, 634); c.closePath(); c.fillStyle = '#ffbc5c'; c.fill(); [-34, 34, 69].forEach((d) => rect(c, x + d - 4, d === 69 ? 528 : 580, 8, 15, '#ffb04e')); glow(c, x, 600, 90, '#ff9a3c', 0.5);
      } },
      { d: 0.55, paint(c) {
        dune(c, S, 690, 46, 121, [[0, '#3f4c4a'], [1, '#0d171d']], 'rgba(8,20,28,0.6)', 'rgba(255,248,214,0.35)'); spring(c, 'rgba(6,18,26,0.55)', 1.05);
        c.save(); spring(c, '#2f7a86'); c.clip(); wash(c, S, [[0, '#8fd0ca'], [0.5, '#2c7884'], [1, '#0f3a48']], 650, 768); shimmer(c, cx + 60, 722, 60, 74, '#fff6d6', 1); shimmer(c, cx - 116, 690, 76, 30, '#ffbc5c', 0.9); stars(c, S, 7, 30, 1400); c.restore(); islet(c); c.save(); c.beginPath(); c.ellipse(cx + 34, 681, 172, 45, -0.05, 0.1, Math.PI - 0.1); c.strokeStyle = 'rgba(200,240,232,0.6)'; c.lineWidth = 2; c.stroke(); c.restore();
        person(c, cx + 96, 700, 58, '#0a1820'); disc(c, cx + 96, 647, 9, 10, '#0a1820');
      } },
      { d: 0.9, paint(c) { reedsRow(c, S, 850, 150, 13, '#071218', { n: 64, plume: '#33505a', lean: 0.22 }); wash(c, S, [[0, 'rgba(5,14,20,0)'], [0.6, 'rgba(5,14,20,0.95)'], [1, '#03090e']], 790, H); vignette(c, S, 0.35); } },
    ],
    lights: [{ x: cx - 96, y: 600, r: 120, hex: '#ff9a3c', d: 0.4, a: 0.5 }],
    live(c, t, _, sway) { for (let i = 0; i < 8; i++) { const a = 0.25 + 0.25 * Math.sin(t * 1.7 + i * 1.9); rect(c, cx + 26 + (i * 37) % 70 + sway(0.55), 730 + i * 4, 26, 1.6, rgba('#fffbe6', a)); } },
  };
}

export function daidu(S) {
  const { cx } = S; const shop = (c, s, k, i) => {
    const x = cx + s * (64 + k * (S.wide ? 480 : 176)); const y = 640 + k * 150; const w = 90 + k * 170; const h = 120 + k * 250; const px = x + s * w * 0.36;
    hall(c, px, y, w, h, { body: mix('#6c3c4e', '#1c0f20', k), roof: mix('#4c2c42', '#120a18', k), edge: 'rgba(255,196,170,0.55)', tile: 'rgba(255,200,180,0.09)', lit: '#ffbe6c', litA: 0.8, bays: 4, roofK: 0.36 }); hall(c, px, y - h * 0.86, w * 0.84, h * 0.52, { body: mix('#6c3c4e', '#1c0f20', k), roof: mix('#4c2c42', '#120a18', k), edge: 'rgba(255,196,170,0.5)', lit: '#ffbe6c', litA: 0.55, bays: 4, base: 0 });
    banner(c, x - s * w * 0.12, y - h * 0.2, h * 0.68, ['#b5302a', '#d09a3e', '#3f6f74', '#a8405a'][i % 4], { dir: -s, w: 14 + k * 28, len: h * 0.4, pole: '#1c0f20' });
  };
  return {
    layers: [
      { d: 0.05, paint(c) { wash(c, S, [[0, '#2a1f48'], [0.35, '#8a4a72'], [0.55, '#f09a7e'], [0.66, '#ffd9a4'], [1, '#6a3a4c']]); glow(c, cx, 560, 380, '#ffe6b4', 0.6); for (let i = 0; i < 9; i++) stroke(c, cx - 420 + i * 90, 190 + (i * 67) % 200, cx - 210 + i * 90, 180 + (i * 67) % 200, 10, 'rgba(255,170,150,0.24)', 9); } },
      { d: 0.15, paint(c) {
        // 백탑
        const w = '#f8e8dc'; const g = hgrad(c, cx - 84, cx + 84, [[0, '#b98494'], [0.6, '#f0d4cc'], [1, w]]); poly(c, [[cx - 92, 640], [cx - 78, 580], [cx + 78, 580], [cx + 92, 640]], g); c.beginPath(); c.moveTo(cx - 54, 582); c.bezierCurveTo(cx - 92, 500, cx - 70, 452, cx - 26, 444); c.lineTo(cx + 26, 444); c.bezierCurveTo(cx + 70, 452, cx + 92, 500, cx + 54, 582); c.closePath(); c.fillStyle = g; c.fill();
        poly(c, [[cx - 22, 446], [cx + 22, 446], [cx + 8, 316], [cx - 8, 316]], g); for (let i = 0; i < 9; i++) line(c, [[cx - 20 + i * 1.5, 436 - i * 13], [cx + 20 - i * 1.5, 436 - i * 13]], 'rgba(140,80,100,0.4)', 2); disc(c, cx, 312, 30, 6, '#c99640'); line(c, [[cx, 310], [cx, 282]], '#c99640', 5);
        const r = rng(6); for (let i = 0; i < 26 * S.W / 460; i++) roof(c, r() * S.W, 628 + r() * 20, 70 + r() * 50, 22, { col: '#7c4860' }); mist(c, S, 630, 40, '#ffd9b0', 0.55, 4); hall(c, cx, 646, 190, 92, { body: '#7c4860', roof: '#5a3350', lit: '#ffd9a0', bays: 5, edge: 'rgba(255,214,184,0.6)' });
      } },
      { d: 0.4, paint(c) {
        poly(c, [[cx - 62, 636], [cx + 62, 636], [S.W + S.M + 200, H], [-S.M - 200, H]], vgrad(c, 636, H, [[0, '#e0a184'], [0.3, '#8a5260'], [1, '#1c0f20']])); const r = rng(9); for (let i = 0; i < 130; i++) { const k = r() ** 1.5; const y = 645 + k * 320; rect(c, cx + (r() - 0.5) * (130 + k * 1000), y, 12 + k * 60, 1 + k * 2, 'rgba(50,22,42,0.22)'); }
        [0, 0.14, 0.34, 0.62, 1].forEach((k, i) => [-1, 1].forEach((s) => shop(c, s, k, i + (s > 0 ? 2 : 0))));
        [[-40, 668, 30], [-14, 660, 25], [22, 664, 28], [44, 682, 36], [-62, 706, 46], [66, 722, 52], [-6, 700, 42]].forEach(([x, y, h], i) => person(c, cx + x, y, h, ['#3a1d38', '#4a2434', '#2a1a3a'][i % 3], { hat: i % 3 === 0 })); horse(c, cx + 16, 762, 0.82, '#23122a', { rider: 1, dir: -1 });
      } },
      { d: 0.8, paint(c) { [-1, 1].forEach((s) => { for (let i = 0; i < 3; i++) lantern(c, cx + s * (S.wide ? 520 : 196), 246 + i * 74, 0.74, { round: 1, hex: '#ff7a4a', glow: '#ff6a3a', cord: 10 }); }); vignette(c, S, 0.5, '#0c0612'); } },
    ],
    live(c, t) { for (let i = 0; i < 4; i++) bird(c, cx - 150 + ((t * 11 + i * 80) % 320), 214 + i * 21 + Math.sin(t + i) * 8, 0.32, '#3a1d38', Math.sin(t * 3 + i) * 0.14); },
  };
}
export { pagoda, fir, rock, creases, mirror, rays };
