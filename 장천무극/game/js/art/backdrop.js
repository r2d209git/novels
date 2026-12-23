// 배경 엔진: 장면마다 층을 미리 그려 두고, 프레임마다 겹쳐 흔들고 빛과 날씨만 새로 그린다.
import { H, TAU, rng, rgba, glow } from './paint.js';
import { createWeather } from './weather.js';
import { SCENES } from './scenes.js';

const FADE = 0.8; const MARGIN = 22; const MAX_PIXELS = 1.5e6; const MAX_DT = 0.05;

const make = (w, h) => { const k = document.createElement('canvas'); k.width = Math.max(1, Math.ceil(w)); k.height = Math.max(1, Math.ceil(h)); return k; };

const owners = new WeakMap(); // 캔버스마다 도는 배경은 하나뿐
const sprites = new Map();
function glowSprite(hex) {
  if (!sprites.has(hex)) { const k = make(128, 128); glow(k.getContext('2d'), 64, 64, 64, hex, 1); sprites.set(hex, k); }
  return sprites.get(hex);
}

let grainTile = null;
function grain() {
  if (grainTile) return grainTile;
  grainTile = make(192, 192); const c = grainTile.getContext('2d'); const d = c.createImageData(192, 192); const r = rng(9);
  for (let i = 0; i < d.data.length; i += 4) { const v = r() > 0.5 ? 255 : 0; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = r() * 7; }
  c.putImageData(d, 0, 0); return grainTile;
}

/** 위아래의 빈 줄을 잘라 낸다: 매 프레임 투명한 곳까지 칠하지 않게 */
function trim(d, k) {
  const { width: w, height: h } = k; const a = new Uint32Array(k.getContext('2d').getImageData(0, 0, w, h).data.buffer);
  let i = 0; while (i < a.length && !a[i]) i++;
  let j = a.length - 1; while (j > i && !a[j]) j--;
  if (i >= a.length) return null;
  const y = Math.floor(i / w); const end = Math.floor(j / w) + 1;
  if (end - y > h * 0.94) return { d, k, y: 0 };
  const cut = make(w, end - y); cut.getContext('2d').drawImage(k, 0, -y); return { d, k: cut, y };
}

function bake(bg, weather, pw, ph, still) {
  const px = ph / H; const W = pw / px;
  const S = { W, H, cx: W / 2, M: MARGIN, weather, wide: W > 760 };
  const scene = (SCENES[bg] ?? SCENES.black)(S);
  const sheets = [];
  scene.layers.forEach(({ d = 0, paint }, i) => {
    const under = sheets.at(-1); const joined = under && (still || under.d === d); // 함께 움직이는 층은 한 장으로
    const k = joined ? under.k : make((W + MARGIN * 2) * px, ph); const c = k.getContext('2d');
    c.save(); c.setTransform(px, 0, 0, px, MARGIN * px, 0); paint(c, S); c.restore();
    if (i === 0) { c.fillStyle = c.createPattern(grain(), 'repeat'); c.fillRect(0, 0, k.width, k.height); }
    if (!joined) sheets.push({ d, k });
  });
  const layers = sheets.map(({ d, k }, i) => (i ? trim(d, k) : { d, k, y: 0 })).filter(Boolean);
  return { S, px, layers, lights: scene.lights ?? [], live: scene.live };
}

function drawLights(c, scene, t, still, sway) {
  c.save(); c.globalCompositeOperation = 'lighter';
  scene.lights.forEach((l, i) => {
    const fl = still ? 1 : 0.86 + 0.09 * Math.sin(t * 7.3 + i * 2.1) * Math.sin(t * 3.1 + i) + 0.06 * Math.sin(t * 1.3 + i * 5);
    const r = l.r * (0.94 + 0.06 * fl); c.globalAlpha = Math.max(0, Math.min(1, (l.a ?? 0.6) * fl));
    c.drawImage(glowSprite(l.hex ?? '#ffb347'), l.x + sway(l.d ?? 0) - r, l.y - r * (l.sy ?? 1), r * 2, r * 2 * (l.sy ?? 1));
  });
  c.restore();
}

export function createBackdrop(canvas, { bg = 'black', weather = 'none', reducedMotion = false } = {}) {
  owners.get(canvas)?.destroy();
  const ctx = canvas.getContext('2d');
  let cur = { bg, weather }; let scene = null; let wx = null; let old = null; let fade = 1;
  let t = 0; let last = 0; let raf = 0; let paused = false; let dead = false;

  function measure() {
    const cw = canvas.clientWidth || canvas.width || 390; const ch = canvas.clientHeight || canvas.height || 844;
    let d = Math.min(2, globalThis.devicePixelRatio || 1);
    d = Math.min(d, Math.sqrt(MAX_PIXELS / (cw * ch)));
    return [Math.max(2, Math.round(cw * d)), Math.max(2, Math.round(ch * d))];
  }
  function build() {
    scene = bake(cur.bg, cur.weather, canvas.width, canvas.height, reducedMotion);
    wx = createWeather(cur.weather, scene.S.W, reducedMotion);
  }
  function render() {
    const { px } = scene;
    const sway = (d) => (reducedMotion ? 0 : Math.sin(t * 0.16) * d * (MARGIN - 4));
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1;
    for (const l of scene.layers) ctx.drawImage(l.k, Math.round((sway(l.d) - MARGIN) * px * 2) / 2, l.y);
    ctx.setTransform(px, 0, 0, px, 0, 0);
    drawLights(ctx, scene, t, reducedMotion, sway);
    if (scene.live) { ctx.save(); scene.live(ctx, reducedMotion ? 0 : t, scene.S, sway); ctx.restore(); }
    wx.draw(ctx);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    if (old) { ctx.globalAlpha = 1 - fade * fade * (3 - 2 * fade); ctx.drawImage(old, 0, 0, canvas.width, canvas.height); ctx.globalAlpha = 1; }
  }
  function frame(now) {
    raf = 0; if (dead || paused) return;
    const dt = Math.min(MAX_DT, Math.max(0, (now - last) / 1000)); last = now;
    if (!document.hidden) {
      t += dt; wx.step(dt);
      if (old) { fade += dt / FADE; if (fade >= 1) old = null; }
      render();
    }
    raf = requestAnimationFrame(frame);
  }
  const start = () => { if (!raf && !dead && !paused) { last = performance.now(); raf = requestAnimationFrame(frame); } };
  function resize() {
    if (dead) return;
    const [w, h] = measure();
    if (scene && canvas.width === w && canvas.height === h) return;
    canvas.width = w; canvas.height = h; old = null; build(); render();
  }
  function set(next = {}) {
    if (dead) return;
    const to = { bg: next.bg ?? cur.bg, weather: next.weather ?? cur.weather };
    if (to.bg === cur.bg && to.weather === cur.weather) return;
    const shot = make(canvas.width, canvas.height); shot.getContext('2d').drawImage(canvas, 0, 0);
    cur = to; old = shot; fade = 0; build();
    if (paused) { old = null; render(); }
  }
  resize(); start();
  const api = {
    set, resize,
    pause() { paused = true; if (raf) cancelAnimationFrame(raf); raf = 0; },
    resume() { paused = false; start(); },
    destroy() { dead = true; if (raf) cancelAnimationFrame(raf); raf = 0; scene = null; old = null; wx = null; if (owners.get(canvas) === api) owners.delete(canvas); },
  };
  owners.set(canvas, api);
  return api;
}
export { TAU, rgba };
