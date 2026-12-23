// 배경 라: 고묘 꼭대기, 양주, 붉은 달, 이십사교, 화산, 화산 새벽
import { H, TAU, rng, rgba, mix, wash, glow, poly, rect, line, curve, disc, stroke, stars, moon, ridge, mist, cloudSea, water, mirror, shimmer, rays, vignette, vgrad } from './paint.js';
import { hall, roof, lantern, pine, wall, gate, willow, reedsRow, banner, boat, person, bird, crag, rock } from './props.js';

const glyph = (c, ch, x, y, size, col, o = {}) => { c.save(); c.translate(x, y); if (o.skew) c.transform(1, 0, o.skew, o.sy ?? 1, 0, 0); c.font = `900 ${size}px "Nanum Brush Script","Noto Serif KR","Noto Serif CJK KR",serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = col; c.fillText(ch, 0, 0); c.restore(); };

export function cliff(S) {
  const { cx } = S;
  return {
    layers: [
      { d: 0.04, paint(c) { wash(c, S, [[0, '#1b1f52'], [0.25, '#5a3f86'], [0.45, '#c8607c'], [0.6, '#ffab6e'], [0.7, '#ffe2a6'], [1, '#6a4a72']]); glow(c, cx, 640, 460, '#fff0c0', 0.65, 0.7); stars(c, S, 191, 60, 280);
        for (let i = 1; i < 5; i++) { c.beginPath(); c.arc(cx, 640, 120 + i * 105, Math.PI, 0); c.strokeStyle = `rgba(255,244,214,${0.16 - i * 0.025})`; c.lineWidth = 1.6; c.stroke(); } disc(c, cx, 640, 40, 40, '#fffbe6');
        for (let i = 0; i < 9; i++) stroke(c, cx - 440 + i * 100, 330 + (i * 71) % 190, cx - 190 + i * 100, 316 + (i * 71) % 190, 9, 'rgba(255,190,170,0.28)', 10); } },
      { d: 0.15, paint(c) { [[656, 60, 195, '#d98c86', '#ffd6a0'], [690, 74, 197, '#a8688a', '#eca78e'], [728, 84, 199, '#6d4a7c', '#b87a8c']].forEach(([y, a, s, t, b]) => { ridge(c, S, { y, amp: a, seed: s, freq: 0.011, jag: 0.7, fill: [[0, t], [1, b]], fadeTo: y + 30 }); mist(c, S, y + 16, 18, '#ffdcb4', 0.28, s); }); } },
      { d: 0.55, paint(c) {
        const P = [[cx - 206, 792], [cx - 184, 774], [cx + 176, 768], [cx + 212, 790], [cx + 196, 850], [cx + 214, 910], [cx + 190, H], [cx - 184, H], [cx - 204, 900], [cx - 190, 846]]; poly(c, P, vgrad(c, 768, H, [[0, '#4a3358'], [0.18, '#271c3a'], [1, '#0c0a18']])); line(c, P.slice(0, 4), 'rgba(255,226,170,0.95)', 3); const r = rng(5); for (let i = 0; i < 40; i++) { const x = cx - 180 + r() * 370; stroke(c, x, 800 + r() * 40, x + (r() - 0.5) * 20, 880 + r() * 100, 4, i % 2 ? 'rgba(255,190,150,0.13)' : 'rgba(6,4,16,0.35)', 5); }
        // 글을 새긴 선돌
        poly(c, [[cx + 74, 780], [cx + 66, 596], [cx + 96, 562], [cx + 146, 572], [cx + 160, 640], [cx + 156, 782]], '#2b2042'); line(c, [[cx + 74, 780], [cx + 66, 596], [cx + 96, 562], [cx + 146, 572]], 'rgba(255,226,170,0.9)', 2.4); ['無', '劍', '亦', '俠'].forEach((g, i) => glyph(c, g, cx + 112, 604 + i * 33, 28, '#ffdfa4')); glyph(c, '天', cx + 113, 748, 40, '#fff6dc');
        person(c, cx - 56, 778, 84, '#150f26'); line(c, [[cx - 46, 706], [cx - 40, 776]], 'rgba(255,220,170,0.7)', 1.8);
      } },
      { d: 0.9, paint(c) { cloudSea(c, S, 936, 203, 'rgba(255,206,178,0.75)', 'rgba(60,42,84,0.9)', { r: 40, depth: 100 }); wash(c, S, [[0, 'rgba(12,8,24,0)'], [1, 'rgba(12,8,24,0.85)']], 800, H); } },
    ],
    live(c, t) { const x = cx - 60 + Math.cos(t * 0.17) * 130; bird(c, x, 330 + Math.sin(t * 0.34) * 30, 1.7, '#2b1a3c', Math.sin(t * 0.17) * 0.14); for (let i = 0; i < 3; i++) { const k = ((t * 0.12 + i / 3) % 1); c.beginPath(); c.arc(cx, 640, 60 + k * 560, Math.PI, 0); c.strokeStyle = rgba('#fff6dc', 0.17 * (1 - k)); c.lineWidth = 2; c.stroke(); } },
  };
}

const canalHouse = (c, s, x, y, w, h, i) => {
  const x0 = s < 0 ? x - w : x; rect(c, x0, y - h, w, h + 4, vgrad(c, y - h, y, [[0, '#8fb0ae'], [0.6, '#52777c'], [1, '#2a464e']])); const top = [[x0 - 5, y - h], [x0 - 5, y - h - 20], [x0 + w * 0.2, y - h - 20], [x0 + w * 0.2, y - h - 42], [x0 + w * 0.8, y - h - 42], [x0 + w * 0.8, y - h - 20], [x0 + w + 5, y - h - 20], [x0 + w + 5, y - h]];
  poly(c, top.map(([a, b]) => [a, b + 6]), '#7b9c9c'); line(c, top.slice(1, 7), '#0d1f27', 9); line(c, top.slice(1, 7).map(([a, b]) => [a, b - 5]), 'rgba(190,226,222,0.5)', 1.4);
  const n = Math.max(1, Math.round(w / 48)); for (let k = 0; k < n; k++) for (let f = 0; f < 2; f++) { const lit = (k + f + i) % 3 !== 0; const wx = x0 + (k + 0.5) * (w / n) - 11; const wy = y - h + 26 + f * h * 0.42; rect(c, wx, wy, 22, 30, lit ? '#ffc56a' : '#15303a'); line(c, [[wx + 11, wy], [wx + 11, wy + 30]], '#14262c', 2); line(c, [[wx, wy + 15], [wx + 22, wy + 15]], '#14262c', 1.6); rect(c, wx - 4, wy - 6, 30, 4, '#0d1f27'); if (lit) glow(c, wx + 11, wy + 15, 46, '#ffb347', 0.3); }
};
export function yangzhou(S) {
  const { cx } = S; const L = [[-56, 0.34, 1], [-92, 0.52, 2], [-140, 0.76, 0], [58, 0.36, 2], [98, 0.56, 0], [148, 0.8, 1]]; const lam = [[-66, 520, 0.4], [70, 508, 0.42], [-112, 470, 0.66], [122, 452, 0.72], [-186, 412, 1], [196, 388, 1.05]];
  const bank = (k) => 590 + k * 130;
  return {
    layers: [
      { d: 0.06, paint(c) { wash(c, S, [[0, '#071a24'], [0.4, '#17414c'], [0.6, '#4e8583'], [1, '#04101a']]); stars(c, S, 211, 50, 380); moon(c, cx + 10, 236, 40, '#f2f4dc', 0.3); hall(c, cx - 20, 596, 150, 100, { body: '#2d5a60', roof: '#1f454d', lit: '#ffcf86', litA: 0.6 }); mist(c, S, 590, 34, '#9ccfc4', 0.45, 5); } },
      { d: 0.3, paint(c) {
        water(c, S, 596, H, [[0, '#5b9690'], [0.25, '#1c4c55'], [1, '#030d15']], { hex: '#d6fff2', n: 110 });
        // 무지개다리
        c.beginPath(); c.moveTo(cx - 96, 628); c.quadraticCurveTo(cx, 540, cx + 96, 628); c.lineTo(cx + 58, 628); c.arc(cx, 628, 44, 0, Math.PI, true); c.lineTo(cx - 96, 628); c.closePath(); c.fillStyle = '#163842'; c.fill(); curve(c, [cx - 96, 626], [cx, 538], [cx + 96, 626], 'rgba(206,244,232,0.7)', 2.4); for (let i = -5; i <= 5; i++) line(c, [[cx + i * 15, 584 + i * i * 1.5 - 15], [cx + i * 15, 584 + i * i * 1.5]], '#163842', 3); c.save(); c.globalAlpha = 0.4; mirror(c, 628, 0.8, (k) => { k.beginPath(); k.moveTo(cx - 96, 628); k.quadraticCurveTo(cx, 540, cx + 96, 628); k.lineTo(cx + 44, 628); k.arc(cx, 628, 44, 0, Math.PI, true); k.closePath(); k.fillStyle = '#0c2830'; k.fill(); }); c.restore();
        [-22, 6, 26].forEach((d, i) => person(c, cx + d, 581 + i, 32, '#0b2029', { hat: i === 1 }));
      } },
      { d: 0.5, paint(c) {
        L.slice().sort((a, b) => a[1] - b[1]).forEach(([d, k, i]) => { const s = Math.sign(d); canalHouse(c, s, cx + d * 1.02, bank(k), 60 + k * (S.wide ? 640 : 130), 150 + k * 270, i); });
        [-1, 1].forEach((s) => { poly(c, [[cx + s * 58, 634], [cx + s * 150, 694], [cx + s * 250, 770], [cx + s * (S.W / 2 + 40), 800], [cx + s * (S.W / 2 + 40), 640], [cx + s * 160, 660]], '#0d252e'); line(c, [[cx + s * 58, 634], [cx + s * 150, 694], [cx + s * 250, 770]], 'rgba(190,236,224,0.5)', 2); for (let i = 0; i < 6; i++) rect(c, cx + s * (104 + i * 9) - 15, 666 + i * 9, 34, 5, '#3f6a6c'); });
        lam.forEach(([d, y, s]) => { lantern(c, cx + d, y, s, { round: 1, hex: '#ff8f4a', glow: '#ff8a3a' }); shimmer(c, cx + d * 0.86, 660 + s * 60, 120 * s + 30, 30 * s + 8, '#ffae5c', 0.6, 4); });
      } },
      { d: 0.8, paint(c) { boat(c, cx - 8, 812, 1.35, '#04121a', { man: 1 }); lantern(c, cx + 66, 772, 0.34); shimmer(c, cx + 66, 824, 90, 20, '#ffc46b', 0.5); vignette(c, S, 0.5, '#020a10'); } },
    ],
    lights: lam.map(([d, y, s]) => ({ x: cx + d, y, r: 70 + 90 * s, hex: '#ff8a3a', d: 0.5, a: 0.45 })),
  };
}

export function bloodmoon(S) {
  const { cx } = S;
  return {
    layers: [
      { d: 0.05, paint(c) { wash(c, S, [[0, '#0b0306'], [0.4, '#3a0a10'], [0.6, '#861d1a'], [1, '#120406']]); stars(c, S, 221, 40, 340, '#ffc8b8'); glow(c, cx - 14, 330, 520, '#ff3a20', 0.5); const g = c.createRadialGradient(cx - 60, 280, 20, cx - 14, 330, 152); g.addColorStop(0, '#ff8a58'); g.addColorStop(0.55, '#d8341f'); g.addColorStop(1, '#7a100f'); disc(c, cx - 14, 330, 150, 150, g); [[-40, -30, 44, 30], [34, 10, 40, 52], [-14, 66, 60, 26], [62, -62, 22, 18]].forEach(([a, b, u, v]) => disc(c, cx - 14 + a, 330 + b, u, v, 'rgba(74,8,10,0.28)', 0.4)); for (let i = 0; i < 7; i++) stroke(c, cx - 380 + i * 110, 300 + (i * 43) % 130, cx - 120 + i * 110, 290 + (i * 43) % 130, 9, 'rgba(16,3,6,0.75)', 8); } },
      { d: 0.25, paint(c) { ridge(c, S, { y: 590, amp: 40, seed: 223, fill: '#3a0c10' }); wall(c, S, 624, 94, 6, '#1a0508', { merlon: 19, brick: 'rgba(255,110,80,0.13)', edge: 'rgba(255,120,80,0.35)' }); gate(c, cx + 86, 624, 196, 218, '#120406', { lit: '#ff8a3c', edge: 'rgba(255,130,80,0.7)', arch: '#5c150f' }); for (let i = 0; i < 9 * S.W / 460; i++) { const x = 14 + i * 52; person(c, x, 538, 26, '#0c0204', { staff: 1 }); if (i % 2) { disc(c, x + 24, 520, 3, 6, '#ffc46b'); glow(c, x + 24, 520, 38, '#ff7a2c', 0.6); } } } },
      { d: 0.5, paint(c) {
        water(c, S, 622, 716, [[0, '#9c2a1e'], [1, '#2a0809']], { hex: '#ffb49a', n: 70, a: 1.5 }); shimmer(c, cx - 14, 624, 92, 130, '#ff8a5c', 0.7); c.beginPath(); c.moveTo(-S.M, 706); c.quadraticCurveTo(cx - 60, 674, cx + 90, 696); c.quadraticCurveTo(cx + 220, 714, S.W + S.M, 690); c.lineTo(S.W + S.M, H); c.lineTo(-S.M, H); c.closePath(); c.fillStyle = vgrad(c, 680, H, [[0, '#7a3022'], [0.25, '#38100e'], [1, '#0a0304']]); c.fill();
        // 붉은 단과 창의 숲
        poly(c, [[cx - 168, 706], [cx - 154, 652], [cx - 46, 652], [cx - 32, 706]], '#4c0d0f'); rect(c, cx - 160, 646, 120, 8, '#d8a84e'); for (let i = 0; i < 4; i++) rect(c, cx - 152 + i * 34, 590, 4, 58, '#140406'); roof(c, cx - 100, 594, 138, 30, { col: '#140406', edge: 'rgba(255,140,90,0.7)' }); person(c, cx - 100, 648, 48, '#0c0204');
        for (let i = 0; i < 24 * S.W / 460; i++) { const x = i * 20 - 4; const y = 732 + ((i * 7) % 4) * 8; if (Math.abs(x - cx) < 42) continue; person(c, x, y, 58, '#0c0204', { w: 0.21 }); line(c, [[x + 10, y], [x + 13, y - 88 - (i % 3) * 9]], '#0c0204', 2.2); poly(c, [[x + 9.5, y - 86 - (i % 3) * 9], [x + 13, y - 102 - (i % 3) * 9], [x + 16.5, y - 86 - (i % 3) * 9]], '#ffa27c'); }
      } },
      { d: 0.85, paint(c) { [[-206, 830, 380, 1], [210, 836, 420, -1]].forEach(([x, y, h, s]) => banner(c, cx + x, y, h, '#5a0f10', { w: 74, len: 170, pw: 5, dir: s, pole: '#0a0203', edge: 'rgba(255,130,80,0.5)' })); [[-132, 792], [138, 798]].forEach(([x, y]) => { line(c, [[cx + x, y + 60], [cx + x, y - 58]], '#0a0203', 7); poly(c, [[cx + x - 13, y - 58], [cx + x + 13, y - 58], [cx + x + 7, y - 38], [cx + x - 7, y - 38]], '#0a0203'); }); vignette(c, S, 0.55, '#070103'); } },
    ],
    lights: [{ x: cx - 132, y: 716, r: 150, hex: '#ff7a2c', d: 0.85, a: 0.6 }, { x: cx + 138, y: 720, r: 150, hex: '#ff7a2c', d: 0.85, a: 0.6 }, { x: cx - 14, y: 330, r: 330, hex: '#ff3018', d: 0.05, a: 0.22 }],
    live(c, t, _, sway) { [[-132, 736], [138, 742]].forEach(([x, y], i) => { for (let k = 0; k < 3; k++) { const h = [46, 32, 18][k]; const w = [11, 8, 4][k]; const q = Math.sin(t * 7 + i * 2 + k) * 4; c.beginPath(); c.moveTo(cx + x - w + sway(0.85), y); c.quadraticCurveTo(cx + x - w + sway(0.85), y - h * 0.5, cx + x + q + sway(0.85), y - h); c.quadraticCurveTo(cx + x + w + sway(0.85), y - h * 0.5, cx + x + w + sway(0.85), y); c.closePath(); c.fillStyle = ['#e8501c', '#ff9a3c', '#ffe6a8'][k]; c.fill(); } }); },
  };
}

export function bridge(S) {
  const { cx } = S; const W = S.wide ? 330 : 214;
  const deck = (x) => 566 + ((x - cx) / W) ** 2 * 62;
  const span = (c, col, roofCol, edge, lit) => {
    c.beginPath(); c.moveTo(cx - W * 1.3, 676); for (let x = -1.3; x <= 1.3; x += 0.05) c.lineTo(cx + x * W, deck(cx + x * W)); c.lineTo(cx + W * 1.3, 676); [0.86, 0, -0.86].forEach((k, i) => { const r = i === 1 ? 62 : 44; const x = cx + k * W; c.lineTo(x + r, 676); c.arc(x, 676, r, 0, Math.PI, true); }); c.closePath(); c.fillStyle = col; c.fill();
    for (let i = -6; i <= 6; i++) { const x = cx + i * W * 0.125; line(c, [[x, deck(x)], [x, deck(x) - 74]], col, 6); if (i < 6) { const n = cx + (i + 1) * W * 0.125; line(c, [[x, deck(x) - 22], [n, deck(n) - 22]], col, 3); line(c, [[x, deck(x) - 11], [n, deck(n) - 11]], col, 2); } }
    const T = (x, u) => deck(x) - 74 - u; c.beginPath(); c.moveTo(cx - W * 0.9, T(cx - W * 0.9, 12)); c.quadraticCurveTo(cx - W * 0.78, T(cx - W * 0.78, 10), cx - W * 0.7, T(cx - W * 0.7, 46)); c.lineTo(cx, T(cx, 50)); c.lineTo(cx + W * 0.7, T(cx + W * 0.7, 46)); c.quadraticCurveTo(cx + W * 0.78, T(cx + W * 0.78, 10), cx + W * 0.9, T(cx + W * 0.9, 12)); c.quadraticCurveTo(cx, T(cx, -34) - 16, cx - W * 0.9, T(cx - W * 0.9, 12)); c.closePath(); c.fillStyle = roofCol; c.fill(); if (edge) { c.strokeStyle = edge; c.lineWidth = 1.8; c.stroke(); }
    roof(c, cx, T(cx, 34), W * 0.72, 48, { col: roofCol, edge, tile: edge && 'rgba(200,236,224,0.12)' }); if (lit) [-0.5, 0.5].forEach((k) => lantern(c, cx + k * W, deck(cx + k * W) - 52, 0.34, { cord: 0 }));
  };
  return {
    layers: [
      { d: 0.05, paint(c) { wash(c, S, [[0, '#0a1c2c'], [0.4, '#2f6474'], [0.62, '#a3cdbd'], [1, '#0b2430']]); stars(c, S, 231, 60, 380); moon(c, cx + 40, 300, 92, '#fdf9e0', 0.42); } },
      { d: 0.2, paint(c) { ridge(c, S, { y: 650, amp: 80, seed: 233, fill: [[0, '#3c7078'], [1, '#8fbcae']], fadeTo: 660, bottom: 662 }); const r = rng(6); for (let i = 0; i < 9 * S.W / 460; i++) hall(c, r() * S.W, 658, 74 + r() * 40, 46 + r() * 16, { body: '#4c8084', roof: '#33666e', lit: '#ffe0a0', litA: 0.6, bays: 3, base: 0 }); mist(c, S, 652, 30, '#dcefdc', 0.5, 4); } },
      { d: 0.45, paint(c) {
        water(c, S, 660, H, [[0, '#a8d0c0'], [0.2, '#3f7c84'], [1, '#051520']], { hex: '#f2fff4', n: 60 }); c.save(); c.globalAlpha = 0.5; mirror(c, 678, 0.72, (k) => span(k, '#173f4a', '#12343e')); c.restore(); shimmer(c, cx + 40, 700, 220, 110, '#fffbe0', 0.7); const r = rng(4); for (let i = 0; i < 60; i++) rect(c, r() * S.W, 690 + r() * 200, 20 + r() * 80, 1.4, 'rgba(214,244,230,0.17)');
        span(c, '#12313c', '#0b222c', 'rgba(232,250,232,0.75)', 1); person(c, cx - 16, deck(cx - 16), 56, '#071821'); person(c, cx + 14, deck(cx + 14), 54, '#8a9a98');
      } },
      { d: 0.95, paint(c) { willow(c, S, 1, 237, '#06151e', '#1c4850', { span: S.wide ? 460 : 190, n: 44, len: 420 }); if (S.wide) willow(c, S, -1, 239, '#06151e', '#1c4850', { span: 400 }); for (let i = 0; i < 9; i++) { const r = rng(i + 40); disc(c, r() * S.W, 850 + r() * 90, 34 + r() * 30, 7 + r() * 5, '#0b2a33'); } wash(c, S, [[0, 'rgba(4,16,24,0)'], [1, 'rgba(3,12,18,0.95)']], 810, H); vignette(c, S, 0.35, '#030c12'); } },
    ],
    live(c, t, _, sway) { for (let i = 0; i < 12; i++) { const a = 0.22 + 0.22 * Math.sin(t * 1.5 + i * 1.7); rect(c, cx - 8 + (i * 43) % 90 + sway(0.45), 706 + i * 16, 34, 1.8, rgba('#fffce8', a)); } },
  };
}

function huaPeaks(S, k) {
  const { cx } = S; const pk = (c, x, y, w, h, s, t, b, o = {}) => crag(c, x, y, w, h, s, { fill: [[0, t], [1, b]], hi: k.hi, lo: k.lo, pow: 0.8, snow: k.snow, edge: k.edge, side: k.side ?? 1, n: 34, ...o });
  return [
    { d: 0.18, paint(c) { pk(c, cx - 186, 720, 180, 380, 241, k.far[0], k.far[1]); pk(c, cx + 196, 720, 190, 430, 243, k.far[0], k.far[1]); pk(c, cx + 20, 720, 210, k.mid ?? 330, 245, k.far[0], k.far[1]); if (S.wide) for (let i = 0; i < 6; i++) pk(c, cx + (i < 3 ? -720 + i * 170 : 20 + i * 145), 730, 220, 320 + (i * 53) % 150, 250 + i, k.far[0], k.far[1]); mist(c, S, 690, 70, k.mist, 0.8, 5); } },
    { d: 0.38, paint(c) { pk(c, cx - 214, 860, 240, 590, 261, k.near[0], k.near[1], { n: 50 }); pine(c, cx - 160, 520, 92, 5, k.pine, { snow: k.snow }); pine(c, cx - 150, 640, 76, 8, k.pine, { snow: k.snow }); if (S.wide) pk(c, cx + 620, 860, 340, 640, 263, k.near[0], k.near[1], { n: 50 }); cloudSea(c, S, 748, 265, k.sea[0], k.sea[1], { r: 34, depth: 110 }); } },
    { d: 0.65, paint(c) {
      // 논검봉의 너른 바위와 쇠사슬
      const P = [[-S.M, 812], [cx - 150, 800], [cx - 30, 806], [cx + 110, 794], [S.W + S.M, 806], [S.W + S.M, H], [-S.M, H]]; poly(c, P, vgrad(c, 794, H, [[0, k.floor[0]], [0.3, k.floor[1]], [1, k.floor[2]]])); line(c, P.slice(0, 5), k.rim, 5); const r = rng(9); for (let i = 0; i < 34; i++) { const x = r() * S.W; stroke(c, x, 830 + r() * 60, x + (r() - 0.5) * 60, 880 + r() * 90, 4, k.lo, 6); }
      const posts = [-190, -110, -30, 50, 130, 210]; posts.forEach((x, i) => { rect(c, cx + x - 5, 752, 10, 56, k.pine); disc(c, cx + x, 751, 9, 5, k.snow ?? k.rim); if (i < 5) { curve(c, [cx + x, 766], [cx + x + 40, 800], [cx + x + 80, 766], k.pine, 3.4); } });
      poly(c, [[cx + 118, 804], [cx + 124, 640], [cx + 146, 618], [cx + 190, 626], [cx + 198, 806]], k.stone); line(c, [[cx + 118, 804], [cx + 124, 640], [cx + 146, 618], [cx + 190, 626]], k.rim, 3); ['華', '山', '論', '劍'].forEach((g, i) => glyph(c, g, cx + 160, 656 + i * 34, 29, k.ink));
    } },
    { d: 1, paint(c) { pine(c, cx - 246, 1010, 470, 267, k.pine, { dir: 1, tiers: 6, snow: k.snow }); if (S.wide) pine(c, cx + 700, 1010, 560, 269, k.pine, { dir: -1, tiers: 6, snow: k.snow }); wash(c, S, [[0, rgba(k.floor[2], 0)], [1, rgba(k.floor[2], 0.92)]], 830, H); } },
  ];
}
export function huashan(S) {
  const { cx } = S; const k = { hi: 'rgba(255,255,255,0.75)', lo: 'rgba(38,52,88,0.4)', snow: '#f8faff', far: ['#7d8db4', '#dfe5f1'], near: ['#3d4b76', '#9fb0d0'], edge: 'rgba(255,255,255,0.75)', mist: '#eef2fa', pine: '#18213f', sea: ['#ffffff', '#9fb0d0'], floor: ['#dfe6f5', '#6b7ca6', '#141b36'], rim: '#ffffff', stone: '#46557f', ink: '#f8faff' };
  return { layers: [{ d: 0.05, paint(c) { wash(c, S, [[0, '#53648f'], [0.4, '#9fafcf'], [0.7, '#e3e8f2'], [1, '#6f80ab']]); glow(c, cx + 70, 250, 240, '#ffffff', 0.55); disc(c, cx + 70, 250, 32, 32, 'rgba(255,255,255,0.6)'); } }, ...huaPeaks(S, k)] };
}
export function huashandawn(S) {
  const { cx } = S; const k = { hi: 'rgba(255,206,130,0.8)', lo: 'rgba(66,16,50,0.45)', snow: '#ffe2b4', far: ['#b8486a', '#ffc38a'], near: ['#5a1f4e', '#d8685c'], edge: 'rgba(255,232,170,0.9)', mist: '#ffdca0', pine: '#250c2a', sea: ['#fff0c8', '#e07a62'], floor: ['#ffcf86', '#94385a', '#1f0a26'], rim: '#fff3c4', stone: '#6d2850', ink: '#ffe9a8', mid: 190 };
  const layers = huaPeaks(S, k);
  return {
    layers: [{ d: 0.04, paint(c) { wash(c, S, [[0, '#2a1c58'], [0.22, '#8c3474'], [0.42, '#f0694e'], [0.58, '#ffbf5e'], [0.72, '#fff0b8'], [1, '#c85a54']]); rays(c, cx + 20, 500, 900, '#fff0b0', 0.4, 7, 15, -Math.PI / 2, 3.4); glow(c, cx + 20, 500, 460, '#fff3c0', 0.85); disc(c, cx + 20, 500, 84, 84, '#fffdf0'); for (let i = 0; i < 9; i++) stroke(c, cx - 440 + i * 100, 210 + (i * 57) % 180, cx - 180 + i * 100, 200 + (i * 57) % 180, 10, 'rgba(255,190,130,0.35)', 9); } }, ...layers],
    lights: [{ x: cx + 20, y: 500, r: 330, hex: '#ffd070', d: 0.04, a: 0.32 }],
    live(c, t) { for (let i = 0; i < 5; i++) bird(c, cx - 170 + ((t * 10 + i * 34) % 380), 300 - i * 15 + Math.sin(t * 1.2 + i) * 6, 0.44, '#5a1f4e', Math.sin(t * 3 + i) * 0.12); },
  };
}
export { TAU, mix, reedsRow, rock };
