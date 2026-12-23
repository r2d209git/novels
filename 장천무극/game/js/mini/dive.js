// 숨의 원 화면. 1=한수 강바닥의 도룡도, 2=바위산 꼭대기의 비우기.
import { drawFighter } from '../art/fighters.js';
import { approach, clamp, createRng, lerp, smooth } from './common.js';
import { INK, brushRing, createFlakes, createSparks, disc, drawStars, glow, qiDots, ridge, shape, starField, stroke, text, tint, wash } from './draw.js';
import { MEMORIES, amplitude, createDive, depth, guideRadius, isNothing, scoreDive, stepDive } from './dive-logic.js';

const LEAD_MS = 160;
const VOICES = ['다 다오.', '너의 열을 다오. 천을 주마.', '바위가 아니라 산을 벨 수 있다.', '그 셋까지 다오.'];
const MEMORY_LINES = ['영감의 등불.', '일곱을 내고 셋을 남겨라.', '뒷발 뒤꿈치.', '독은 물이다.', '살은 빠르다.', '둥근 것은 끝이 없다.', '셋이 어디 있는지 나는 알았네.'];

export function diveGame(stage, cfg) {
  let s = createDive(cfg);
  const isRiver = s.level === 1;
  const bubbles = createFlakes(stage.reducedMotion ? 12 : 42, 21, { color: INK.moon, size: [0.8, 3] });
  const sky = starField(5, 260);
  const sparks = createSparks();
  const rng = createRng(3);
  const freed = [];
  let held = false;
  let frameDt = 16;
  let spin = 0;
  let view = 0;
  let voice = 0;
  let called = false;
  let dim = { w: 390, h: 800, cx: 195, cy: 380, r0: 30, r1: 130 };

  stage.goal(isRiver ? '숨을 돌려 세 길 아래까지' : '하나씩 떠올리고, 놓으십시오');
  const guideHint = '원이 커질 때 누르고, 작아질 때 떼십시오';

  const REACT = {
    breath: (e) => {
      const color = e.perfect ? INK.lamp : e.good ? INK.moon : INK.blood;
      sparks.ring(dim.cx, dim.cy, color, dim.r1 * 1.15, 620);
      stage.sfx(e.perfect ? 'perfect' : e.good ? 'qi' : 'splash');
      if (e.perfect) stage.buzz(10);
    },
    riverbed: () => { stage.sfx('splash'); stage.say('일곱 번째 돌 아래, 손에 무언가가 닿았다.', 2300); stage.hint(''); },
    grip: () => { stage.sfx('heavy'); voice = 0; stage.say(VOICES[0], 1800); stage.hint('셋이 남았을 때 손을 떼십시오'); },
    drain: (e) => {
      stage.sfx('heartbeat');
      stage.buzz(14);
      if (e.left === 8 || e.left === 6 || e.left === 4) { voice += 1; stage.say(VOICES[voice % VOICES.length], 1500); }
    },
    early: () => { stage.sfx('block'); stage.say('너무 일찍 놓았다. 칼은 꿈쩍도 하지 않는다.', 1700); },
    taken: () => { stage.sfx('hurt'); stage.buzz(80); stage.say('셋까지 내줄 뻔했다. 손을 뿌리쳤다.', 1700); },
    kept: () => { stage.sfx('seal'); stage.say('“셋은 못 준다.”', 2600); stage.hint(''); sparks.ring(dim.cx, dim.cy, INK.lamp, dim.r1 * 2, 1200); },
    letgo: (e) => {
      stage.sfx('bell');
      freed.push({ word: e.word, age: 0, x: rng.range(0.12, 0.88), y: rng.range(0.12, 0.36) });
      stage.say(`${e.word}. 놓았다.`, 1500);
      if (s.memory === 1) stage.hint('');
      if (s.memory === 4) stage.hint('이제 쥐고 있지 않아도 됩니다');
    },
    grasp: () => { stage.sfx('splash'); sparks.ring(dim.cx, dim.cy, INK.mist, dim.r1, 700); stage.say('쥐면 기운다.', 1100); stage.hint('손을 떼고, 아무것도 하지 않습니다'); },
    sky: () => { stage.sfx('wind'); stage.hint(''); stage.say('텅 비었다.', 2200); },
  };

  function update(dt) {
    frameDt = dt;
    const before = s.phase;
    const out = stepDive(s, dt, { held });
    s = out.state;
    out.events.forEach((e) => REACT[e.type]?.(e));
    if (before !== 'reach' && s.phase === 'reach') view = Math.max(view, 0.999);
    if (s.phase === 'reach' && s.pt > 2300) stage.hint('칼자루를 누르고 있으십시오');
    if (s.phase === 'sky' && !called && s.still > s.tune.still * 0.4) {
      called = true;
      stage.sfx('whoosh');
      stage.say('바람이 소매를 당겼다. 대답하지 않았다.', 2400);
    }
    if (s.good >= 2 && isRiver && s.phase === 'breath') stage.hint('');
    view = approach(view, isRiver ? depth(s) : 0, dt / 2600);
    freed.forEach((f) => { f.age += dt; });
    if (s.result) finish();
  }

  function finish() {
    const won = s.result === 'win';
    const lines = isRiver
      ? [won ? '달빛. 공기. 차갑고 달았다.' : s.air <= 0 ? '숨이 끊겼다. 물 위로 올라간다.' : '칼이 원을 빨아들였다.']
      : [won ? '빈 그릇 위로 별이 돋았다.' : '아직 무언가를 쥐고 있다.'];
    stage.finish(s.result, scoreDive(s), lines[0]);
  }

  // ── 강 ─────────────────────────────
  function drawRiver(ctx, w, h, t) {
    const rise = s.phase === 'rise' ? smooth(s.pt / 3000) : 0;
    const d = view * (1 - rise);
    const mix = (a, b) => a.map((v, i) => Math.round(lerp(v, b[i], d)));
    wash(ctx, w, h, [[0, `rgb(${mix([64, 92, 128], [10, 17, 38])})`], [0.5, `rgb(${mix([22, 40, 72], [6, 10, 24])})`], [1, `rgb(${mix([8, 16, 36], [3, 4, 10])})`]]);
    const light = 1 - d;
    glow(ctx, w * 0.62, -40, h * 0.62, INK.moon, 0.55 * light);
    const shaft = ctx.createLinearGradient(0, 0, 0, h * 0.8);
    shaft.addColorStop(0, tint(INK.moon, 0.09 * light));
    shaft.addColorStop(1, tint(INK.moon, 0));
    for (let i = 0; i < 5; i += 1) {
      const x = w * (0.3 + i * 0.13) + Math.sin(t * 0.4 + i) * 12;
      shape(ctx, [[x, -10], [x + 26, -10], [x + 90 - i * 40, h * 0.8], [x - 10 - i * 40, h * 0.8]], shaft);
    }
    const rockY = lerp(h * 0.62, -h * 0.5, d);
    shape(ctx, [[-20, rockY + h], [-20, rockY - 40], [w * 0.1, rockY - 80], [w * 0.22, rockY - 20], [w * 0.17, rockY + 90], [w * 0.27, rockY + 180], [w * 0.12, rockY + 330], [w * 0.16, rockY + h]], '#060a18');
    bubbles.draw(ctx, w, h, frameDt, 12, held ? -26 : -70, 0.45);
    drawBed(ctx, w, h, lerp(h * 1.6, h * 0.8, smooth(d)));
  }

  function drawBed(ctx, w, h, y) {
    if (y > h + 40) return;
    ridge(ctx, w, h + 60, y + 24, 12, 3.3, 40, '#0b1020');
    for (let i = 0; i < 11; i += 1) {
      const r = Math.abs(Math.sin(i * 47.1));
      const x = w * (i / 10);
      if (Math.abs(x - w / 2) < 54) continue;
      ctx.fillStyle = i % 2 ? '#141b32' : '#0f1529';
      ctx.beginPath();
      ctx.ellipse(x, y + 26 + r * 14, 24 + r * 18, 15 + r * 9, r - 0.5, 0, 7);
      ctx.fill();
    }
  }

  function drawSword(ctx, w, h, t) {
    if (!isRiver || s.phase === 'breath') return;
    const isDone = s.phase === 'rise';
    const a = clamp(s.phase === 'reach' ? s.pt / 1200 : 1) * (isDone ? 1 - smooth(s.pt / 2600) : 1);
    const top = dim.cy - 86;
    const breath = 1 + Math.sin(t * 1.3) * 0.12;
    ctx.save();
    ctx.globalAlpha = a;
    glow(ctx, dim.cx, dim.cy + 40, 200 * breath, '#5a6fb8', 0.4);
    if (s.phase === 'grip') glow(ctx, dim.cx, top, 60 + (10 - s.qi) * 22, INK.blood, 0.5 + (10 - s.qi) * 0.05);
    shape(ctx, [[dim.cx - 13, top + 54], [dim.cx + 15, top + 54], [dim.cx + 27, h * 0.75], [dim.cx + 6, h * 0.84], [dim.cx - 12, h * 0.8]], '#010204');
    stroke(ctx, [[dim.cx + 15, top + 56], [dim.cx + 27, h * 0.75], [dim.cx + 6, h * 0.84]], 1.6, tint(INK.moon, 0.7));
    stroke(ctx, [[dim.cx - 30, top + 52], [dim.cx + 32, top + 52]], 9, '#141826');
    stroke(ctx, [[dim.cx, top + 46], [dim.cx, top - 14]], 13, '#1d1712');
    for (let i = 0; i < 5; i += 1) stroke(ctx, [[dim.cx - 6, top + 38 - i * 12], [dim.cx + 6, top + 33 - i * 12]], 2, tint(INK.gold, 0.55));
    disc(ctx, dim.cx, top - 20, 9, '#2a2119');
    if (s.phase === 'reach' && s.pt > 2200) brushRing(ctx, dim.cx, top + 14, 58 + Math.sin(t * 4) * 4, 5, INK.lamp, { spin: t });
    ctx.restore();
    if (s.phase === 'grip') drawPullingCircle(ctx, top, t);
  }

  function drawPullingCircle(ctx, top, t) {
    const lost = (10 - s.qi) / 10;
    const r = lerp(dim.r1, 46, lost);
    brushRing(ctx, dim.cx, lerp(dim.cy, top, lost), r, 9, INK.lamp, { spin: t * (1 + lost * 4), wobble: lost * 12, alpha: 0.9 });
  }

  // ── 바위산 꼭대기 ──────────────────────
  function drawPeak(ctx, w, h, t) {
    const open = clamp((s.memory + (s.phase === 'sky' ? (s.still / s.tune.still) * 4 : 0)) / 11);
    const dusk = 1 - clamp(s.memory / 4);
    wash(ctx, w, h, [[0, '#04060e'], [0.45, INK.deep], [0.75, dusk > 0.5 ? '#46345c' : '#1d2650'], [0.9, dusk > 0.5 ? '#8a4a4c' : '#2b3766'], [1, '#141a34']]);
    drawStars(ctx, sky.slice(0, Math.round(lerp(24, 260, open))), w, h * 0.85, t, 0.55 + open * 0.6);
    ridge(ctx, w, h, h * 0.86, 26, 2.4, 0, '#141b38');
    ridge(ctx, w, h, h * 0.91, 18, 5.2, 60, '#0b1024');
    const y = h * 0.8;
    shape(ctx, [[w / 2 - 88, y], [w / 2 + 92, y - 3], [w / 2 + 74, y + 60], [w / 2 + 110, h], [w / 2 - 120, h], [w / 2 - 66, y + 70]], '#05070f');
    stroke(ctx, [[w / 2 - 88, y], [w / 2 + 92, y - 3]], 1.5, tint(INK.moon, 0.5));
    drawFighter(ctx, 'sobaek', s.phase === 'sky' ? 'sky' : 'idle', t, { x: w / 2, y: y + 1, scale: 0.42 * clamp(h / 800, 0.6, 1.1), facing: 1, alpha: 1 });
  }

  function drawFreed(ctx, w, h) {
    freed.forEach((f) => {
      const k = smooth(f.age / 2600);
      const x = lerp(dim.cx, f.x * w, k);
      const y = lerp(dim.cy, f.y * h, k);
      if (k < 1) text(ctx, f.word, x, y, { px: lerp(40, 14, k), kind: 'brush', color: INK.paper, alpha: 1 - k * 0.8 });
      glow(ctx, x, y, 8 + 22 * k, INK.lamp, k);
      disc(ctx, x, y, 2.4 * k, INK.paper);
    });
  }

  function drawMemory(ctx) {
    if (isRiver || s.phase !== 'breath') return;
    const isEmptying = isNothing(s);
    const a = isEmptying ? 1 - clamp(s.cycleT / 2600) * 0.6 : 0.4 + s.radius * 0.6;
    text(ctx, MEMORIES[s.memory], dim.cx, dim.cy - 8, { px: 42, kind: 'brush', color: INK.paper, alpha: a });
    text(ctx, MEMORY_LINES[s.memory], dim.cx, dim.cy - dim.r1 - 24, { px: 17, color: INK.moon, alpha: a });
  }

  // ── 함께 쓰는 원 ───────────────────────
  function drawRings(ctx, t) {
    if (s.phase !== 'breath') return;
    const fade = isRiver ? 1 : lerp(1, 0.2, clamp(s.memory / 6));
    const guide = lerp(dim.r0, dim.r1, guideRadius(s));
    const outer = lerp(dim.r0, dim.r1, amplitude(s));
    ctx.lineWidth = 1;
    [dim.r0, outer].forEach((r) => {
      ctx.strokeStyle = tint(INK.moon, 0.22 * fade);
      ctx.beginPath();
      ctx.arc(dim.cx, dim.cy, r, 0, 7);
      ctx.stroke();
    });
    const isGrowing = guideRadius({ ...s, cycleT: s.cycleT + LEAD_MS + 16 }) > guideRadius({ ...s, cycleT: s.cycleT + LEAD_MS });
    ctx.lineWidth = 3;
    ctx.strokeStyle = tint(isGrowing ? INK.lamp : INK.jade, 0.95 * fade);
    ctx.beginPath();
    ctx.arc(dim.cx, dim.cy, guide, 0, 7);
    ctx.stroke();
    if (isNothing(s)) return;
    const mine = lerp(dim.r0, dim.r1, Math.min(s.radius, amplitude(s)));
    spin += frameDt / 700;
    glow(ctx, dim.cx, dim.cy, mine * 1.7, held ? INK.lamp : INK.moon, 0.28);
    brushRing(ctx, dim.cx, dim.cy, mine, 11, held ? INK.gold : INK.moon, { spin, alpha: 0.85 });
    if (isRiver) drawFighter(ctx, 'sobaek', 'swim', t, { x: dim.cx, y: dim.cy + 38, scale: 0.42, facing: 1, alpha: 1 });
    const word = isGrowing ? '누르고 있기' : '떼고 있기';
    if (s.judged < 6) text(ctx, word, dim.cx, dim.cy + dim.r1 + 30, { px: 20, color: isGrowing ? INK.lamp : INK.jade });
  }

  function drawGauges(ctx, w, h) {
    if (!isRiver) {
      for (let i = 0; i < 7; i += 1) disc(ctx, 26 + i * 17, 58, 4, i < s.letGo ? INK.lamp : tint(INK.mist, 0.35));
      return;
    }
    if (s.phase === 'grip' || s.phase === 'slip') {
      const gap = Math.min(30, (w - 60) / 10);
      qiDots(ctx, w / 2, h * 0.9, s.qi, { r: gap * 0.3, gap });
      return;
    }
    if (s.phase === 'rise') return;
    text(ctx, '숨', 20, 60, { px: 16, color: INK.paper, align: 'left' });
    stroke(ctx, [[44, 60], [184, 60]], 1, tint(INK.mist, 0.5));
    if (s.air > 1) stroke(ctx, [[44, 60], [44 + 1.4 * s.air, 60]], 5, s.air < 35 ? '#ff7a62' : INK.moon);
    const [top, bottom] = [h * 0.28, h * 0.74];
    stroke(ctx, [[24, top], [24, bottom]], 1.2, tint(INK.moon, 0.5));
    ['물 위', '한 길', '두 길', '세 길'].forEach((name, i) => {
      const y = lerp(top, bottom, i / 3);
      stroke(ctx, [[19, y], [29, y]], 1.5, tint(INK.moon, 0.7));
      text(ctx, name, 35, y, { px: 14, color: INK.moon, align: 'left' });
    });
    disc(ctx, 24, lerp(top, bottom, depth(s)), 5.5, INK.lamp);
  }

  const isHoldKey = (code) => ['Space', 'Enter', 'KeyJ', 'ArrowDown'].includes(code);
  return {
    begin: () => {
      stage.hint(guideHint);
      stage.say(isRiver ? '들이쉰 숨을 내쉬지 않고, 몸 안에서 돌린다.' : '다 잊어 봐라.', 2400);
    },
    resize(w, h) {
      const r1 = Math.min(w * 0.3, h * 0.2, 170);
      dim = { w, h, cx: w / 2, cy: h * 0.47, r0: r1 * 0.3, r1 };
    },
    update,
    draw(ctx, w, h, t) {
      if (isRiver) drawRiver(ctx, w, h, t); else drawPeak(ctx, w, h, t);
      if (!isRiver) drawFreed(ctx, w, h);
      drawRings(ctx, t);
      drawMemory(ctx);
      drawSword(ctx, w, h, t);
      sparks.draw(ctx, frameDt);
      drawGauges(ctx, w, h);
    },
    peek: () => ({ s }),
    down: () => { held = true; },
    up: () => { held = false; },
    key: (code, isDown) => { if (isHoldKey(code)) held = isDown; },
  };
}
