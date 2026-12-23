// 배경 가: 객청, 언덕, 폐허, 눈길, 갈대밭, 인의장, 대청
import { H, rng, rgba, wash, glow, poly, rect, line, curve, disc, stroke, stars, moon, ridge, creases, mist, water, mirror, shimmer, snowBank, vignette, vgrad, hgrad } from './paint.js';
import { hall, tower, lantern, lampPole, wall, gate, bareTree, willow, reedsRow, banner, boat, person, bird, rock, graveSword, ribbon, fir, roof } from './props.js';

/** 한 점 원근의 방: 뒷벽 사각형을 받아 벽·천장·바닥을 칠한다 */
export function room(c, S, b, col) {
  const L = -S.M; const R = S.W + S.M;
  poly(c, [[L, 0], [R, 0], [b.x1, b.y0], [b.x0, b.y0]], vgrad(c, 0, b.y0, col.ceil));
  poly(c, [[L, H], [R, H], [b.x1, b.y1], [b.x0, b.y1]], vgrad(c, b.y1, H, col.floor));
  poly(c, [[L, 0], [b.x0, b.y0], [b.x0, b.y1], [L, H]], hgrad(c, L, b.x0, col.side));
  poly(c, [[R, 0], [b.x1, b.y0], [b.x1, b.y1], [R, H]], hgrad(c, R, b.x1, col.side));
  rect(c, b.x0, b.y0, b.x1 - b.x0, b.y1 - b.y0, vgrad(c, b.y0, b.y1, col.back));
}
export function floorLines(c, S, b, col, n = 11) {
  for (let i = 0; i <= n; i++) { const k = i / n; line(c, [[b.x0 + (b.x1 - b.x0) * k, b.y1], [S.cx + (k - 0.5) * S.W * 2.1, H]], col, 1.6); }
}

export function inn(S) {
  const { cx } = S; const half = S.wide ? 330 : 168; const b = { x0: cx - half, x1: cx + half, y0: 205, y1: 600 };
  const win = { x: cx - 8, y: 390, w: 190, h: 215 };
  return {
    layers: [
      { d: 0.1, paint(c) {
        wash(c, S, [[0, '#0a1230'], [0.5, '#33477a'], [0.62, '#6f83b0'], [1, '#aab6d6']], 180, 620);
        ridge(c, S, { y: 470, amp: 70, seed: 4, fill: '#2a3a66' });
        snowBank(c, S, 492, 26, 6, '#b9c5e4', '#7f90bb');
        lampPole(c, cx + 18, 500, 124, 0.5); person(c, cx + 4, 502, 52, '#0a1024');
      } },
      { d: 0.35, paint(c) {
        const w = win; c.save(); c.beginPath(); c.rect(-S.M, 0, S.W + 2 * S.M, H); c.rect(w.x - w.w / 2, w.y - w.h / 2, w.w, w.h); c.clip('evenodd');
        room(c, S, b, { ceil: [[0, '#070404'], [1, '#1d100a']], floor: [[0, '#5a3519'], [0.4, '#2b180d'], [1, '#0b0605']], side: [[0, '#0b0605'], [1, '#3a2012']], back: [[0, '#2a170d'], [0.6, '#6a3d1c'], [1, '#4b2a14']] });
        floorLines(c, S, b, 'rgba(8,4,2,0.55)');
        for (let i = 0; i < 9; i++) { const y = b.y1 + (i / 9) ** 1.7 * 400; line(c, [[-S.M, y], [S.W + S.M, y]], 'rgba(8,4,2,0.22)', 1); }
        for (let i = 0; i < 6; i++) { const k = (i / 6) ** 1.4; const y = b.y0 * (1 - k); const x = b.x0 * (1 - k); rect(c, x, y - 5, S.W - 2 * x, 9 + k * 10, '#0d0705'); }
        // 술독 시렁
        [-1, 1].forEach((s) => { const x = cx + s * (half - 34); rect(c, x - 31, 330, 62, 5, '#120905'); rect(c, x - 31, 420, 62, 5, '#120905');
          for (let i = 0; i < 6; i++) { const px = x - 21 + (i % 3) * 21; const py = i < 3 ? 330 : 420; disc(c, px, py - 12, 9, 12, '#1d0f08'); rect(c, px - 4, py - 28, 8, 6, '#5a1a14'); line(c, [[px + 6, py - 17], [px + 7, py - 7]], 'rgba(255,190,100,0.5)', 1.5); } });
        c.restore();
        // 창틀과 살
        c.strokeStyle = '#160b06'; c.lineWidth = 11; c.strokeRect(w.x - w.w / 2, w.y - w.h / 2, w.w, w.h);
        line(c, [[w.x, w.y - w.h / 2], [w.x, w.y + w.h / 2]], '#160b06', 6); line(c, [[w.x - w.w / 2, w.y - 62], [w.x + w.w / 2, w.y - 62]], '#160b06', 5);
        for (let i = 1; i < 8; i++) line(c, [[w.x - w.w / 2 + i * w.w / 8, w.y - w.h / 2], [w.x - w.w / 2 + i * w.w / 8, w.y - 62]], '#160b06', 2.5);
        rect(c, w.x - w.w / 2 - 8, w.y + w.h / 2, w.w + 16, 9, '#241309'); disc(c, w.x, w.y + w.h / 2 - 2, w.w / 2, 5, 'rgba(230,236,255,0.75)');
        poly(c, [[w.x - 90, 600], [w.x + 90, 600], [w.x + 190, 760], [w.x - 190, 760]], 'rgba(150,175,235,0.07)');
        glow(c, cx, 690, 330, '#ff9a3c', 0.45, 0.55);
      } },
      { d: 0.6, paint(c) {
        [-1, 1].forEach((s) => { const x = cx + s * (half + 34); rect(c, x - 13, 0, 26, 660, hgrad(c, x - 13, x + 13, s < 0 ? [[0, '#080403'], [0.7, '#2c170c'], [1, '#7a451c']] : [[0, '#7a451c'], [0.3, '#2c170c'], [1, '#080403']])); });
        lantern(c, cx - 128, 232, 0.95, { cord: 150 }); lantern(c, cx + 134, 214, 1.05, { cord: 150 });
        const table = (x, y, s) => { disc(c, x, y + 62 * s, 84 * s, 13 * s, 'rgba(0,0,0,0.45)'); poly(c, [[x - 80 * s, y], [x + 80 * s, y], [x + 92 * s, y + 13 * s], [x - 92 * s, y + 13 * s]], '#7a4a22'); rect(c, x - 92 * s, y + 13 * s, 184 * s, 7 * s, '#1c0e07'); [-66, 60].forEach((k) => rect(c, x + k * s, y + 18 * s, 9 * s, 48 * s, '#140a05'));
          disc(c, x - 22 * s, y + 2 * s, 17 * s, 6 * s, '#d9c9a6'); disc(c, x - 22 * s, y + 0.5 * s, 13 * s, 4 * s, '#8a5a2c'); rect(c, x + 22 * s, y - 24 * s, 13 * s, 26 * s, '#26334e'); disc(c, x + 50 * s, y + 3 * s, 8 * s, 4 * s, '#c9b48a'); };
        table(cx - 150, 640, 0.95); table(cx + 165, 660, 1.05); if (S.wide) { table(cx - 480, 700, 1.4); table(cx + 500, 710, 1.4); }
        // 화로
        disc(c, cx, 742, 92, 20, 'rgba(0,0,0,0.5)'); poly(c, [[cx - 62, 690], [cx + 62, 690], [cx + 42, 738], [cx - 42, 738]], '#1b120e'); disc(c, cx, 690, 64, 14, '#3a1608'); disc(c, cx, 690, 54, 10, '#ff8a2c'); disc(c, cx, 689, 34, 6, '#ffe09a');
        vignette(c, S, 0.55, '#050202');
      } },
    ],
    lights: [{ x: cx - 128, y: 232, r: 210, d: 0.6, a: 0.5 }, { x: cx + 134, y: 214, r: 220, d: 0.6, a: 0.5 }, { x: cx, y: 680, r: 250, hex: '#ff8a2c', d: 0.6, a: 0.6 }],
    live(c, t) { // 창밖의 눈, 화로의 불티
      const r = rng(12); c.save(); c.beginPath(); c.rect(win.x - 90, win.y - 60, 180, 160); c.clip(); c.fillStyle = 'rgba(240,244,255,0.8)';
      for (let i = 0; i < 34; i++) { const v = 16 + r() * 22; c.fillRect(win.x - 95 + ((r() * 190 + t * 6) % 190), win.y - 60 + ((r() * 170 + t * v) % 170), 1.8, 1.8); } c.restore();
      for (let i = 0; i < 9; i++) { const k = (r() + t * (0.12 + r() * 0.12)) % 1; c.fillStyle = rgba('#ffb35a', 0.85 * (1 - k)); c.fillRect(cx + Math.sin(k * 7 + i) * 26 + (r() - 0.5) * 60, 686 - k * 200, 2.2, 2.2); }
    },
  };
}

/** 눈 덮인 언덕과 등불. grave: 군도 꽂힌 무덤이 있는가 */
function lampHill(S, grave) {
  const { cx } = S; const px = cx + 74; let rib = [0, 0];
  const hill = (x) => 712 - 56 * Math.exp(-(((x - cx - 20) / 260) ** 2)) + Math.sin(x * 0.006) * 10;
  return {
    layers: [
      { d: 0.05, paint(c) { wash(c, S, [[0, '#05070f'], [0.45, '#121a33'], [0.68, '#2f3a60'], [1, '#0a0d18']]); stars(c, S, 21, 80, 480); glow(c, cx, 420, 420, '#cfd8ff', 0.13); c.beginPath(); c.arc(cx, 400, 250, 0, 7); c.strokeStyle = 'rgba(207,216,255,0.07)'; c.lineWidth = 1.5; c.stroke(); } },
      { d: 0.2, paint(c) {
        ridge(c, S, { y: 560, amp: 110, seed: 31, fill: [[0, '#1c2546'], [1, '#2a3560']], fadeTo: 600, bottom: 610 });
        wall(c, S, 596, 38, 8, '#10152a', { merlon: 13, gaps: [[cx - 150, cx - 105, 30], [cx + 150, cx + 178, 34], [cx - 420, cx - 380, 25], [cx + 400, cx + 440, 30]] });
        gate(c, cx - 60, 596, 104, 112, '#0e1326', { arch: '#2a3354' }); mist(c, S, 590, 34, '#9aa6d6', 0.22, 3);
        water(c, S, 596, 760, [[0, '#4a567e'], [1, '#151a2c']], { n: 110 }); shimmer(c, px + 38, 600, 100, 24, '#ffc46b', 0.6);
      } },
      { d: 0.55, paint(c) {
        c.beginPath(); c.moveTo(-S.M, H); for (let x = -S.M; x <= S.W + S.M; x += 4) c.lineTo(x, hill(x)); c.lineTo(S.W + S.M, H); c.closePath(); c.fillStyle = vgrad(c, 650, H, [[0, '#46527c'], [0.13, '#1c2340'], [0.45, '#0a0e1c'], [1, '#05070e']]); c.fill();
        c.beginPath(); for (let x = -S.M; x <= S.W + S.M; x += 4) (x > -S.M ? c.lineTo(x, hill(x)) : c.moveTo(x, hill(x))); c.strokeStyle = 'rgba(223,230,255,0.55)'; c.lineWidth = 3; c.stroke();
        glow(c, px + 20, 668, 190, '#ffb347', 0.4, 0.3);
        if (grave) { c.beginPath(); c.moveTo(cx - 140, 690); c.bezierCurveTo(cx - 100, 640, cx - 20, 640, cx + 18, 686); c.closePath(); c.fillStyle = vgrad(c, 650, 692, [[0, '#8f9dc6'], [0.35, '#2c355a'], [1, '#161c36']]); c.fill(); curve(c, [cx - 128, 680], [cx - 62, 622], [cx + 8, 677], 'rgba(238,242,255,0.75)', 3);
        rib = graveSword(c, cx - 58, 662, 0.62); }
        lampPole(c, px, 668, 268, 1.12);
        for (let i = 0; i < 9; i++) disc(c, cx - 30 - i * 15 + (i % 2) * 13, 706 + i * 17, 7 + i * 0.4, 3, 'rgba(3,5,12,0.6)');
        bareTree(c, S.wide ? cx - 420 : cx - 212, 730, 300, 5, '#070a16', { lean: 1, snow: 'rgba(214,223,250,0.5)' }); if (S.wide) bareTree(c, cx + 520, 740, 360, 9, '#070a16', { lean: -1, snow: 'rgba(214,223,250,0.5)' });
        vignette(c, S, 0.5);
      } },
    ],
    lights: [{ x: px + 42, y: 454, r: 260, d: 0.55, a: 0.75 }, { x: px + 42, y: 454, r: 90, hex: '#ffe2a0', d: 0.55, a: 0.6 }],
    live: grave ? (c, t, _, sway) => { ribbon(c, rib[0] + sway(0.55), rib[1] + 8, 92, t, '#a3201c', { w: 5.5 }); ribbon(c, rib[0] + sway(0.55), rib[1] + 12, 62, t + 1, '#7a1713', { w: 4.5, drop: 0.5 }); } : undefined,
  };
}
export const innhill = (S) => lampHill(S, true);
export const hill = (S) => lampHill(S, false);

export function ruins(S) {
  const { cx } = S; const arch = (c, x, y, w, h, col, edge) => {
    c.beginPath(); c.moveTo(x - w * 0.5, y); c.lineTo(x - w * 0.47, y - h * 0.72); c.lineTo(x - w * 0.36, y - h * 0.7); c.lineTo(x - w * 0.34, y - h * 0.93); c.lineTo(x - w * 0.2, y - h); c.lineTo(x - w * 0.06, y - h * 0.9); c.lineTo(x + w * 0.02, y - h * 0.94); c.lineTo(x + w * 0.1, y - h * 0.76); c.lineTo(x + w * 0.24, y - h * 0.71); c.lineTo(x + w * 0.27, y - h * 0.5); c.lineTo(x + w * 0.42, y - h * 0.44); c.lineTo(x + w * 0.52, y);
    c.lineTo(x + w * 0.21, y); c.lineTo(x + w * 0.2, y - h * 0.32); c.arc(x, y - h * 0.32, w * 0.2, 0, Math.PI, true); c.lineTo(x - w * 0.21, y); c.closePath(); c.fillStyle = col; c.fill(); c.strokeStyle = edge; c.lineWidth = 2; c.stroke();
  };
  return {
    layers: [
      { d: 0.05, paint(c) { wash(c, S, [[0, '#0c1a24'], [0.4, '#2c5058'], [0.64, '#8fb0a6'], [1, '#33474c']]); stars(c, S, 3, 26, 260); moon(c, cx + 6, 520, 82, '#eef1de', 0.34); } },
      { d: 0.2, paint(c) {
        ridge(c, S, { y: 640, amp: 130, seed: 14, fill: [[0, '#4c6f72'], [1, '#86a49e']], fadeTo: 660 });
        wall(c, S, 660, 74, 12, '#3a585e', { merlon: 17, gaps: [[cx - 230, cx - 160, 44], [cx - 60, cx + 90, 58], [cx + 160, cx + 210, 40], [cx - 520, cx - 430, 50], [cx + 420, cx + 520, 52]] }); mist(c, S, 660, 60, '#c8dcd0', 0.4, 8);
      } },
      { d: 0.5, paint(c) {
        arch(c, cx, 716, 400, 420, '#14252c', 'rgba(206,228,214,0.35)');
        const r = rng(5); for (let i = 0; i < 46; i++) { const x = cx - 190 + r() * 380; const y = 716 - r() * 250; if (Math.abs(x - cx) > 88 || y < 470) if (y > 716 - 420 * (0.72 - Math.max(0, x - cx) / 700)) rect(c, x, y, 14 + r() * 16, 1.5, 'rgba(170,200,190,0.16)'); }
        rect(c, cx - 54, 404, 108, 27, '#0b161b'); line(c, [[cx - 54, 404], [cx + 54, 409]], 'rgba(206,228,214,0.4)', 1.4); // 기운 편액
        ridge(c, S, { y: 742, amp: 40, seed: 19, freq: 0.012, fill: [[0, '#24383d'], [0.3, '#101c21'], [1, '#060b0e']], edge: 'rgba(214,232,222,0.4)' });
        person(c, cx + 3, 724, 64, '#070d10', { staff: 1 });
      } },
      { d: 0.9, paint(c) {
        const r = rng(8); for (let i = 0; i < 16; i++) { const x = r() * S.W; if (Math.abs(x - cx) < 90) continue; c.save(); c.translate(x, 770 + r() * 80); c.rotate((r() - 0.5) * 0.9); rect(c, 0, 0, 40 + r() * 42, 19 + r() * 17, '#0a1317'); rect(c, 0, 0, 40, 2, 'rgba(200,220,210,0.25)'); c.restore(); }
        banner(c, cx - 158, 790, 250, '#4a1b1a', { w: 74, len: 110, pole: '#070d10', pw: 4 }); reedsRow(c, S, 850, 110, 6, '#070d10', { n: 60, lean: 0.35 }); vignette(c, S, 0.55, '#03080a');
      } },
    ],
    live(c, t) { for (let i = 0; i < 5; i++) bird(c, cx - 120 + ((t * 9 + i * 63) % 330), 330 + i * 17 + Math.sin(t * 1.4 + i) * 7, 0.36 + (i % 3) * 0.1, '#14252c', Math.sin(t * 2 + i) * 0.1); },
  };
}

export function snowroad(S) {
  const { cx } = S;
  return {
    layers: [
      { d: 0.05, paint(c) { wash(c, S, [[0, '#6c7da6'], [0.4, '#a9b5d0'], [0.62, '#e6e3e2'], [1, '#c9d2e6']]); glow(c, cx - 60, 500, 300, '#fff0d8', 0.6); disc(c, cx - 60, 470, 34, 34, 'rgba(255,248,232,0.8)'); } },
      { d: 0.15, paint(c) {
        const h = ridge(c, S, { y: 560, amp: 230, seed: 44, jag: 0.6, freq: 0.004, fill: [[0, '#8d9cc0'], [1, '#d5dae6']], fadeTo: 590 }); creases(c, S, h, 3, 'rgba(240,244,252,0.4)', { n: 40, len: 60, w: 5, lean: 0.8 });
        ridge(c, S, { y: 600, amp: 120, seed: 47, fill: [[0, '#7384ab'], [1, '#c3cbdf']], fadeTo: 630 }); mist(c, S, 606, 50, '#f2f2f4', 0.6, 4);
        const r = rng(4); for (let i = 0; i < 40 * S.W / 460; i++) fir(c, r() * S.W, 612 + r() * 12, 40 + r() * 46, '#6a7ba2', i);
      } },
      { d: 0.45, paint(c) {
        snowBank(c, S, 626, 34, 16, '#f4f5fa', '#a7b4d2', 'rgba(255,255,255,0.9)');
        // 굽이치는 길
        c.beginPath(); c.moveTo(cx + 26, 618); c.bezierCurveTo(cx + 110, 660, cx - 130, 690, cx - 60, 760); c.bezierCurveTo(cx - 10, 830, cx - 90, 900, cx - 190, H); c.lineTo(cx + 170, H); c.bezierCurveTo(cx + 130, 890, cx + 120, 820, cx + 42, 758); c.bezierCurveTo(cx - 40, 700, cx + 150, 662, cx + 38, 618); c.closePath(); c.fillStyle = vgrad(c, 618, H, [[0, '#c2cbe0'], [1, '#6f7fa8']]); c.fill();
        [-1, 1].forEach((s) => { c.beginPath(); c.moveTo(cx + 32 + s * 4, 620); c.bezierCurveTo(cx + 130, 660, cx - 85 + s * 12, 694, cx - 10 + s * 24, 760); c.bezierCurveTo(cx + 55 + s * 30, 830, cx + 10 + s * 50, 900, cx - 10 + s * 82, H); c.strokeStyle = 'rgba(80,96,140,0.45)'; c.lineWidth = 3; c.stroke(); });
        person(c, cx - 4, 742, 58, '#1d2746', { staff: 1 }); person(c, cx + 25, 746, 46, '#2a2138'); disc(c, cx + 25, 716, 13, 13, '#2a2138');
        [[cx - 118, 690, 250, 2, 0.6], [cx + 142, 700, 290, 7, -0.6], [cx - 62, 648, 120, 11, 0], [cx + 88, 652, 140, 13, 0]].forEach(([x, y, h, s, l]) => bareTree(c, x, y, h, s, '#33405f', { lean: l, snow: 'rgba(255,255,255,0.9)' }));
      } },
      { d: 1, paint(c) {
        bareTree(c, cx - 262, 1060, 860, 23, '#141b33', { lean: 0.35, snow: 'rgba(244,247,255,0.85)', depth: 7, fat: 0.7 }); bareTree(c, cx + 276, 1060, 900, 28, '#141b33', { lean: -0.35, snow: 'rgba(244,247,255,0.85)', depth: 7, fat: 0.7 });
        if (S.wide) { bareTree(c, cx - 560, 1040, 860, 31, '#141b33', { snow: 'rgba(244,247,255,0.85)' }); bareTree(c, cx + 590, 1040, 820, 36, '#141b33', { snow: 'rgba(244,247,255,0.85)' }); }
        wash(c, S, [[0, 'rgba(22,30,58,0)'], [1, 'rgba(22,30,58,0.85)']], 700, H);
      } },
    ],
  };
}

export function reeds(S) {
  const { cx } = S;
  return {
    layers: [
      { d: 0.05, paint(c) { wash(c, S, [[0, '#2b2036'], [0.3, '#7a3f3a'], [0.5, '#d98a42'], [0.6, '#f6cd7c'], [1, '#3a2417']]); glow(c, cx + 62, 540, 400, '#ffd98a', 0.7); disc(c, cx + 62, 528, 44, 44, '#fff1c4');
        for (let i = 0; i < 12; i++) stroke(c, cx - 420 + i * 70, 250 + (i * 53) % 170, cx - 180 + i * 70, 238 + (i * 53) % 170, 7, 'rgba(255,196,120,0.22)', 6); } },
      { d: 0.2, paint(c) {
        ridge(c, S, { y: 586, amp: 78, seed: 52, fill: [[0, '#a5633c'], [1, '#e0a058']], fadeTo: 600, bottom: 600 }); water(c, S, 590, 800, [[0, '#ffdf98'], [0.3, '#c9793a'], [1, '#4a2618']], { hex: '#fff0c0', a: 2, n: 120 }); shimmer(c, cx + 62, 592, 170, 70, '#fff6d8', 0.8);
        boat(c, cx - 74, 652, 1, '#3a1d14', { man: 1 });
      } },
      { d: 0.45, paint(c) { wash(c, S, [[0, 'rgba(110,60,28,0)'], [0.25, '#6e3c1c'], [1, '#3a1c0c']], 690, H); reedsRow(c, S, 720, 130, 31, '#7c4722', { n: 150, plume: '#e8b468', lean: 0.3 }); mist(c, S, 690, 40, '#ffd08a', 0.3, 5); } },
      { d: 0.75, paint(c) { wash(c, S, [[0, 'rgba(52,26,11,0)'], [0.3, '#34190b'], [1, '#1a0c07']], 780, H); reedsRow(c, S, 830, 240, 33, '#44230f', { n: 130, plume: '#c98a45', lean: 0.3, w: 2.4 }); } },
      { d: 1, paint(c) { wash(c, S, [[0, 'rgba(24,11,6,0)'], [0.5, '#1a0c07'], [1, '#0c0504']], 780, H); reedsRow(c, S, 990, 420, 35, '#1a0c07', { n: 70, plume: '#5a3216', lean: 0.32, w: 3.4 }); vignette(c, S, 0.4, '#0c0504'); } },
    ],
    live(c, t) { for (let i = 0; i < 7; i++) { const k = Math.abs(i - 3); bird(c, ((t * 14 + cx - 60) % (S.W + 240)) - 120 + (i - 3) * 23, 320 + k * 13 + Math.sin(t * 2 + i) * 3, 0.34, '#3a1a18', Math.sin(t * 5 + i) * 0.16); } },
  };
}

const manorHouses = (c, cx, o) => {
  const p = { body: o.body, roof: o.roof, tile: o.tile, edge: o.edge, lit: '#ffcf78', litA: o.litA };
  hall(c, cx - 180, 590, 150, 82, p); hall(c, cx + 176, 592, 160, 86, p); tower(c, cx + 96, 584, 112, 190, 2, p); hall(c, cx - 82, 588, 140, 100, p); hall(c, cx + 4, 598, 214, 138, p);
};
export function manor(S) {
  const { cx } = S; const st = { body: '#1c3a3c', roof: '#14292d', tile: 'rgba(170,215,196,0.16)', edge: 'rgba(214,240,222,0.55)', litA: 0.7 };
  return {
    layers: [
      { d: 0.05, paint(c) { wash(c, S, [[0, '#4e8287'], [0.35, '#9cc4b4'], [0.6, '#f0ecce'], [1, '#6f9c92']]); glow(c, cx - 110, 400, 300, '#fff7d8', 0.7); disc(c, cx - 110, 372, 30, 30, 'rgba(255,252,232,0.95)'); } },
      { d: 0.15, paint(c) { ridge(c, S, { y: 560, amp: 170, seed: 61, freq: 0.005, fill: [[0, '#79a9a2'], [1, '#d5e2cc']], fadeTo: 580 }); ridge(c, S, { y: 585, amp: 95, seed: 66, freq: 0.007, fill: [[0, '#4f8481'], [1, '#b6d0bf']], fadeTo: 600 }); mist(c, S, 578, 50, '#fbf8e0', 0.7, 6); } },
      { d: 0.35, paint(c) {
        water(c, S, 600, H, [[0, '#d3e2ca'], [0.25, '#7fb0a4'], [1, '#143034']], { hex: '#ffffff', a: 1.6, n: 130 });
        c.save(); mirror(c, 602, 0.62, (k) => manorHouses(k, cx, { ...st, body: '#5c8f88', roof: '#4b7f7a', edge: 'rgba(0,0,0,0)', litA: 0.35 })); c.restore();
        const r = rng(3); for (let i = 0; i < 40; i++) rect(c, cx - 260 + r() * 520, 604 + r() * 90, 30 + r() * 90, 1.5, 'rgba(232,242,222,0.3)');
        wall(c, S, 602, 17, 5, '#dfe6d0', { x0: cx - 272, x1: cx + 272, merlon: 90 }); rect(c, cx - 275, 583, 550, 5, '#14292d'); manorHouses(c, cx, st);
        poly(c, [[cx - 24, 602], [cx + 24, 602], [cx + 34, 616], [cx - 34, 616]], '#c8d4bd');
        lantern(c, cx - 34, 566, 0.25); lantern(c, cx + 42, 566, 0.25); mist(c, S, 612, 26, '#fbf8e0', 0.4, 9);
      } },
      { d: 0.6, paint(c) { boat(c, cx + 80, 716, 1.2, '#12282b', { man: 1 }); mirror(c, 724, 0.5, (k) => boat(k, cx + 80, 716, 1.2, 'rgba(18,40,43,0.35)', { man: 1 })); } },
      { d: 1, paint(c) { willow(c, S, -1, 15, '#0f2325', '#2c5f5a'); if (S.wide) willow(c, S, 1, 18, '#0f2325', '#2c5f5a', { span: 340 }); wash(c, S, [[0, 'rgba(9,25,27,0)'], [1, 'rgba(9,25,27,0.92)']], 740, H); } },
    ],
  };
}

export function banquet(S) {
  const { cx } = S; const half = S.wide ? 210 : 108; const b = { x0: cx - half, x1: cx + half, y0: 270, y1: 560 }; const lit = [];
  const cols = [0, 1, 2, 3].map((i) => ({ k: i / 3, x: half + 8 + (S.wide ? 440 : 116) * (i / 3) ** 1.45, w: 14 + 34 * (i / 3) ** 1.6, y0: 262 - 262 * (i / 3) ** 1.1, y1: 566 + 210 * (i / 3) ** 1.45 })).filter((p) => p.x + p.w * 0.7 + S.M < cx); // 화면 끝에 반쯤 걸리는 기둥은 뺀다
  cols.forEach((p) => [-1, 1].forEach((s) => lit.push({ x: cx + s * (p.x - p.w * 0.5 - 12 - p.k * 14), y: p.y0 + 110 + p.k * 118, s: 0.42 + p.k * 0.62 })));
  return {
    layers: [
      { d: 0.12, paint(c) {
        room(c, S, b, { ceil: [[0, '#0d0405'], [1, '#3a120d']], floor: [[0, '#6a2c18'], [0.5, '#33120c'], [1, '#0c0405']], side: [[0, '#120506'], [1, '#6e2415']], back: [[0, '#4a160f'], [0.55, '#a5431f'], [1, '#742a15']] });
        for (let i = 0; i < 7; i++) { const k = (i / 7) ** 1.3; const y = b.y0 * (1 - k); const e = (v) => (b.x0 + S.M) * Math.max(0, v / b.y0) - S.M; const y0 = y - 7 - k * 9; const y1 = Math.min(b.y0, y + 1 + k * 5); poly(c, [[e(y0), y0], [S.W - e(y0), y0], [S.W - e(y1), y1], [e(y1), y1]], '#1c0808'); line(c, [[e(y + 2), y + 2], [S.W - e(y + 2), y + 2]], 'rgba(216,196,143,0.4)', 2); } // 들보 끝은 벽 모서리에 맞춘다
        glow(c, cx, 440, 260, '#ffc45e', 0.6);
        for (let i = -2; i <= 2; i++) { const w = half * 0.32; rect(c, cx + i * half * 0.39 - w / 2, 365, w, 165, 'rgba(255,206,120,0.5)'); for (let q = 1; q < 4; q++) rect(c, cx + i * half * 0.39 - w / 2 + (q * w) / 4, 365, 1.4, 165, '#4a160f'); rect(c, cx + i * half * 0.39 - w / 2, 430, w, 1.6, '#4a160f'); }
        rect(c, cx - 66, 296, 132, 46, '#140607'); c.strokeStyle = '#d8c48f'; c.lineWidth = 3; c.strokeRect(cx - 66, 296, 132, 46);
        c.font = '900 34px "Noto Serif KR","Noto Serif CJK KR",serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#e9cf8c'; c.fillText('義 仁', cx, 320);
        poly(c, [[cx - 62, 560], [cx + 62, 560], [cx + 74, 578], [cx - 74, 578]], '#2a0d0a'); rect(c, cx - 26, 492, 52, 68, '#1a0707'); roof(c, cx, 494, 74, 13, { col: '#1a0707' });
        poly(c, [[cx - 25, 574], [cx + 25, 574], [cx + 160, H], [cx - 160, H]], vgrad(c, 574, H, [[0, '#d8372a'], [0.4, '#8f1c18'], [1, '#2a0808']])); [-1, 1].forEach((s) => line(c, [[cx + s * 22, 574], [cx + s * 146, H]], '#d8c48f', 2.2));
        person(c, cx, 566, 82, '#f1ead8'); disc(c, cx, 492, 6, 8, '#241012');
      } },
      { d: 0.35, paint(c) {
        [-1, 1].forEach((s) => { for (let i = 0; i < 5; i++) { const k = (i / 5) ** 1.3; const x = cx + s * (76 + k * 135); const y = 600 + k * 165; const q = 0.45 + k * 0.95;
          person(c, x + s * 16 * q, y - 6 * q, 84 * q, '#1d0909'); poly(c, [[x - 44 * q, y - 14 * q], [x + 44 * q, y - 14 * q], [x + 52 * q, y], [x - 52 * q, y]], '#7c3119'); rect(c, x - 52 * q, y, 104 * q, 24 * q, '#200a08'); [-24, 0, 24].forEach((d) => disc(c, x + d * q, y - 8 * q, 8 * q, 3 * q, '#e2c98e')); } });
      } },
      { d: 0.7, paint(c) {
        cols.forEach((p) => [-1, 1].forEach((s) => { const x = cx + s * p.x; const g = hgrad(c, x - p.w / 2, x + p.w / 2, s < 0 ? [[0, '#1c0606'], [0.65, '#7e1d16'], [1, '#e2603a']] : [[0, '#e2603a'], [0.35, '#7e1d16'], [1, '#1c0606']]); rect(c, x - p.w / 2, p.y0, p.w, p.y1 - p.y0, g); rect(c, x - p.w * 0.68, p.y1 - p.w * 0.4, p.w * 1.36, p.w * 0.5, '#150606'); rect(c, x - p.w / 2, p.y0 + 30 + p.k * 30, p.w, 5 + p.k * 5, '#d8a84e'); }));
        lit.forEach((l) => lantern(c, l.x, l.y, l.s, { round: 1, hex: '#ff9a4a', glow: '#ff7a2a', cord: 60 * l.s }));
        vignette(c, S, 0.6, '#080203');
      } },
    ],
    lights: [...lit.map((l) => ({ x: l.x, y: l.y, r: 150 * l.s + 40, hex: '#ff8a3a', d: 0.7, a: 0.42 })), { x: cx, y: 440, r: 220, hex: '#ffcf78', d: 0.12, a: 0.35 }],
  };
}
export { curve, rock };
