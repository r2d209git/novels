// 먹 튀김, 물결, 떠오르는 글자, 흔들림. 프레임 안에서만 사는 것들이라 제자리에서 고친다.
const TAU = Math.PI * 2;
const MAX_BITS = 160;

export function createFx({ reducedMotion, fonts }) {
  let bits = [], rings = [], words = [];
  let shake = 0, stop = 0, slow = 0, flash = null;
  const few = reducedMotion ? 0.35 : 1;

  return {
    splash(x, y, dir, n, color, speed = 260) {
      for (let i = 0; i < n * few && bits.length < MAX_BITS; i++) {
        const a = (Math.random() - 0.5) * 1.5, v = speed * (0.35 + Math.random());
        bits.push({ x, y, vx: Math.cos(a) * v * dir, vy: Math.sin(a) * v - 60, r: 1 + Math.random() * 3.4, life: 0.35 + Math.random() * 0.35, age: 0, color, g: 520 });
      }
    },
    beads(x, y, floor) {
      for (let i = 0; i < 108 * (reducedMotion ? 0.5 : 1); i++) {
        const a = (i / 108) * TAU, v = 50 + Math.random() * 90;
        bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.4 - 120, r: 2.1, life: 2.4, age: 0, color: '#d8c48f', g: 260, floor: floor + Math.random() * 14 });
      }
    },
    ring(x, y, r0, r1, color, life = 0.45, width = 3) { rings.push({ x, y, r0, r1, color, life, width, age: 0 }); },
    word(text, x, y, color, size = 30) { words = [...words.slice(-3), { text, x, y, color, size, age: 0, life: 0.95 }]; },
    shake(n) { if (!reducedMotion) shake = Math.max(shake, n); },
    stop(sec) { stop = Math.max(stop, reducedMotion ? sec * 0.5 : sec); },
    slow(sec) { slow = Math.max(slow, sec); },
    flash(color, a = 0.3) { if (!reducedMotion) flash = { color, a, age: 0 }; },
    // 엔진에 흘려 줄 시간의 비율
    pace(dt) {
      if (stop > 0) { stop -= dt; return 0; }
      if (slow > 0) { slow -= dt; return 0.35; }
      return 1;
    },
    offset() { return shake > 0.3 ? [(Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake] : [0, 0]; },
    step(dt) {
      shake *= Math.exp(-dt * 11);
      for (const b of bits) {
        b.age += dt; b.vy += b.g * dt; b.x += b.vx * dt; b.y += b.vy * dt;
        if (b.floor && b.y > b.floor) { b.y = b.floor; b.vy *= -0.35; b.vx *= 0.7; }
      }
      rings.forEach((r) => { r.age += dt; }); words.forEach((w) => { w.age += dt; });
      bits = bits.filter((b) => b.age < b.life); rings = rings.filter((r) => r.age < r.life); words = words.filter((w) => w.age < w.life);
      if (flash) { flash.age += dt; if (flash.age > 0.22) flash = null; }
    },
    draw(c, w, h) {
      for (const r of rings) {
        const k = r.age / r.life, e = 1 - (1 - k) ** 3;
        c.globalAlpha = 1 - k; c.strokeStyle = r.color; c.lineWidth = r.width * (1 - k * 0.7);
        c.beginPath(); c.arc(r.x, r.y, r.r0 + (r.r1 - r.r0) * e, 0, TAU); c.stroke();
      }
      for (const b of bits) {
        c.globalAlpha = Math.min(1, (1 - b.age / b.life) * 1.6); c.fillStyle = b.color;
        c.beginPath(); c.arc(b.x, b.y, b.r, 0, TAU); c.fill();
      }
      c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
      for (const m of words) {
        const k = m.age / m.life, pop = Math.min(1, m.age / 0.09);
        c.globalAlpha = k > 0.6 ? (1 - k) / 0.4 : 1;
        c.font = `${Math.round(m.size * (1.35 - 0.35 * pop))}px ${fonts.brush}`;
        c.strokeStyle = 'rgba(5,7,15,.8)'; c.lineWidth = 5; c.fillStyle = m.color;
        c.strokeText(m.text, m.x, m.y - k * 26); c.fillText(m.text, m.x, m.y - k * 26);
      }
      if (flash) { c.globalAlpha = flash.a * (1 - flash.age / 0.22); c.fillStyle = flash.color; c.fillRect(-30, -30, w + 60, h + 60); }
      c.globalAlpha = 1;
    },
  };
}
