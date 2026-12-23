// 부흐 화면. 눈을 감고 살로 읽는다.
import { drawFighter } from '../art/fighters.js';
import { approach, clamp, lerp, smooth } from './common.js';
import { INK, brushRing, createSparks, disc, glow, ridge, shape, stroke, text, tint, track, wash } from './draw.js';
import { createBuh, fallProgress, isApexNow, isCatchable, liftProgress, scoreBuh, stepBuh } from './buh-logic.js';

const PULL_PX = 34;
const PULL_MS = 280;
const LEAN_PX = 78;
const HINTS = {
  grip: '손을 대고, 좌우로 몸을 기울이십시오',
  shift: '쏠리는 쪽으로 함께 기울이십시오',
  gap: '지금! 아래로 당기십시오',
  rock: '가운데서 가만히 기다리십시오',
  lift: '손을 떼고 받으십시오',
  apex: '정점이다! 아래로 당기십시오',
  fall: '머리를 받치십시오',
};

export function buhGame(stage, cfg) {
  let s = createBuh(cfg);
  const sparks = createSparks();
  const keys = new Set();
  let grip = null;
  let lean = 0;
  let trail = [];
  let pull = false;
  let press = false;
  let frameDt = 16;
  let closed = 0;
  let jolt = 0;
  let dim = { w: 390, h: 800 };

  stage.goal('살로 읽고, 셋을 남겨 넘기십시오');
  const REACT = {
    gap: () => { stage.sfx('perfect'); stage.buzz(25); },
    stagger: (e) => {
      stage.sfx('heavy');
      jolt = 1;
      sparks.word('휘청', dim.w / 2, dim.h * 0.3, INK.lamp, 34);
      if (e.n === 2) stage.say('눈은 늦다. 살은 빠르다.', 1700);
      if (e.n === 4) stage.say('쏠림을 따라가되, 셋으로 디딘다.', 1700);
    },
    shoved: () => { stage.sfx('hurt'); stage.buzz(50); jolt = -1; stage.say('버티면 밀린다. 따라가라.', 1300); },
    late: () => stage.say('틈이 닫혔다.', 900),
    forced: () => { stage.sfx('block'); stage.say('틈이 아니다. 힘으로는 안 된다.', 1000); },
    pour: () => { stage.sfx('drum'); stage.say('“형님. 큰아버지가 보고 계십니다.”', 1900); },
    apex: () => { stage.sfx('perfect'); stage.buzz(30); },
    slammed: () => { stage.sfx('heavy'); jolt = -1; stage.say('정점을 놓쳤다. 다시 기다린다.', 1300); },
    throw: () => { stage.sfx('whoosh'); stage.say('천천히, 해가 지는 것과 같은 속도로.', 1700); },
    cradle: () => { stage.sfx('lamp'); sparks.ring(dim.w / 2, dim.h * 0.62, INK.lamp, 70); },
  };

  const keyLean = () => (keys.has('ArrowRight') || keys.has('KeyD')) - (keys.has('ArrowLeft') || keys.has('KeyA'));

  function update(dt) {
    frameDt = dt;
    const goal = grip ? grip.lean : keyLean();
    lean = approach(lean, goal, dt / (grip ? 60 : 260));
    const before = s.phase;
    const out = stepBuh(s, dt, { lean, held: Boolean(grip) || keyLean() !== 0, pull, press });
    pull = press = false;
    s = out.state;
    out.events.forEach((e) => REACT[e.type]?.(e));
    if (before !== 'rock' && s.phase === 'rock') stage.say('읽을 것이 없다. 바위였다.', 2000);
    if (s.phase !== 'rest') stage.hint(HINTS[isApexNow(s) ? 'apex' : s.phase] ?? '');
    closed = approach(closed, ['shift', 'rock', 'gap'].includes(s.phase) ? 1 : 0, dt / 400);
    jolt = approach(jolt, 0, dt / 380);
    if (!s.result) return;
    const won = s.result === 'win';
    if (won) stage.sfx('heavy');
    stage.finish(s.result, scoreBuh(s), won
      ? (s.isCradled ? '등이 땅에 닿았다. 머리는 소백의 손바닥 위에 있었다.' : '등이 땅에 닿았다. 들판이 소리를 잃었다.')
      : '하늘이 보였다. 아직 넘어질 수 있다. 다시.');
  }

  function drawField(ctx, w, h, t) {
    wash(ctx, w, h, [[0, '#1b1e42'], [0.2, '#4b3358'], [0.36, '#a4513d'], [0.46, '#e39a56'], [0.47, '#4a3324'], [1, '#120d12']]);
    glow(ctx, w * 0.5, h * 0.44, Math.min(w, h) * 0.6, '#ffb060', 0.8);
    disc(ctx, w * 0.5, h * 0.44, 38, '#ffdc9a');
    ridge(ctx, w, h, h * 0.45, 12, 1.1, 0, '#3a2432');
    for (let i = 0; i < Math.ceil(w / 11); i += 1) {
      const r = Math.abs(Math.sin(i * 57.3));
      disc(ctx, i * 11 + r * 5, h * 0.475 - r * 5, 5 + r * 2, '#1d1320');
    }
    for (let i = 0; i < 5; i += 1) {
      const x = w * (0.08 + i * 0.21);
      const wave = Math.sin(t * 2.6 + i * 2) * 4;
      stroke(ctx, [[x, h * 0.47], [x, h * 0.36]], 2, '#1d1320');
      shape(ctx, [[x, h * 0.36], [x + 30, h * 0.365 + wave], [x + 28, h * 0.392 + wave], [x, h * 0.395]], i % 2 ? INK.blood : '#2f3c66');
    }
    const g = ctx.createLinearGradient(0, h * 0.47, 0, h);
    g.addColorStop(0, '#5b3a28');
    g.addColorStop(1, '#130d14');
    ctx.fillStyle = g;
    ctx.fillRect(0, h * 0.477, w, h);
  }

  function drawPair(ctx, w, h, t) {
    const y = h * 0.665;
    const k = Math.min(w / 390, h / 760, 1.25) * 1.28;
    const sway = s.weight * 20 + jolt * 16;
    const lift = s.phase === 'lift' ? smooth(liftProgress(s)) : 0;
    const f = fallProgress(s);
    glow(ctx, w / 2, y + 4, 180 * k, '#ff9a4a', 0.2);
    if (s.phase === 'fall' || s.result === 'win') { drawThrow(ctx, w, y, k, s.result === 'win' ? 1 : f, t); return; }
    const tremble = s.phase === 'rock' && s.still > s.tune.rock * 0.4 ? Math.sin(t * 55) * 1.6 : 0;
    ctx.save();
    ctx.translate(w / 2 + sway * 0.6, y);
    ctx.rotate(s.weight * 0.06 + jolt * 0.05);
    drawFighter(ctx, 'temur', 'wrestle', t, { x: 44 * k + tremble, y: 0, scale: k * 1.08, facing: -1, alpha: 1 });
    ctx.translate(-40 * k + lift * 44 * k, -lift * 96 * k);
    ctx.rotate(lift * 0.7);
    drawFighter(ctx, 'sobaek', 'wrestle', t, { x: 0, y: 0, scale: k, facing: 1, alpha: 1 });
    ctx.restore();
  }

  function drawThrow(ctx, w, y, k, f, t) {
    const q = smooth(f);
    ctx.save();
    ctx.translate(w / 2 + lerp(34, 62, q) * k, y);
    ctx.rotate(lerp(0, 1.5, q));
    drawFighter(ctx, 'temur', 'wrestle', t, { x: 0, y: 0, scale: k * 1.08, facing: -1, alpha: 1 });
    ctx.restore();
    drawFighter(ctx, 'sobaek', q > 0.55 ? 'receive' : 'turn', t, { x: w / 2 - lerp(34, 70, q) * k, y, scale: k, facing: 1, alpha: 1 });
    if (isCatchable(s)) {
      const c = catchSpot();
      const r = 52 + 8 * Math.sin(t * 9);
      brushRing(ctx, c.x, c.y, r, 7, INK.lamp, { spin: t * 2 });
      text(ctx, '받치기', c.x, c.y, { px: 22, kind: 'brush', color: INK.paper });
    }
  }
  const catchSpot = () => ({ x: dim.w / 2, y: dim.h * 0.78 });

  function drawDark(ctx, w, h) {
    if (closed <= 0) return;
    const g = ctx.createRadialGradient(w / 2, h * 0.52, 60, w / 2, h * 0.52, Math.max(w, h) * 0.62);
    g.addColorStop(0, tint(INK.night, 0.1 * closed));
    g.addColorStop(1, tint(INK.night, 0.9 * closed));
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  }

  /** 맞닿은 살: 뜨거운 쏠림(상대)과 붓원(나)을 한 줄 위에서 겹친다. */
  function drawTouch(ctx, w, h, t) {
    if (!['shift', 'gap', 'rock', 'rest', 'grip'].includes(s.phase)) return;
    const y = h * 0.8;
    const span = Math.min(w * 0.33, 170);
    const gaugeY = Math.min(y + 54, h - 54);
    const isGap = s.phase === 'gap';
    const isRock = s.phase === 'rock';
    ctx.lineWidth = 1.2;
    ctx.strokeStyle = tint(INK.paper, 0.35);
    ctx.beginPath();
    ctx.moveTo(w / 2 - span - 20, y + 10);
    ctx.quadraticCurveTo(w / 2, y - 12, w / 2 + span + 20, y + 10);
    ctx.stroke();
    const wx = w / 2 + s.weight * span;
    const heat = 0.45 + 0.55 * Math.abs(s.weight);
    glow(ctx, wx, y, 84 * heat, isRock ? INK.mist : '#ff8640', 0.95);
    disc(ctx, wx, y, 16 * heat + 5, tint(isRock ? INK.mist : '#ffb070', 0.9));
    const mx = w / 2 + lean * span;
    const isWith = Math.abs(s.weight - lean) < s.tune.tol * 0.7;
    brushRing(ctx, mx, y, 32, 6, isWith ? INK.lamp : INK.moon, { spin: t * 1.6 });
    if (s.phase === 'shift') track(ctx, w / 2 - 60, gaugeY, 120, s.flow, INK.lamp);
    if (isRock) track(ctx, w / 2 - 60, gaugeY, 120, s.still / s.tune.rock, INK.moon);
    if (isGap) drawPullSign(ctx, w / 2 + s.dir * span * 0.2, y - 66, t);
  }

  function drawPullSign(ctx, x, y, t) {
    const d = ((t * 2.2) % 1) * 16;
    glow(ctx, x, y, 90, INK.lamp, 0.85);
    text(ctx, '틈', x, y - 14, { px: 46, kind: 'brush', color: INK.paper });
    stroke(ctx, [[x - 16, y + 18 + d], [x, y + 32 + d], [x + 16, y + 18 + d]], 5, INK.lamp);
  }

  function drawLift(ctx, w, h, t) {
    if (s.phase !== 'lift') return;
    if (isApexNow(s)) { drawPullSign(ctx, w / 2, h * 0.8, t); return; }
    const k = liftProgress(s);
    brushRing(ctx, w / 2, h * 0.8, lerp(96, 34, k), 6, INK.moon, { spin: -t });
    text(ctx, '셋만 남기고', w / 2, h * 0.8, { px: 20, color: INK.paper });
  }

  function detectPull(p) {
    trail = [...trail.filter((q) => p.time - q.time < PULL_MS), p];
    const topY = Math.min(...trail.map((q) => q.y));
    if (p.y - topY > PULL_PX) { pull = true; trail = []; }
  }

  return {
    begin: () => stage.say('어깨와 어깨가 부딪쳤다. 소백은 눈을 감았다.', 1800),
    resize: (w, h) => { dim = { w, h }; },
    update,
    draw(ctx, w, h, t) {
      if (jolt && !stage.reducedMotion) ctx.translate(0, Math.sin(t * 70) * Math.abs(jolt) * 4);
      drawField(ctx, w, h, t);
      drawDark(ctx, w, h);
      drawPair(ctx, w, h, t);
      drawTouch(ctx, w, h, t);
      drawLift(ctx, w, h, t);
      sparks.draw(ctx, frameDt);
      text(ctx, '중심', 20, 60, { px: 15, color: INK.paper, align: 'left' });
      track(ctx, 58, 60, 96, s.balance / 100, s.balance < 35 ? '#ff7a62' : INK.paper);
      text(ctx, '상대', 178, 60, { px: 15, color: INK.paper, align: 'left' });
      track(ctx, 216, 60, 76, 1 - s.staggers / s.tune.need, '#ff9a5c');
    },
    peek: () => ({ s, catchSpot: catchSpot() }),
    down(p) {
      grip = { x: p.x, lean: 0 };
      trail = [p];
      press = true;
    },
    move(p) {
      if (!grip) return;
      grip = { ...grip, lean: clamp((p.x - grip.x) / LEAN_PX, -1, 1) };
      detectPull(p);
    },
    up: () => { grip = null; trail = []; },
    key(code, isDown) {
      if (isDown) keys.add(code); else keys.delete(code);
      if (!isDown) return;
      if (['Space', 'ArrowDown', 'KeyS', 'KeyJ', 'Enter'].includes(code)) { pull = true; press = true; }
    },
  };
}
