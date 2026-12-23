// 날씨: 화면 위를 지나는 알갱이. 좌표는 배경과 같은 높이 1000 단위.
import { TAU, H, rng, rgba, glow } from './paint.js';

const SPEC = {
  snow: { n: 120, vy: [38, 90], vx: [-16, 8], r: [0.8, 3.4], hex: '#eef2ff' },
  blizzard: { n: 260, vy: [150, 330], vx: [-520, -300], r: [0.8, 3.2], hex: '#eef2ff', veil: ['#b9c5e6', 0.13], streak: 0.035 },
  rain: { n: 170, vy: [900, 1250], vx: [-130, -90], r: [0.6, 1.2], hex: '#b9c8ea', streak: 0.022, veil: ['#27365a', 0.12] },
  mist: { n: 0, clouds: ['#c4cde4', 0.17] },
  sand: { n: 190, vy: [-14, 40], vx: [360, 780], r: [0.5, 1.8], hex: '#e8c48a', streak: 0.04, veil: ['#c78a4a', 0.15], clouds: ['#d9a25f', 0.15] },
  embers: { n: 80, vy: [-150, -45], vx: [-26, 34], r: [0.8, 2.4], hex: '#ff9a3c', glow: 1, veil: ['#ff6a1f', 0.05] },
  petals: { n: 42, vy: [30, 72], vx: [-60, -14], r: [3, 5.6], hex: '#f0bcc4', leaf: 1 },
  leaves: { n: 26, vy: [42, 96], vx: [-90, -20], r: [4, 8], hex: '#c98a3e', leaf: 1 },
  stars: { n: 70, twinkle: 1, r: [0.7, 2], hex: '#f4f6ff' },
};
export const WEATHERS = ['none', ...Object.keys(SPEC)];

const lerp = (r, [a, b]) => a + (b - a) * r;

export function createWeather(kind, W, reduced) {
  const sp = SPEC[kind];
  if (!sp) return { step() {}, draw() {} };
  const r = rng(77); const area = Math.min(2.6, W / 460);
  const n = Math.round(sp.n * area * (reduced ? 0.35 : 1)); const slow = reduced ? 0.45 : 1;
  const ps = Array.from({ length: n }, () => {
    const k = r() ** 1.6;
    return { x: r() * (W + 80) - 40, y: r() * H, k, r: lerp(k, sp.r), vx: sp.vx ? lerp(1 - k, sp.vx) : 0, vy: sp.vy ? lerp(k, sp.vy) : 0, ph: r() * TAU, a: 0.3 + r() * 0.6 };
  });
  const puffs = sp.clouds ? Array.from({ length: Math.ceil(5 * area) }, (_, i) => ({ x: r() * W, y: 380 + r() * 520, w: 200 + r() * 200, v: (6 + r() * 12) * (sp.n ? 9 : 1), i })) : [];
  let t = 0; let puff = null;

  function step(dt) {
    t += dt;
    for (const p of ps) {
      if (sp.twinkle) continue;
      p.x += (p.vx + Math.sin(t * 0.9 + p.ph) * (sp.streak ? 0 : 14)) * dt * slow; p.y += p.vy * dt * slow;
      if (p.y > H + 12) { p.y = -12; } else if (p.y < -12) p.y = H + 12;
      if (p.x < -50) p.x += W + 100; else if (p.x > W + 50) p.x -= W + 100;
    }
    for (const q of puffs) { q.x += q.v * dt * slow; if (q.x > W + q.w) q.x = -q.w; }
  }

  function drawPuffs(c) {
    if (!puffs.length) return;
    if (!puff) {
      puff = document.createElement('canvas'); puff.width = puff.height = 128;
      glow(puff.getContext('2d'), 64, 64, 64, sp.clouds[0], sp.clouds[1] * 2);
    }
    for (const q of puffs) c.drawImage(puff, q.x - q.w, q.y - q.w * 0.3, q.w * 2, q.w * 0.6);
  }

  function drawStreaks(c) {
    // 굵기별로 묶어 한 번에 긋는다
    for (let b = 0; b < 3; b++) {
      c.beginPath();
      for (const p of ps) {
        if (Math.min(2, Math.floor(p.k * 3)) !== b) continue;
        c.moveTo(p.x, p.y); c.lineTo(p.x - p.vx * sp.streak, p.y - p.vy * sp.streak);
      }
      c.strokeStyle = rgba(sp.hex, 0.25 + b * 0.16); c.lineWidth = lerp((b + 0.5) / 3, sp.r); c.lineCap = 'round'; c.stroke();
    }
  }

  function drawLeaf(c, p) {
    const a = t * (0.8 + p.k) + p.ph; const s = p.r;
    c.save(); c.translate(p.x, p.y); c.rotate(a); c.scale(1, 0.35 + Math.abs(Math.sin(a * 1.3)) * 0.65);
    c.beginPath(); c.moveTo(-s, 0); c.quadraticCurveTo(0, -s * 0.9, s, 0); c.quadraticCurveTo(0, s * 0.9, -s, 0);
    c.fillStyle = rgba(sp.hex, 0.45 + p.a * 0.45); c.fill(); c.restore();
  }

  function draw(c) {
    if (sp.veil) { c.fillStyle = rgba(sp.veil[0], sp.veil[1]); c.fillRect(-10, 0, W + 20, H); }
    drawPuffs(c);
    if (sp.streak) { drawStreaks(c); return; }
    for (const p of ps) {
      if (sp.leaf) { drawLeaf(c, p); continue; }
      const tw = sp.twinkle || sp.glow ? 0.35 + 0.65 * Math.abs(Math.sin(t * (0.6 + p.k) * (sp.glow ? 3 : 1) + p.ph)) : 1;
      const y = sp.twinkle ? p.y * 0.6 : p.y;
      if (p.k > 0.8 || sp.glow) { c.fillStyle = rgba(sp.hex, p.a * tw * 0.2); c.beginPath(); c.arc(p.x, y, p.r * 2.4, 0, TAU); c.fill(); }
      c.fillStyle = rgba(sp.hex, p.a * tw); c.beginPath(); c.arc(p.x, y, p.r, 0, TAU); c.fill();
    }
  }
  return { step, draw };
}
