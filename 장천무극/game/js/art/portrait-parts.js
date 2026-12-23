// 초상의 조각: 얼굴, 머리, 옷, 소지품. viewBox 400x520, 얼굴 중심 (200,178). 빛: 오른쪽 등불, 왼쪽 달.
export const f = (n) => Math.round(n * 10) / 10;
export const P = (d, fill, extra = '') => `<path d="${d}" fill="${fill}"${extra ? ` ${extra}` : ''}/>`;
export const L = (d, stroke, w = 2, extra = '') => `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${extra ? ` ${extra}` : ''}/>`;
export const C = (x, y, r, fill, extra = '') => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${fill}"${extra ? ` ${extra}` : ''}/>`;
export const E = (x, y, rx, ry, fill, extra = '') => `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(rx)}" ry="${f(ry)}" fill="${fill}"${extra ? ` ${extra}` : ''}/>`;
/** 양끝이 가는 붓획 */
export function brush(x0, y0, cx, cy, x1, y1, w, fill, extra = '') {
  const dx = x1 - x0; const dy = y1 - y0; const l = Math.hypot(dx, dy) || 1; const nx = (-dy / l) * w; const ny = (dx / l) * w;
  return P(`M${f(x0)} ${f(y0)}Q${f(cx + nx)} ${f(cy + ny)} ${f(x1)} ${f(y1)}Q${f(cx - nx)} ${f(cy - ny)} ${f(x0)} ${f(y0)}Z`, fill, extra);
}
export function mixHex(a, b, k) {
  const p = parseInt(a.slice(1), 16); const q = parseInt(b.slice(1), 16); const ch = (s) => Math.round(((p >> s) & 255) * (1 - k) + ((q >> s) & 255) * k);
  return `#${((ch(16) << 16) | (ch(8) << 8) | ch(0)).toString(16).padStart(6, '0')}`;
}

/** 윤곽에 역광을 두른다 */
export const lit = (d, fill, k, w = 2.6) => P(d, fill) + L(d, `url(#${k.u}r)`, w);

export function defs(k) {
  const s = k.skin; const g = (id, x0, x1, stops, y = 0) => `<linearGradient id="${k.u}${id}" gradientUnits="userSpaceOnUse" x1="${x0}" y1="${y}" x2="${x1}" y2="0">${stops.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('')}</linearGradient>`;
  return `<defs>${g('s', 146, 254, [[0, mixHex(s, '#141a38', 0.66)], [0.42, mixHex(s, '#3a2f48', 0.3)], [0.75, s], [1, mixHex(s, '#ffe2a8', 0.45)]])}`
    + `${g('r', 40, 362, [[0, '#a9bcf5', 0.95], [0.36, '#a9bcf5', 0.12], [0.6, '#ffcf78', 0.08], [0.86, '#ffcf78', 0.95], [1, '#ffe6b0', 1]])}`
    + `${g('b', 60, 345, [[0, mixHex(k.col, '#070a18', 0.62)], [0.5, mixHex(k.col, '#070a18', 0.3)], [0.85, k.col], [1, mixHex(k.col, '#ffcf78', 0.3)]])}`
    + `${g('h', 130, 275, [[0, mixHex(k.hair, '#05070f', 0.4)], [0.65, k.hair], [1, mixHex(k.hair, '#ffcf78', 0.13)]])}`
    + `<linearGradient id="${k.u}f" x1="0" y1="0" x2="0" y2="1"><stop offset="0.62" stop-color="#fff"/><stop offset="0.955" stop-color="#fff" stop-opacity="0"/></linearGradient><mask id="${k.u}m"><rect x="-60" y="-40" width="520" height="560" fill="url(#${k.u}f)"/></mask></defs>`;
}

/* ---------- 얼굴 ---------- */
const JAW = { slim: [47, 40, 21, 246], round: [52, 49, 30, 241], square: [52, 49, 34, 247], gaunt: [47, 37, 22, 252], broad: [58, 56, 38, 249] };
export function faceShape(jaw) {
  const [w, j, c, chin] = JAW[jaw] ?? JAW.slim;
  return `M${200 - w} 160C${200 - w} 112 ${200 - w * 0.6} 96 200 96C${200 + w * 0.6} 96 ${200 + w} 112 ${200 + w} 160C${200 + w} 190 ${200 + j + 3} 207 ${200 + j} 216C${200 + j - 6} 232 ${200 + c} ${chin} 200 ${chin}C${200 - c} ${chin} ${200 - j + 6} 232 ${200 - j} 216C${200 - j - 3} 207 ${200 - w} 190 ${200 - w} 160Z`;
}
/** 눈썹: [안쪽 y, 꺾임, 바깥 y], 눈: 열림, 눈꼬리 */
const MOOD = {
  calm: { bi: 0, bo: 0, open: 1, lid: 0, m: 0 }, laugh: { bi: -3, bo: -1, open: 0, lid: -1, m: 5 }, sad: { bi: -9, bo: 7, open: 0.6, lid: 2, m: -7 },
  angry: { bi: 7, bo: -5, open: 0.8, lid: 0, m: -2 }, shock: { bi: -8, bo: -8, open: 1.5, lid: 0, m: 9 }, soft: { bi: -4, bo: 1, open: 0.74, lid: 0, m: 6 },
};
export function face(k, moodId) {
  const m = MOOD[moodId] ?? MOOD.calm; const u = k.u; const d = faceShape(k.jaw); const ink = k.ink ?? '#140d14'; const old = k.old ?? 0;
  let s = P('M174 218L172 286Q200 306 228 286L226 218Z', `url(#${u}s)`) + P('M174 226Q200 262 226 234L228 252Q204 280 173 262Z', 'rgba(14,12,34,0.5)');
  if (!k.hideEars) s += E(151, 176, 8, 15, mixHex(k.skin, '#141a38', 0.6)) + (k.halfEar ? '' : E(249, 176, 8, 15, k.skin) + L('M253 166Q257 176 251 187', '#ffe2a8', 1.6));
  s += P(d, `url(#${u}s)`);
  // 콧날을 경계로 한 그늘
  s += P(`M200 96C168 96 146 112 146 160C147 200 158 236 200 ${JAW[k.jaw]?.[3] ?? 246}Q196 232 197 222L190 210Q196 206 196 200C192 188 197 172 194 160Q192 140 200 96Z`, 'rgba(18,18,48,0.27)');
  s += brush(196, 172, 201, 190, 205, 200, 1.5, 'rgba(60,26,30,0.45)') + brush(192, 203, 198, 207, 206, 203, 1.1, 'rgba(60,26,30,0.5)');
  const y = 172; const bw = k.brow ?? 3.4;
  [-1, 1].forEach((q) => {
    const x = 200 + q * 24; const inX = x - q * 14; const outX = x + q * 16;
    s += brush(inX, y - 16 + m.bi, x + q * 2, y - 24 + (m.bi + m.bo) / 2 + (k.browArch ?? 0), outX, y - 17 + m.bo + (k.browTilt ?? -2), bw, k.browCol ?? ink);
    if (k.blind) { s += brush(inX + q * 2, y + 1, x, y + 4, outX - q * 2, y + 1, 1.6, ink); return; }
    if (moodId === 'laugh') { s += brush(inX + q * 1, y + 3, x + q, y - 9, outX - q * 1, y + 3, 2.4, ink); return; }
    const o = (k.eye ?? 5.4) * m.open; const tilt = k.eyeTilt ?? -2;
    s += P(`M${f(inX + q)} ${y + 2}Q${x} ${f(y - o - 1)} ${f(outX - q)} ${f(y + tilt)}Q${x + q} ${f(y + o * 0.72)} ${f(inX + q)} ${y + 2}Z`, q < 0 ? '#a7a3b8' : '#f1e8dc');
    s += `<g>${E(x + q * -0.5 + 1.5, y - 0.4 + m.lid, 4.7, Math.min(5.2, o * 0.86 + 0.6), k.iris ?? '#2a1a14')}${C(x + 3, y - 2.2, 1.2, '#fff6dc')}</g>`;
    s += brush(inX - q, y + 3, x, y - o * 1.45 - 1.5 + m.lid, outX + q * 3, y + tilt - 1, k.lash ?? 2, ink);
    if (old) s += L(`M${x - 9} ${y + 11}Q${x} ${y + 15} ${x + 10} ${y + 10}`, 'rgba(50,24,34,0.4)', 1.4) + L(`M${outX + q * 3} ${y - 2}L${outX + q * 9} ${y - 5}M${outX + q * 3} ${y + 2}L${outX + q * 9} ${y + 4}`, 'rgba(50,24,34,0.35)', 1.2);
  });
  if (old) s += L('M181 204Q172 212 171 224M221 203Q230 212 230 224', 'rgba(50,24,34,0.42)', 1.7) + L('M176 128Q200 122 226 128M182 118Q200 113 220 118', 'rgba(50,24,34,0.25)', 1.4);
  if (!k.noMouth) s += moodId === 'shock' ? E(202, 224, 5, 6, 'rgba(60,16,22,0.85)') : moodId === 'laugh' ? P('M187 218Q202 224 217 217Q203 236 187 218Z', 'rgba(70,16,24,0.85)') : brush(187, 221 - m.m * 0.5, 201, 222 + m.m, 216, 220 - m.m * 0.6, k.lips ? 2.7 : 1.7, k.lips ?? 'rgba(74,28,32,0.8)');
  if (moodId === 'soft' || moodId === 'laugh') s += E(232, 201, 11, 5.5, 'rgba(214,84,70,0.2)');
  if (moodId === 'soft') s += E(251, 178, 5, 10, 'rgba(214,60,50,0.35)') + E(168, 201, 9, 5, 'rgba(214,84,70,0.22)') + [176, 224].map((x) => brush(x - 11, y + 7, x, y + 11, x + 11, y + 6, 1.5, 'rgba(74,28,32,0.5)')).join('');
  if (moodId === 'sad' && !k.blind) s += brush(229, 180, 233, 196, 231, 209, 2.6, 'rgba(226,238,255,0.8)') + C(231, 210, 2.7, '#e6f0ff') + brush(166, 182, 176, 187, 187, 181, 1.4, 'rgba(50,24,34,0.4)');
  return s + L(`M${200 + (JAW[k.jaw]?.[0] ?? 47)} 150C${200 + (JAW[k.jaw]?.[0] ?? 47) + 1} 190 ${200 + (JAW[k.jaw]?.[1] ?? 40) + 4} 206 ${200 + (JAW[k.jaw]?.[1] ?? 40)} 216Q${200 + (JAW[k.jaw]?.[1] ?? 40) - 8} 234 218 243`, 'rgba(255,226,168,0.85)', 2);
}

/* ---------- 머리 ---------- */
const CAP = 'M143 180C132 120 150 78 202 76C256 78 270 122 257 180C255 160 250 142 240 130';
export const hairFront = {
  part: (k) => lit(`${CAP}C222 124 204 116 196 104C188 122 166 130 157 140C150 152 146 166 143 180Z`, `url(#${k.u}h)`, k),
  swept: (k) => lit(`${CAP}C228 134 206 126 180 106C176 124 160 134 154 146C149 158 146 168 143 180Z`, `url(#${k.u}h)`, k) + brush(182, 104, 168, 132, 158, 168, 3, k.hair) + brush(190, 100, 228, 122, 244, 160, 3.4, k.hair),
  back: (k) => lit(`${CAP}C232 112 216 104 200 104C182 104 164 112 157 132C150 150 146 164 143 180Z`, `url(#${k.u}h)`, k) + [172, 188, 204, 220, 234].map((x) => L(`M${x} 110Q${x + (x - 200) * 0.1} 92 ${200 + (x - 200) * 0.5} 80`, 'rgba(255,220,160,0.16)', 1.6)).join(''),
  fringe: (k) => lit(`${CAP}C238 146 232 138 226 122C222 140 212 144 206 126C200 144 186 146 184 124C178 142 164 146 160 138C152 150 147 166 143 180Z`, `url(#${k.u}h)`, k),
  nest: (k) => { let d = 'M132 196'; const n = 21; for (let i = 0; i <= n; i++) { const a = Math.PI * (1.08 - (i / n) * 1.16); const r = 82 + (i % 2 ? 9 : 0) + ((i * 7) % 5) * 3; d += `L${f(200 + Math.cos(a) * r)} ${f(154 - Math.sin(a) * r * 0.98)}`; } return lit(`${d}L262 200L252 168L244 146L232 134L226 146L214 126L206 142L192 124L184 144L170 130L164 148L154 150L148 172L140 204Z`, `url(#${k.u}h)`, k) + Array.from({ length: 24 }, (_, i) => { const a = Math.PI * (1.02 - (i / 23) * 1.04); const q = ((i * 5) % 7) / 7; const x = 200 + Math.cos(a) * 82; const y = 152 - Math.sin(a) * 80; return brush(x, y, x + Math.cos(a) * 16 + (q - 0.5) * 26, y - Math.sin(a) * 20, x + Math.cos(a) * 14 + (q - 0.5) * 48, y - Math.sin(a) * (14 + q * 18), 2.6, k.hair) + L(`M${f(200 + Math.cos(a) * 34)} ${f(140 - Math.sin(a) * 34)}Q${f(200 + Math.cos(a + 0.5) * 62)} ${f(148 - Math.sin(a + 0.5) * 60)} ${f(x)} ${f(y)}`, 'rgba(255,206,140,0.13)', 1.8); }).join(''); },
  shaved: (k) => P('M147 160C145 112 164 90 201 89C238 90 256 112 254 160C250 132 236 113 201 111C168 113 152 132 147 160Z', k.stubble ?? 'rgba(80,80,92,0.55)') + L('M206 88C240 91 256 116 254 158', 'rgba(255,226,168,0.9)', 2.4),
};
export const hairBack = {
  none: () => '',
  pony: (k) => lit('M226 84C288 60 326 110 316 176C310 224 326 258 304 306C300 262 278 238 276 194C274 148 262 116 226 104Z', `url(#${k.u}h)`, k) + brush(262, 104, 300, 150, 296, 262, 3, 'rgba(255,214,150,0.25)'),
  long: (k) => lit('M146 130C118 190 126 280 110 372Q150 400 170 330L232 330Q250 404 292 372C276 280 284 190 254 130Z', `url(#${k.u}h)`, k),
  wavy: (k) => lit('M146 122C104 160 130 214 104 262C90 304 116 330 108 384Q152 410 170 330L232 330Q250 414 296 384C288 330 312 306 296 262C272 214 298 160 254 122Z', `url(#${k.u}h)`, k),
  bun: (k) => lit('M168 84C156 44 184 26 206 28C234 30 246 54 232 86Z', `url(#${k.u}h)`, k) + L('M178 72Q202 54 226 72M184 50Q204 38 222 50', 'rgba(255,214,150,0.22)', 2),
  knot: (k) => lit('M182 84C172 56 184 38 202 38C222 38 232 58 220 84Z', `url(#${k.u}h)`, k),
};

/* ---------- 수염 ---------- */
const bf = (k) => `url(#${k.u}h)`;
export const beard = {
  chest: (k) => lit('M158 206C164 226 176 222 186 212Q200 208 216 212C226 222 236 226 243 206C250 250 236 300 222 332Q212 372 200 392Q188 368 178 334C162 300 150 250 158 206Z', bf(k), k, 2) + brush(198, 212, 182, 212, 172, 230, 3, k.hair) + brush(204, 212, 220, 212, 231, 230, 3, k.hair) + [186, 200, 214].map((x) => L(`M${x} 240Q${x - 4} 300 ${200 + (x - 200) * 0.5} 354`, 'rgba(255,240,210,0.22)', 1.8)).join(''),
  thin: (k) => brush(200, 212, 180, 214, 168, 244, 2.6, k.hair) + brush(203, 212, 222, 214, 234, 244, 2.6, k.hair) + lit('M190 236Q200 244 212 236C214 270 208 310 200 346C194 310 188 270 190 236Z', bf(k), k, 1.6),
  full: (k) => lit('M147 184C152 208 170 214 184 211Q202 206 218 211C232 214 248 206 253 184C262 224 254 262 232 280Q200 300 168 280C146 262 138 224 147 184Z', bf(k), k) + brush(186, 224, 201, 230, 217, 223, 2.4, '#1a0c10') + [170, 186, 202, 218, 232].map((x, i) => L(`M${x} 234Q${x + 2} 256 ${200 + (x - 200) * 0.8} ${274 + (i % 2) * 6}`, 'rgba(255,226,180,0.18)', 2)).join(''),
  short: (k) => lit('M152 200C160 218 176 214 186 211Q202 206 216 211C228 214 242 216 249 200C250 232 234 258 200 260C166 258 150 232 152 200Z', bf(k), k, 1.6) + brush(188, 223, 201, 228, 215, 222, 2, '#1a0c10'),
  scruff: (k) => Array.from({ length: 26 }, (_, i) => { const a = (i / 25) * 2 - 1; const x = 200 + a * 46; const y = 236 - a * a * 26; return L(`M${f(x)} ${f(y)}L${f(x + a * 7)} ${f(y + 15 + (i % 3) * 6)}`, k.hair, 2.6); }).join('') + brush(198, 212, 184, 212, 174, 222, 2.6, k.hair) + brush(204, 212, 218, 212, 229, 222, 2.6, k.hair),
  mustache: (k) => brush(199, 211, 180, 210, 164, 240, 3.8, k.hair) + brush(204, 211, 222, 210, 238, 240, 3.8, k.hair) + brush(194, 238, 200, 250, 200, 268, 3.4, k.hair),
  goatee: (k) => brush(198, 212, 186, 211, 176, 219, 1.9, k.hair) + brush(204, 212, 216, 211, 227, 219, 1.9, k.hair) + brush(200, 236, 202, 252, 200, 268, 3.6, k.hair),
};

/* ---------- 옷 ---------- */
export const torsoPath = (w, y = 292) => `M168 270C150 ${y - 6} ${200 - w * 0.7} ${y - 2} ${200 - w} ${y + 28}C${200 - w - 18} ${y + 66} ${200 - w - 24} 450 ${200 - w - 26} 524L${200 + w + 26} 524C${200 + w + 24} 450 ${200 + w + 18} ${y + 66} ${200 + w} ${y + 28}C${200 + w * 0.7} ${y - 2} 250 ${y - 6} 232 270Q200 296 168 270Z`;
const folds = (w, a = 0.35) => [[-0.78, 340, -0.86, 430, -0.8, 520], [0.76, 345, 0.88, 430, 0.8, 520], [-0.42, 400, -0.5, 460, -0.4, 522], [0.46, 396, 0.52, 460, 0.42, 522], [-0.95, 350, -0.7, 372, -0.6, 420]].map(([x0, y0, x1, y1, x2, y2]) => brush(200 + x0 * w, y0, 200 + x1 * w, y1, 200 + x2 * w, y2, 4, `rgba(4,6,16,${a})`)).join('');
export const garb = {
  /** 교령: 앞섶이 겹치는 옷 */
  cross: (k) => { const w = k.w ?? 118; return lit(torsoPath(w), `url(#${k.u}b)`, k, 3) + folds(w) + P('M170 268L178 262L212 372L196 402Z', k.inner ?? '#e6e0d2') + P('M232 268L224 262L166 420L176 470L190 430Z', k.inner ?? '#e6e0d2') + P('M160 274L171 266L206 392L192 424Z', k.trim ?? '#141a32') + P(`M240 274L229 266L150 470L140 524L170 524L186 440Z`, k.trim ?? '#141a32') + L('M240 276L186 440L172 522', `url(#${k.u}r)`, 1.8) + (k.sash ? P(`M${200 - w - 14} 466Q200 492 ${200 + w + 14} 466L${200 + w + 17} 498Q200 526 ${200 - w - 17} 498Z`, k.sash) : ''); },
  /** 몽골 델: 오른쪽으로 여미는 깃 */
  deel: (k) => { const w = k.w ?? 124; return lit(torsoPath(w), `url(#${k.u}b)`, k, 3) + folds(w) + P('M160 272Q200 306 240 272L246 290Q200 326 154 290Z', k.trim) + P('M176 306C206 322 250 328 280 366L290 420L274 420C268 384 232 346 172 326Z', k.trim) + [[262, 352], [280, 392], [240, 336]].map(([x, y]) => C(x, y, 4.6, '#d8c48f')).join('') + (k.sash ? P(`M${200 - w - 14} 462Q200 488 ${200 + w + 14} 462L${200 + w + 17} 500Q200 528 ${200 - w - 17} 500Z`, k.sash) : ''); },
  /** 승복 위의 가사: 한쪽 어깨에 걸친다 */
  kasaya: (k) => { const w = k.w ?? 116; let s = lit(torsoPath(w), `url(#${k.u}b)`, k, 3) + folds(w) + P('M168 270L180 264L212 360L198 392Z', k.inner ?? '#6a6a74') + P('M232 270L221 264L168 402L186 420Z', k.inner ?? '#6a6a74'); s += lit(`M${200 + w * 0.32} 284C${200 + w * 0.9} 292 ${200 + w + 8} 320 ${200 + w + 16} 390L${200 + w + 26} 524L${200 - w - 26} 524L${200 - w - 14} 440C${200 - w * 0.4} 440 ${200 + 10} 372 ${200 + w * 0.32} 284Z`, k.robe, k, 2.6); for (let i = 1; i < 5; i++) s += L(`M${f(200 + w * (0.32 + i * 0.16))} ${286 + i * 5}C${f(200 + w * (0.2 + i * 0.16))} ${380 + i * 8} ${f(200 - w * (0.4 - i * 0.2))} ${450 + i * 8} ${f(200 - w * (1.05 - i * 0.24))} ${460 + i * 16}`, k.robeLine ?? 'rgba(255,220,150,0.3)', 2.2); return s; },
  /** 털 깃 외투 */
  fur: (k) => { const w = k.w ?? 134; const tuft = []; for (let i = 0; i <= 26; i++) { const a = Math.PI * (i / 26); const x = 200 - Math.cos(a) * (w * 0.76); const y = 296 + Math.sin(a) * 62; tuft.push(`${i ? 'L' : 'M'}${f(x - Math.cos(a) * (i % 2 ? 16 : 0))} ${f(y + Math.sin(a) * (i % 2 ? 20 : 2))}`); } return lit(torsoPath(w), `url(#${k.u}b)`, k, 3) + folds(w) + L('M200 350L196 522', 'rgba(4,6,16,0.6)', 4) + lit(`${tuft.join('')}L252 262Q200 312 148 262Z`, k.fur, k, 2.4) + Array.from({ length: 24 }, (_, i) => { const a = Math.PI * ((i + 0.5) / 24); const x = 200 - Math.cos(a) * w * 0.6; const y = 294 + Math.sin(a) * 40; return L(`M${f(x)} ${f(y)}L${f(x - Math.cos(a) * 13)} ${f(y + 13)}`, 'rgba(255,240,214,0.2)', 1.8); }).join(''); },
  /** 누비 갑옷 */
  armor: (k) => { const w = k.w ?? 126; let s = lit(torsoPath(w), `url(#${k.u}b)`, k, 3); for (let r = 0; r < 6; r++) for (let i = -4; i <= 4; i++) s += L(`M${200 + i * 26 - 11} ${344 + r * 32}q11 14 22 0`, 'rgba(210,200,170,0.28)', 2); [-1, 1].forEach((q) => { for (let r = 0; r < 3; r++) s += lit(`M${200 + q * (w - 34)} ${296 + r * 26}L${200 + q * (w + 14 + r * 5)} ${318 + r * 28}L${200 + q * (w + 10 + r * 5)} ${346 + r * 28}L${200 + q * (w - 40)} ${322 + r * 26}Z`, mixHex(k.col, '#0a0e1c', 0.35), k, 1.8); }); return `${s + P('M160 270Q200 306 240 270L250 296Q200 334 150 296Z', k.trim)}${k.badge ? C(238, 372, 13, '#c89a4a') + C(238, 372, 8, 'none', 'stroke="#6a4a1c" stroke-width="2"') : ''}`; },
  /** 누더기 */
  rags: (k) => { const w = k.w ?? 122; let s = garb.cross(k); [[120, 356, 40, 44, -8, '#5a4636'], [268, 372, 44, 40, 10, '#39405c'], [232, 452, 50, 44, -6, '#6b5238'], [104, 446, 44, 48, 6, '#3a3148'], [172, 474, 34, 34, 12, '#7a5a3a']].forEach(([x, y, a, b, r, col]) => { s += `<g transform="rotate(${r} ${x} ${y})"><rect x="${x}" y="${y}" width="${a}" height="${b}" fill="${col}" fill-opacity=".8"/>${L(`M${x + 3} ${y + 3}h${a - 6}v${b - 6}h${-(a - 6)}Z`, 'rgba(238,220,180,0.45)', 1.6, 'stroke-dasharray="5 5"')}</g>`; }); return s + (w > 140 ? '' : ''); },
};

/* ---------- 소지품 ---------- */
export const prop = {
  bow: (k) => L('M322 122C392 214 388 372 296 484', '#1a0f0a', 10) + L('M322 122C392 214 388 372 296 484', `url(#${k.u}r)`, 3) + L('M322 122L296 484', 'rgba(240,226,190,0.55)', 1.6),
  quiver: () => [0, 1, 2, 3].map((i) => L(`M${92 + i * 13} 330L${64 + i * 15} ${196 + i * 5}`, '#3a2a1c', 3.4) + P(`M${62 + i * 15} ${188 + i * 5}q-13 6 -9 30l12 12l2 -14q6 -20 -5 -28z`, ['#8d97bd', '#aab3cf', '#8d97bd', '#7a84a8'][i]) + P(`M${64 + i * 15} ${188 + i * 5}q13 2 13 24l-6 14l-4 -12z`, ['#6d769a', '#8d97bd', '#6d769a', '#5a648a'][i]) + L(`M${66 + i * 15} ${232 + i * 5}l9 -2`, '#a3201c', 3)).join(''),
  stick: (k) => lit('M76 520L292 108L304 114L94 524Z', '#6f8a4a', k, 2) + [0.2, 0.42, 0.64, 0.86].map((t) => L(`M${f(82 + 214 * t - 7)} ${f(522 - 412 * t - 4)}l14 7`, '#2c3a1c', 3)).join(''),
  guqin: (k) => `<g transform="translate(-12 6) rotate(22 300 260)">${lit('M272 66Q300 50 328 66L334 132L326 170L334 380L330 470L270 470L266 380L274 170L266 132Z', '#4a1f16', k, 2.6)}${[0, 1, 2, 3, 4, 5, 6].map((i) => L(`M${282 + i * 6} 80L${282 + i * 6} 462`, 'rgba(255,232,190,0.4)', 1)).join('')}${[110, 150, 190, 240, 300].map((y) => C(276, y, 2.6, '#e8d9a8')).join('')}</g>`,
  swordBack: (k) => `<g transform="rotate(${k.swordRot ?? 32} 300 200)">${lit('M292 84L308 84L307 170L293 170Z', '#20243a', k, 2)}${P('M278 168L322 168L316 182L284 182Z', '#c8a85c')}${P('M291 182L309 182L309 460L291 460Z', '#15182a')}${L('M309 184L309 460', 'rgba(255,214,140,0.8)', 1.8)}${brush(300, 86, 322, 110, 316, 156, 3, k.tassel ?? '#a3201c')}</g>`,
  fan: (k) => { let s = ''; for (let i = 0; i < 9; i++) { const a = -2.5 + i * 0.2; s += P(`M126 480L${f(126 + Math.cos(a) * 150)} ${f(480 + Math.sin(a) * 150)}L${f(126 + Math.cos(a + 0.19) * 150)} ${f(480 + Math.sin(a + 0.19) * 150)}Z`, i % 2 ? '#e4dcc6' : '#f7f1e0'); } return s + L('M6 390Q60 322 142 331', `url(#${k.u}r)`, 2) + brush(60, 400, 96, 366, 128, 392, 4, '#2b3350') + brush(76, 420, 100, 400, 116, 372, 3, '#2b3350') + C(126, 480, 8, '#3a2a1c'); },
  falcon: (k) => lit('M284 306C268 268 276 230 300 218C296 200 312 188 326 194C338 200 340 210 350 216L336 222C346 250 340 286 324 312L330 356L306 318Z', '#eef0f6', k, 2.2) + C(322, 205, 3, '#1a1420') + P('M338 209l13 6l-11 5z', '#c89a4a') + [240, 258, 276, 294].map((y) => L(`M${290 + (y % 7)} ${y}q14 10 32 2`, 'rgba(90,102,140,0.5)', 2)).join('') + L('M302 314l-4 14M312 316l2 14', '#c89a4a', 3.4),
  beads: (k) => Array.from({ length: 19 }, (_, i) => { const a = Math.PI * (i / 18); const x = 200 - Math.cos(a) * 66; const y = 290 + Math.sin(a) * 104; return C(x, y, 9, k.bead ?? '#4a1c14') + C(x + 2.6, y - 2.6, 2.6, 'rgba(255,220,160,0.75)'); }).join(''),
  staff: (k) => lit('M330 60L342 60L348 524L332 524Z', '#5a4026', k, 2) + C(336, 56, 13, 'none', 'stroke="#c8a85c" stroke-width="5"'),
  wrapped: (k) => `<g transform="rotate(-24 110 360)">${lit('M96 130Q112 122 128 130L132 524L92 524Z', '#8a8272', k, 2)}${[170, 220, 270, 320, 370, 420, 470].map((y) => L(`M93 ${y}L131 ${y + 22}`, 'rgba(40,34,30,0.55)', 3)).join('')}</g>`,
  firewood: (k) => [0, 1, 2, 3, 4, 5, 6].map((i) => lit(`M${54 + i * 40} ${206 + (i % 3) * 13}l24 -5l10 180l-26 4z`, ['#4a3220', '#5c3f28', '#3c281a'][i % 3], k, 1.6) + E(66 + i * 40, 204 + (i % 3) * 13, 12, 5, '#a87c4c')).join(''),
  ladle: (k) => lit('M318 214L328 212L340 440L328 442Z', '#6a4a2c', k, 1.8) + P('M300 180C300 216 346 216 346 180Z', '#3a2c26') + E(323, 180, 23, 6, '#c9a87a') + L('M312 158q-8 -14 2 -26M330 156q-8 -16 3 -30', 'rgba(255,255,255,0.35)', 3),
  needle: () => [0, 1, 2].map((i) => L(`M${290 + i * 14} 330L${306 + i * 16} 262`, '#eef2ff', 2.4) + C(306 + i * 16, 260, 2.4, '#fff')).join(''),
  flamePin: () => P('M200 336C184 318 200 308 197 292C214 302 220 318 208 336Z', '#ffb04a') + C(202, 342, 15, 'none', 'stroke="#d8a84e" stroke-width="3"'),
  scroll: (k) => lit('M64 420L160 398L166 446L70 470Z', '#e9dfc2', k, 1.8) + L('M82 430L148 416M84 444L150 430', 'rgba(50,40,40,0.55)', 2) + L('M168 380L196 296', '#5a3a20', 6) + P('M160 402L172 378L180 384Z', '#1a1420'),
};
