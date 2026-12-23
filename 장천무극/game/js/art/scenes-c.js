// 배경 다: 초원, 서고, 무당산, 한수, 강바닥, 귀운장, 고묘
import { H, TAU, rng, rgba, mix, wash, glow, poly, rect, line, curve, disc, stroke, stars, moon, ridge, creases, mist, cloudSea, water, shimmer, rays, vignette, vgrad, hgrad } from './paint.js';
import { hall, roof, lantern, pine, fir, bamboo, reedsRow, banner, person, horse, bird, crag, rock, wall, gate } from './props.js';
import { room, floorLines } from './scenes-a.js';
import { flame } from './scenes-b.js';

function ger(c, x, y, s, o = {}) {
  disc(c, x, y + 2 * s, 62 * s, 7 * s, 'rgba(20,50,40,0.3)');
  poly(c, [[x - 50 * s, y], [x - 48 * s, y - 32 * s], [x + 48 * s, y - 32 * s], [x + 50 * s, y]], hgrad(c, x - 50 * s, x + 50 * s, [[0, '#b9c3c6'], [0.6, '#f7f3e6'], [1, '#fffaf0']]));
  c.beginPath(); c.moveTo(x - 54 * s, y - 30 * s); c.quadraticCurveTo(x - 28 * s, y - 60 * s, x, y - 62 * s); c.quadraticCurveTo(x + 28 * s, y - 60 * s, x + 54 * s, y - 30 * s); c.closePath(); c.fillStyle = hgrad(c, x - 54 * s, x + 54 * s, [[0, '#a7b3ba'], [0.6, '#ece6d6'], [1, '#fff8ea']]); c.fill();
  rect(c, x - 51 * s, y - 22 * s, 102 * s, 3 * s, o.band ?? '#a3432c'); rect(c, x - 10 * s, y - 28 * s, 20 * s, 28 * s, o.door ?? '#a3432c'); rect(c, x - 8 * s, y - 64 * s, 16 * s, 5 * s, '#7a6a58');
  curve(c, [x, y - 66 * s], [x + 12 * s, y - 92 * s], [x + 2 * s, y - 116 * s], 'rgba(255,255,255,0.35)', 5 * s);
}

export function steppe(S) {
  const { cx } = S;
  return {
    layers: [
      { d: 0.05, paint(c) { wash(c, S, [[0, '#1f6fae'], [0.35, '#5fb0d6'], [0.58, '#d6eee6'], [1, '#8fbf7a']]); glow(c, cx + 150, 130, 300, '#ffffff', 0.5);
        const cloud = (x, y, s, seed) => { const r = rng(seed); for (let i = 0; i < 22; i++) { const k = r() * 2 - 1; const q = (1 - Math.abs(k)) * 34 * s + 9 * s; disc(c, x + k * 110 * s, y - r() * q * 0.8, q * 1.25, q, i < 8 ? 'rgba(190,216,232,0.9)' : 'rgba(255,255,255,0.92)'); } };
        cloud(cx - 120, 250, 1, 3); cloud(cx + 150, 350, 0.8, 5); cloud(cx - 40, 430, 0.5, 8); if (S.wide) { cloud(cx - 560, 320, 1.3, 9); cloud(cx + 580, 260, 1.2, 12); } } },
      { d: 0.15, paint(c) { ridge(c, S, { y: 566, amp: 92, seed: 131, freq: 0.0045, rough: 0.35, fill: [[0, '#6a9fb0'], [1, '#a9cfae']], fadeTo: 580 }); ridge(c, S, { y: 592, amp: 54, seed: 134, freq: 0.004, rough: 0.25, fill: [[0, '#7db07c'], [1, '#a5cc80']], fadeTo: 620 }); } },
      { d: 0.35, paint(c) {
        wash(c, S, [[0, '#9cc973'], [0.3, '#5f9a4e'], [1, '#2c5a35']], 596, H); const r = rng(5); for (let i = 0; i < 22 * S.W / 460; i++) ger(c, r() * S.W, 604 + r() * 14, 0.22 + r() * 0.12);
        for (let i = 0; i < 9 * S.W / 460; i++) banner(c, r() * S.W, 616, 50 + r() * 16, ['#c5392c', '#e2b24a', '#2f6ea5', '#f4efe2'][i % 4], { w: 14, len: 18, pw: 1.4, pole: '#4a3a2a' });
        ger(c, cx - 138, 672, 1); ger(c, cx + 150, 664, 0.85, { band: '#2f6ea5', door: '#2f6ea5' }); if (S.wide) { ger(c, cx - 470, 690, 1.3); ger(c, cx + 500, 684, 1.2, { band: '#c08a2c' }); }
        [[-40, 650], [-18, 645], [20, 648], [48, 654], [70, 645], [-66, 648]].forEach(([x, y], i) => person(c, cx + x, y, 27, ['#7a2f28', '#2f4a6a', '#5a4426'][i % 3], { w: 0.2 })); horse(c, cx + 34, 704, 0.62, '#2a1c18', { rider: 1 }); horse(c, cx - 58, 716, 0.6, '#f1e8d8', {});
      } },
      { d: 0.7, paint(c) {
        [[-196, 846, 400, '#c5392c'], [-150, 852, 330, '#f4efe2'], [204, 850, 430, '#2f6ea5'], [160, 856, 340, '#e2b24a']].forEach(([x, y, h, col]) => { banner(c, cx + x, y, h, col, { w: 58, len: 124, pw: 5, dir: x < 0 ? 1 : -1, pole: '#3a2c1e' }); for (let i = 0; i < 9; i++) curve(c, [cx + x, y - h - 4], [cx + x + (i - 4) * 3, y - h + 8], [cx + x + (i - 4) * 4, y - h + 30], '#2a1c18', 2); });
        reedsRow(c, S, 860, 56, 6, '#3f7a40', { n: 170, lean: 0.5 }); wash(c, S, [[0, 'rgba(24,58,34,0)'], [0.4, 'rgba(24,58,34,0.9)'], [1, '#0d2417']], 800, H); reedsRow(c, S, 930, 80, 9, '#16361f', { n: 130, lean: 0.5 });
      } },
    ],
    live(c, t) { bird(c, cx + Math.cos(t * 0.3) * 110, 330 + Math.sin(t * 0.3) * 44, 0.85, '#fdfaf0', Math.sin(t * 0.3) * 0.3); },
  };
}

export function archive(S) {
  const { cx } = S; const half = S.wide ? 150 : 84; const b = { x0: cx - half, x1: cx + half, y0: 210, y1: 570 };
  const shelf = (c, s, k0, k1, seed) => { // 원근으로 물러나는 책시렁
    const X = (k) => cx + s * (half + (S.wide ? 640 : 170) * k ** 1.5); const T = (k) => 210 - 330 * k ** 1.3; const B = (k) => 570 + 330 * k ** 1.3; const r = rng(seed);
    poly(c, [[X(k0), T(k0)], [X(k1), T(k1)], [X(k1), B(k1)], [X(k0), B(k0)]], mix('#3f3a20', '#0c0d08', k1 * 0.8));
    for (let q = 0; q < 9; q++) { const y = (k, d = 0) => T(k) + (B(k) - T(k)) * ((q + d) / 9); const n = 13;
      for (let i = 0; i < n; i++) { const a = k0 + (k1 - k0) * (i / n); const e = k0 + (k1 - k0) * ((i + 0.86) / n); const h = 0.18 + r() * 0.3; if (r() < 0.12) continue; const col = mix(['#8a7a44', '#5f6b45', '#7d5a30', '#a3956a', '#46553f'][Math.floor(r() * 5)], '#0c0d08', 0.15 + k1 * 0.6); poly(c, [[X(a), y(a, h)], [X(e), y(e, h)], [X(e), y(e, 0.93)], [X(a), y(a, 0.93)]], col); }
      poly(c, [[X(k0), y(k0, 0.94)], [X(k1), y(k1, 0.94)], [X(k1), y(k1, 1.02)], [X(k0), y(k0, 1.02)]], mix('#6a5a30', '#0c0d08', k1 * 0.7)); }
    line(c, [[X(k0), T(k0)], [X(k0), B(k0)]], '#a08a4c', 2 + k0 * 5); line(c, [[X(k1), T(k1)], [X(k1), B(k1)]], '#0a0a06', 5 + k1 * 10);
  };
  return {
    layers: [
      { d: 0.12, paint(c) {
        room(c, S, b, { ceil: [[0, '#040503'], [1, '#14160d']], floor: [[0, '#4a4422'], [0.4, '#1c1c0f'], [1, '#050603']], side: [[0, '#050603'], [1, '#22220f']], back: [[0, '#1c2214'], [1, '#3a3a1c']] }); floorLines(c, S, b, 'rgba(0,0,0,0.4)');
        c.beginPath(); c.arc(cx, 330, 50, 0, TAU); c.fillStyle = '#9fc0c8'; c.fill(); for (let i = -3; i <= 3; i++) { line(c, [[cx + i * 14, 280], [cx + i * 14, 380]], '#141a10', 3); line(c, [[cx - 50, 330 + i * 14], [cx + 50, 330 + i * 14]], '#141a10', 3); } c.beginPath(); c.arc(cx, 330, 52, 0, TAU); c.strokeStyle = '#141a10'; c.lineWidth = 8; c.stroke();
        rays(c, cx, 330, 560, '#bfe0e0', 0.17, 4, 6, 1.9, 0.6);
      } },
      { d: 0.4, paint(c) { [-1, 1].forEach((s) => { shelf(c, s, 0.05, 0.24, 3 + s); shelf(c, s, 0.32, 0.58, 7 + s); shelf(c, s, 0.68, 1.12, 11 + s); });
        // 사다리
        line(c, [[cx + 66, 640], [cx + 118, 250]], '#8a7238', 5); line(c, [[cx + 88, 646], [cx + 136, 252]], '#5a4a24', 5); for (let i = 1; i < 14; i++) line(c, [[cx + 66 + i * 3.7, 640 - i * 28], [cx + 88 + i * 3.4, 646 - i * 28]], '#8a7238', 3); } },
      { d: 0.65, paint(c) {
        glow(c, cx, 640, 260, '#ffc45e', 0.45); disc(c, cx, 770, 150, 20, 'rgba(0,0,0,0.5)'); poly(c, [[cx - 112, 682], [cx + 112, 682], [cx + 136, 706], [cx - 136, 706]], '#7a5a28'); rect(c, cx - 136, 706, 272, 11, '#2c2010'); [-120, 108].forEach((d) => rect(c, cx + d, 716, 13, 60, '#1a130a'));
        poly(c, [[cx - 40, 687], [cx + 46, 687], [cx + 52, 700], [cx - 46, 700]], '#efe2bb'); for (let i = 0; i < 7; i++) line(c, [[cx - 32 + i * 12, 689], [cx - 34 + i * 13, 698]], 'rgba(40,30,16,0.65)', 1.4);
        [[-84, '#8a3a24'], [-80, '#5f6b45'], [-86, '#a3956a'], [-82, '#46553f']].forEach(([d, col], i) => rect(c, cx + d - 22, 678 - i * 9, 46, 8, col)); rect(c, cx + 74, 670, 16, 18, '#2c2010'); disc(c, cx + 82, 668, 14, 4, '#c09040'); disc(c, cx + 82, 655, 5, 12, '#fff0c0');
        person(c, cx - 8, 684, 112, '#0a0b07'); line(c, [[cx + 6, 592], [cx + 14, 640]], 'rgba(255,206,120,0.75)', 2); vignette(c, S, 0.62, '#030402');
      } },
    ],
    lights: [{ x: cx + 82, y: 652, r: 230, hex: '#ffb950', d: 0.65, a: 0.6 }],
    live(c, t) { const r = rng(4); for (let i = 0; i < 26; i++) { const x = cx - 70 + r() * 150; const y = 360 + ((r() * 300 + t * (4 + r() * 5)) % 300); disc(c, x + Math.sin(t * 0.5 + i) * 9, y, 1.1, 1.1, rgba('#e8f2dc', 0.25 + 0.2 * Math.sin(t + i))); } },
  };
}

export function wudang(S) {
  const { cx } = S; const pk = (c, x, y, w, h, s, t, b) => crag(c, x, y, w, h, s, { fill: [[0, t], [1, b]], hi: 'rgba(255,226,170,0.35)', lo: 'rgba(40,40,60,0.2)', pow: 0.95 });
  return {
    layers: [
      { d: 0.05, paint(c) { wash(c, S, [[0, '#56688c'], [0.28, '#c49a92'], [0.5, '#f8c98a'], [0.66, '#fdeabf'], [1, '#6f7a58']]); glow(c, cx - 150, 430, 300, '#ffe9b0', 0.6); } },
      { d: 0.18, paint(c) {
        // 가운데 봉우리를 향해 절하는 봉우리들
        const n = S.wide ? 7 : 4; for (let i = n; i >= 1; i--) [-1, 1].forEach((s) => pk(c, cx + 10 + s * i * 74, 640, 130, 300 - i * 26 - (s > 0 ? 24 : 0), i * 3 + s, '#a88a92', '#efd3a8')); crag(c, cx + 10, 640, 210, 440, 9, { fill: [[0, '#ffdc74'], [0.16, '#f2b860'], [0.36, '#a07880'], [1, '#ecc99c']], hi: 'rgba(255,232,170,0.4)', lo: 'rgba(60,40,60,0.22)', pow: 0.95 }); roof(c, cx + 11, 200, 34, 13, { col: '#a8741f' }); rect(c, cx, 200, 22, 10, '#7a4a18'); mist(c, S, 520, 34, '#fff3d4', 0.75, 6); mist(c, S, 610, 60, '#fff3d4', 0.8, 9);
      } },
      { d: 0.4, paint(c) { const h = ridge(c, S, { y: 690, amp: 130, seed: 143, fill: [[0, '#6f7f60'], [1, '#a9a878']], fadeTo: 720 }); const r = rng(4); for (let i = 0; i < 60 * S.W / 460; i++) { const x = r() * S.W; fir(c, x, h(x) + 8, 30 + r() * 40, mix('#56694e', '#7e8c64', r()), i); } mist(c, S, 690, 44, '#ffeec8', 0.5, 12); } },
      { d: 0.65, paint(c) {
        c.beginPath(); c.moveTo(-S.M, 730); c.quadraticCurveTo(cx, 690, S.W + S.M, 716); c.lineTo(S.W + S.M, H); c.lineTo(-S.M, H); c.closePath(); c.fillStyle = vgrad(c, 700, H, [[0, '#77804e'], [0.35, '#39462f'], [1, '#141d17']]); c.fill();
        // 초가 오두막
        const x = cx + 104; rect(c, x - 66, 630, 132, 86, '#5a4028'); for (let i = 0; i < 9; i++) line(c, [[x - 66 + i * 16.5, 630], [x - 66 + i * 16.5, 716]], 'rgba(30,18,10,0.5)', 1.6); rect(c, x - 20, 654, 34, 62, '#1c120b'); rect(c, x + 28, 656, 26, 24, '#ffc873'); line(c, [[x + 41, 656], [x + 41, 680]], '#3a2616', 2);
        c.beginPath(); c.moveTo(x - 94, 642); c.quadraticCurveTo(x - 52, 590, x - 34, 572); c.quadraticCurveTo(x, 562, x + 34, 572); c.quadraticCurveTo(x + 54, 592, x + 94, 642); c.quadraticCurveTo(x, 622, x - 94, 642); c.closePath(); c.fillStyle = vgrad(c, 565, 642, [[0, '#d9b36a'], [1, '#7a5a30']]); c.fill(); const r = rng(6); for (let i = 0; i < 44; i++) { const k = r() * 2 - 1; stroke(c, x + k * 32, 574 + r() * 10, x + k * 84, 632 + r() * 8, 1.6, 'rgba(70,46,22,0.4)', 3); }
        curve(c, [x + 30, 566], [x + 60, 500], [x + 16, 440], 'rgba(255,255,255,0.28)', 9);
        // 태극을 그은 너럭바위
        rock(c, cx - 104, 792, 188, 46, 8, '#4a4c42'); disc(c, cx - 104, 757, 84, 19, '#b9b096'); c.save(); c.translate(cx - 104, 757); c.scale(1, 0.25); c.beginPath(); c.arc(0, 0, 50, 0, TAU); c.strokeStyle = '#2a2a24'; c.lineWidth = 4; c.stroke(); c.beginPath(); c.arc(0, 0, 50, -Math.PI / 2, Math.PI / 2); c.arc(0, 25, 25, Math.PI / 2, -Math.PI / 2, false); c.arc(0, -25, 25, Math.PI / 2, -Math.PI / 2, true); c.fillStyle = '#2a2a24'; c.fill(); disc(c, 0, -25, 7, 7, '#2a2a24'); disc(c, 0, 25, 7, 7, '#b9b096'); c.restore();
        person(c, cx - 8, 744, 82, '#2b2f2c'); line(c, [[cx - 15, 663], [cx + 1, 659]], '#e8d9a8', 2);
      } },
      { d: 1, paint(c) { [[-222, 900, 780], [-190, 960, 700], [-252, 930, 860]].forEach(([x, y, h], i) => bamboo(c, cx + x, y, h, 60 + i, '#1c2a1e', '#223524')); if (S.wide) [560, 620, 690, -520, -600].forEach((x, i) => bamboo(c, cx + x, 950, 800, 70 + i, '#1c2a1e', '#223524')); wash(c, S, [[0, 'rgba(16,24,18,0)'], [1, 'rgba(10,16,13,0.95)']], 810, H); } },
    ],
  };
}

const DIPPER = [[-120, 0], [-74, -18], [-34, -8], [8, 8], [28, 48], [92, 44], [100, 0]];
export function hanriver(S) {
  const { cx } = S; const dip = (c, y0, sy, a) => { const p = DIPPER.map(([x, y]) => [cx + x * 1.1 + 6, y0 + y * sy]); line(c, [...p, p[3]], `rgba(190,214,255,${a * 0.35})`, 1.3); p.forEach(([x, y]) => { glow(c, x, y, 20, '#dce8ff', a * 0.75); disc(c, x, y, 3.2, 3.2 * Math.min(1, Math.abs(sy)), `rgba(255,255,255,${a})`); }); };
  return {
    layers: [
      { d: 0.05, paint(c) { wash(c, S, [[0, '#020617'], [0.35, '#0a1d44'], [0.55, '#245083'], [1, '#04091c']]); stars(c, S, 151, 230, 560); const r = rng(8); for (let i = 0; i < 34; i++) glow(c, cx - 260 + i * 16 + (r() - 0.5) * 50, 560 - i * 15 + (r() - 0.5) * 50, 70, '#a9c0ff', 0.045); dip(c, 262, 1.25, 1); } },
      { d: 0.2, paint(c) { ridge(c, S, { y: 566, amp: 120, seed: 153, fill: [[0, '#0f2550'], [1, '#2a5487']], fadeTo: 580, bottom: 580 }); wall(c, S, 566, 22, 4, '#0c1c3e', { x1: cx - 40, merlon: 9 }); mist(c, S, 562, 26, '#8fb2e8', 0.4, 6); } },
      { d: 0.45, paint(c) {
        water(c, S, 566, H, [[0, '#3a6ba2'], [0.3, '#12305e'], [1, '#030818']], { hex: '#cfe0ff', n: 150, a: 1.2 }); dip(c, 664, -0.7, 0.75); const r = rng(4); for (let i = 0; i < 46; i++) disc(c, r() * S.W, 590 + r() * 230, 1.2, 0.8, 'rgba(230,240,255,0.4)');
        // 거북바위
        disc(c, cx + 88, 752, 128, 12, 'rgba(2,8,24,0.7)'); c.beginPath(); c.moveTo(cx - 14, 752); c.bezierCurveTo(cx + 10, 680, cx + 150, 672, cx + 190, 752); c.closePath(); c.fillStyle = vgrad(c, 690, 752, [[0, '#2c4774'], [1, '#081228']]); c.fill(); c.beginPath(); c.moveTo(cx - 10, 752); c.quadraticCurveTo(cx - 54, 744, cx - 46, 716); c.quadraticCurveTo(cx - 30, 704, cx - 8, 726); c.closePath(); c.fillStyle = '#142648'; c.fill();
        [[40, 722], [78, 708], [116, 710], [146, 728], [60, 740], [100, 734]].forEach(([x, y]) => { c.beginPath(); for (let i = 0; i <= 6; i++) c.lineTo(cx + x + Math.cos(i * TAU / 6) * 18, y + Math.sin(i * TAU / 6) * 10); c.strokeStyle = 'rgba(150,186,236,0.4)'; c.lineWidth = 1.5; c.stroke(); }); curve(c, [cx - 8, 740], [cx + 88, 636], [cx + 184, 740], 'rgba(210,228,255,0.6)', 2);
        for (let i = 0; i < 24; i++) { const x = cx - 230 + i * 20; curve(c, [x, 762 + (i % 3) * 7], [x + 14, 754 + (i % 3) * 7], [x + 30, 762 + (i % 3) * 7], 'rgba(224,238,255,0.4)', 2); }
      } },
      { d: 0.9, paint(c) { c.beginPath(); c.moveTo(-S.M, 830); c.quadraticCurveTo(cx - 90, 806, cx + 40, 880); c.quadraticCurveTo(cx + 180, 930, S.W + S.M, 890); c.lineTo(S.W + S.M, H); c.lineTo(-S.M, H); c.closePath(); c.fillStyle = '#02050f'; c.fill(); reedsRow(c, S, 880, 130, 5, '#02050f', { n: 44, lean: 0.24, plume: '#142648' }); rock(c, cx - 170, 846, 150, 42, 3, '#040a1a', 'rgba(150,186,236,0.4)'); vignette(c, S, 0.45, '#01030b'); } },
    ],
  };
}

export function underwater(S) {
  const { cx } = S;
  return {
    layers: [
      { d: 0.05, paint(c) { wash(c, S, [[0, '#6fd0c4'], [0.14, '#2b9396'], [0.45, '#0f4f5e'], [0.8, '#07222f'], [1, '#030d14']]); glow(c, cx - 30, -10, 330, '#eafff2', 0.75, 0.6); rays(c, cx - 40, -90, 960, '#c8fff0', 0.32, 6, 9, Math.PI / 2, 1.05); for (let i = 0; i < 14; i++) curve(c, [i * 80 - 60 * (i % 2), 20 + (i % 4) * 13], [i * 80 + 30, 6 + (i % 4) * 13], [i * 80 + 100, 22 + (i % 4) * 13], 'rgba(240,255,250,0.4)', 2.4); } },
      { d: 0.25, paint(c) { [[-210, 330, 480], [226, 360, 560]].forEach(([x, w, h], i) => crag(c, cx + (S.wide ? x * 2.6 : x), 880, w, h, 160 + i, { fill: [[0, '#146070'], [1, '#07222f']], hi: 'rgba(150,240,226,0.13)', lo: 'rgba(3,16,24,0.35)', pow: 0.7 })); mist(c, S, 640, 80, '#3fa6a0', 0.18, 5); } },
      { d: 0.55, paint(c) {
        ridge(c, S, { y: 790, amp: 44, seed: 163, freq: 0.006, fill: [[0, '#1b5a5e'], [0.25, '#0b2f3a'], [1, '#030d14']], edge: 'rgba(170,250,232,0.35)' }); const r = rng(3); for (let i = 0; i < 30; i++) { const x = cx - 100 + r() * 200; const y = 770 - r() * 60 * (1 - Math.abs(x - cx) / 110); rock(c, x, y, 44 + r() * 40, 20 + r() * 14, i + 4, mix('#0a2832', '#17474e', r()), 'rgba(170,250,232,0.24)'); }
        // 빛을 되비치지 않는 칼
        glow(c, cx + 2, 600, 170, '#9ff5e2', 0.2); c.save(); c.translate(cx + 4, 742); c.rotate(0.13); poly(c, [[-15, 0], [-18, -168], [17, -168], [15, 0]], '#010406'); line(c, [[17, -166], [15, 0]], 'rgba(160,240,224,0.55)', 1.6); rect(c, -32, -177, 62, 10, '#010406'); line(c, [[-32, -177], [30, -177]], 'rgba(160,240,224,0.45)', 1.4); rect(c, -9, -240, 17, 66, '#010406'); c.beginPath(); c.arc(0, -251, 11, 0, TAU); c.strokeStyle = '#010406'; c.lineWidth = 6; c.stroke(); c.restore();
      } },
      { d: 0.9, paint(c) { const r = rng(7); const n = S.wide ? 40 : 17; for (let i = 0; i < n; i++) { const x = i < n / 2 ? r() * S.W * 0.22 - 12 : S.W * 0.8 + r() * S.W * 0.22; const h = 170 + r() * 320; c.beginPath(); c.moveTo(x - 6, 960); c.bezierCurveTo(x + 24, 960 - h * 0.35, x - 28, 960 - h * 0.65, x + 10, 960 - h); c.bezierCurveTo(x - 14, 960 - h * 0.65, x + 38, 960 - h * 0.35, x + 9, 960); c.closePath(); c.fillStyle = i % 3 ? '#04161c' : '#08252b'; c.fill(); } wash(c, S, [[0, 'rgba(2,10,15,0)'], [1, 'rgba(2,8,12,0.95)']], 780, H); vignette(c, S, 0.45, '#020a0f'); } },
    ],
    live(c, t) { const r = rng(9); for (let i = 0; i < 26; i++) { const k = (r() + t * (0.04 + r() * 0.05)) % 1; const x = cx + (r() - 0.5) * 330 + Math.sin(t * 1.2 + i) * 9; const q = 2 + r() * 5; c.beginPath(); c.arc(x, 800 - k * 780, q * (0.6 + k * 0.7), 0, TAU); c.strokeStyle = rgba('#dcfff6', 0.5 * (1 - k * 0.5)); c.lineWidth = 1.2; c.stroke(); }
      for (let i = 0; i < 4; i++) { const a = 0.05 + 0.04 * Math.sin(t * 0.7 + i * 2); poly(c, [[cx - 100 + i * 50, 0], [cx - 70 + i * 50, 0], [cx - 150 + i * 120, 760], [cx - 230 + i * 120, 760]], rgba('#d6fff2', a)); } },
  };
}

export function guiyun(S) {
  const { cx } = S; const burn = S.weather === 'embers'; const st = burn ? { body: '#1c0a08', roof: '#0c0506', edge: '#ff8a3c', lit: '#ff9a34', litA: 0.95 } : { body: '#26313f', roof: '#18202c', edge: 'rgba(220,228,236,0.5)', lit: '#ffd28a', litA: 0.6, tile: 'rgba(200,214,230,0.13)' };
  const sky = burn ? [[0, '#14060a'], [0.4, '#6a1710'], [0.62, '#e8591c'], [1, '#1a0706']] : [[0, '#39485c'], [0.4, '#7f8fa0'], [0.62, '#d6d2c4'], [1, '#2c3743']];
  const fires = burn ? [[-150, 470, 26, 90], [-70, 396, 34, 130], [30, 360, 40, 160], [118, 410, 32, 120], [178, 480, 26, 90]] : [];
  return {
    layers: [
      { d: 0.05, paint(c) { wash(c, S, sky); if (burn) for (let i = 0; i < 13; i++) { const r = rng(i + 3); glow(c, cx - 260 + r() * 520, 120 + r() * 260, 120 + r() * 120, i % 3 ? '#1a080a' : '#d8501c', 0.5, 0.6); } else glow(c, cx + 120, 420, 260, '#fff2d8', 0.5); } },
      { d: 0.2, paint(c) { ridge(c, S, { y: 600, amp: 110, seed: 171, fill: burn ? [[0, '#3a0f0c'], [1, '#a8401c']] : [[0, '#5a6a7a'], [1, '#b4b8b4']], fadeTo: 620 }); [-1, 1].forEach((s) => hall(c, cx + s * (S.wide ? 460 : 232), 640, 230, 140, { ...st, litA: st.litA * 0.6 })); mist(c, S, 622, 40, burn ? '#ff7a2c' : '#e6e6de', 0.4, 7); } },
      { d: 0.45, paint(c) {
        const w = S.wide ? 520 : 384; hall(c, cx, 706, w, 330, { ...st, bays: 8, base: 0.07, roofK: 0.5, stone: burn ? '#3a1510' : '#8a929a', dark: burn ? [] : [0, 1, 2, 5, 6, 7] }); roof(c, cx, 392, w * 0.62, 84, { col: st.roof, edge: st.edge, tile: st.tile });
        rect(c, cx - 60, 556, 120, 34, '#0c0a0c'); c.strokeStyle = '#d8c48f'; c.lineWidth = 2.4; c.strokeRect(cx - 60, 556, 120, 34); c.font = '900 24px "Noto Serif KR","Noto Serif CJK KR",serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#e9cf8c'; c.fillText('莊 雲 歸', cx, 574);
        for (let i = 0; i < 6; i++) rect(c, cx - 96 - i * 10, 712 + i * 10, 192 + i * 20, 11, mix(burn ? '#6a2414' : '#a2a8aa', '#1a0f10', i * 0.09)); if (burn) { line(c, [[cx + 40, 540], [cx + 120, 700]], '#0c0506', 15); line(c, [[cx + 40, 540], [cx + 120, 700]], 'rgba(255,140,60,0.6)', 2); line(c, [[cx - 130, 470], [cx - 60, 560]], '#0c0506', 11); }
      } },
      { d: 0.75, paint(c) {
        wash(c, S, burn ? [[0, '#5c1d10'], [0.4, '#1f0a08'], [1, '#080303']] : [[0, '#66707a'], [0.4, '#2c343e'], [1, '#0c1016']], 772, H); [-1, 1].forEach((s) => { const x = cx + s * 172; poly(c, [[x - 19, 850], [x - 13, 772], [x + 13, 772], [x + 19, 850]], '#120d10'); rect(c, x - 22, 736, 44, 37, burn ? '#ff8a34' : '#ffcf8a'); [-20, -7, 7, 19].forEach((d) => rect(c, x + d - 1.5, 736, 3, 37, '#120d10')); roof(c, x, 738, 72, 24, { col: '#120d10', edge: st.edge }); });
        if (burn) [[-46, 812, 70], [34, 806, 74], [2, 826, 84]].forEach(([x, y, h]) => person(c, cx + x, y, h, '#0a0404')); else { person(c, cx - 18, 792, 60, '#1a212b', { staff: 1 }); person(c, cx + 24, 796, 56, '#2b4358'); } vignette(c, S, 0.5, burn ? '#080202' : '#070a10');
      } },
    ],
    lights: burn ? [{ x: cx, y: 520, r: 400, hex: '#ff5a18', d: 0.45, a: 0.6 }, { x: cx, y: 660, r: 220, hex: '#ffb04a', d: 0.45, a: 0.5 }] : [{ x: cx, y: 660, r: 120, hex: '#ffc870', d: 0.45, a: 0.4 }],
    live(c, t, _, sway) { fires.forEach(([x, y, w, h], i) => flame(c, cx + x + sway(0.45), y, w, h, t + i * 1.7)); },
  };
}

export function tomb(S) {
  const { cx } = S; const D = { x: cx + 10, y: 716, w: 196, h: 268 };
  return {
    layers: [
      { d: 0.08, paint(c) { wash(c, S, [[0, '#0a1a18'], [0.4, '#2f5148'], [0.7, '#5b7d63'], [1, '#0d1a14']]); glow(c, cx - 140, 80, 360, '#e6f6d2', 0.5); } },
      { d: 0.2, paint(c) {
        crag(c, cx + 10, 760, S.wide ? 1500 : 760, 700, 181, { fill: [[0, '#4b6a5e'], [0.5, '#2b463d'], [1, '#12241e']], hi: 'rgba(206,230,196,0.2)', lo: 'rgba(5,16,13,0.4)', pow: 0.42, n: 130, sw: 0.3, side: -1, edge: 'rgba(224,244,208,0.4)' }); const r = rng(3); for (let i = 0; i < 34; i++) { const x = cx - 230 + r() * 480; const y = 170 + r() * 430; for (let q = 0; q < 12; q++) disc(c, x + (r() - 0.5) * 62, y + (r() - 0.5) * 12, 3 + r() * 5, 2 + r() * 3, `rgba(${88 + r() * 40},${130 + r() * 40},84,0.55)`); for (let k = 0; k < 4; k++) curve(c, [x + k * 9 - 14, y], [x + k * 9 - 12, y + 20], [x + k * 9 - 17, y + 30 + r() * 46], 'rgba(98,140,84,0.4)', 1.7); }
      } },
      { d: 0.35, paint(c) {
        // 반쯤 묻힌 돌문
        poly(c, [[D.x - D.w * 0.72, D.y + 40], [D.x - D.w * 0.66, D.y - D.h - 34], [D.x + D.w * 0.66, D.y - D.h - 34], [D.x + D.w * 0.72, D.y + 40]], '#0b1814'); rect(c, D.x - D.w * 0.76, D.y - D.h - 60, D.w * 1.52, 40, '#2f4a40'); line(c, [[D.x - D.w * 0.76, D.y - D.h - 60], [D.x + D.w * 0.76, D.y - D.h - 60]], 'rgba(224,244,208,0.6)', 2.4);
        [-1, 1].forEach((s) => { const x0 = D.x + (s < 0 ? -D.w / 2 : 3); const w = D.w / 2 - 3; rect(c, x0, D.y - D.h, w, D.h + 40, hgrad(c, x0, x0 + w, s < 0 ? [[0, '#5d7c6a'], [1, '#33503f']] : [[0, '#3c5a49'], [1, '#22382d']])); c.strokeStyle = 'rgba(10,24,19,0.6)'; c.lineWidth = 3; c.strokeRect(x0 + 11, D.y - D.h + 14, w - 22, D.h - 30); c.beginPath(); c.arc(x0 + w / 2 + s * -12, D.y - D.h * 0.47, 15, 0, TAU); c.strokeStyle = '#12241c'; c.lineWidth = 6; c.stroke(); c.strokeStyle = 'rgba(214,236,196,0.45)'; c.lineWidth = 1.6; c.stroke(); }); rect(c, D.x - 3, D.y - D.h, 6, D.h + 40, '#040b08');
        const r = rng(6); for (let i = 0; i < 46; i++) { const x = D.x - D.w * 0.7 + r() * D.w * 1.4; const y = D.y - D.h - 58 + r() * r() * 270; for (let q = 0; q < 9; q++) disc(c, x + (r() - 0.5) * 38, y + (r() - 0.5) * 20, 3 + r() * 6, 2.5 + r() * 4, `rgba(${70 + r() * 60},${112 + r() * 50},66,0.8)`); } for (let i = 0; i < 20; i++) { const x = D.x - D.w * 0.7 + r() * D.w * 1.4; curve(c, [x, D.y - D.h - 40], [x + 5, D.y - D.h], [x - 3, D.y - D.h + 20 + r() * 110], '#4e7446', 2.4); }
        rays(c, cx - 200, -40, 1000, '#ecffd6', 0.24, 5, 5, 1.22, 0.42);
      } },
      { d: 0.65, paint(c) { ridge(c, S, { y: 742, amp: 46, seed: 187, fill: [[0, '#3a5a3c'], [0.4, '#152a1e'], [1, '#060d0a']] }); reedsRow(c, S, 760, 74, 8, '#4f7a4a', { n: 170, lean: 0.24 }); reedsRow(c, S, 810, 90, 9, '#1c3525', { n: 170, lean: 0.24 }); person(c, cx - 74, 758, 76, '#07110d'); person(c, cx - 42, 762, 68, '#0c1a16'); } },
      { d: 1, paint(c) { [[-250, 1010, 1080], [262, 1020, 1150]].forEach(([x, y, h], i) => { const px = cx + (S.wide ? x * 2.4 : x); rect(c, px - 24, 0, 48, y, '#040a08'); for (let k = 0; k < 7; k++) { const s = i ? -1 : 1; const by = 60 + k * 62; stroke(c, px, by, px + s * (130 - k * 9), by + 44, 5, '#040a08', -8); for (let q = 0; q < 16; q++) stroke(c, px + s * q * 8, by + q * 2.7, px + s * (q * 8 + 13), by + q * 2.7 + 27, 3, '#0a1812', 2); } }); wash(c, S, [[0, 'rgba(4,10,8,0)'], [1, 'rgba(3,8,6,0.95)']], 790, H); vignette(c, S, 0.4, '#030806'); } },
    ],
    live(c, t) { const r = rng(5); for (let i = 0; i < 16; i++) { const x = cx - 190 + r() * 380; const y = 420 + r() * 330; const a = Math.max(0, Math.sin(t * (0.7 + r()) + i * 2)); disc(c, x + Math.sin(t * 0.6 + i) * 16, y + Math.cos(t * 0.5 + i) * 11, 2, 2, rgba('#eaffb0', 0.7 * a)); } },
  };
}
export { creases, cloudSea, shimmer, moon, lantern, pine, gate };
