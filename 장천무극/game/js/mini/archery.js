// 활쏘기 화면. 당기면 겨눔이 반대로 움직이고, 놓으면 날아간다.
import { clamp, lerp, smooth } from './common.js';
import { INK, createFlakes, createSparks, disc, glow, pips, ridge, shape, stroke, text, tint, track, wash } from './draw.js';
import { FIELD, createArchery, depthScale, depthY, flightMs, hoofBob, markOf, scoreArchery, stepArchery, windDrift } from './archery-logic.js';
import { arrowShape, folk, horse, reeds, riderTorso } from './figures.js';

const DRAG = 1.55;
const REST_AIM = { x: 200, y: 440 };
const KEY_SPEED = 0.26;
const LINES = { flag: '깃발이 떨어졌다!', bow: '활시위가 끊어졌다!', rein: '고삐가 끊어졌다!', torch: '횃불이 진흙에 떨어졌다!' };
const STAGE_LINES = ['', '이번에는 움직이는 과녁이다.', '말 위에서 쏜다. 말발굽이 뜨는 때를 기다려라.'];
const BOW_KEYS = ['Space', 'Enter', 'KeyJ'];

export function archeryGame(stage, cfg) {
  let s = createArchery(cfg);
  const isReeds = s.level === 1;
  const sparks = createSparks();
  const motes = createFlakes(stage.reducedMotion ? 14 : 46, 3, { color: isReeds ? INK.gold : INK.paper, size: [0.8, 2] });
  const keys = new Set();
  let start = null;
  let aim = null;
  let keyAim = null;
  let cancel = false;
  let frameDt = 16;
  let recoil = 0;
  let dim = { w: 390, h: 800, k: 1, ox: 0, oy: 0 };

  stage.goal(isReeds ? '사람 말고, 고삐·활시위·깃발·횃불을' : '아홉 발. 과녁 한가운데를');

  const X = (x) => dim.ox + x * dim.k;
  const Y = (y) => dim.oy + y * dim.k;

  const REACT = {
    loose: () => { stage.sfx('bow'); recoil = 1; },
    slack: () => stage.hint('더 길게 당겼다가 놓으십시오'),
    hit: (e) => {
      stage.sfx('arrowhit');
      stage.buzz(18);
      const color = e.kind === 'torch' ? '#ff9a4a' : INK.lamp;
      sparks.burst(X(e.x), Y(e.y), color, 12);
      sparks.ring(X(e.x), Y(e.y), color, 44 * dim.k);
      if (isReeds) stage.say(LINES[e.kind], 1000);
      else sparks.word(e.points === 10 ? '한가운데!' : `${e.points}점`, X(e.x), Y(e.y) - 50, e.points === 10 ? INK.lamp : INK.paper, 26);
    },
    graze: () => { stage.sfx('whoosh'); stage.say('사람은 겨누지 않는다. 살을 비껴 보냈다.', 1400); },
    miss: (e) => { stage.sfx('whoosh'); sparks.word('빗나감', X(e.x), Y(e.y) - 40, INK.mist, 22); },
    breach: () => { stage.sfx('hurt'); stage.buzz(50); stage.say('기병이 행렬 뒤를 덮쳤다!', 1300); },
    stage: (e) => { stage.sfx('drum'); if (STAGE_LINES[e.stage]) stage.say(STAGE_LINES[e.stage], 2000); },
  };

  function steerByKey(dt) {
    if (!keyAim) return;
    const dx = (keys.has('ArrowRight') || keys.has('KeyD')) - (keys.has('ArrowLeft') || keys.has('KeyA'));
    const dy = (keys.has('ArrowDown') || keys.has('KeyS')) - (keys.has('ArrowUp') || keys.has('KeyW'));
    keyAim = { x: clamp(keyAim.x + dx * dt * KEY_SPEED, 0, FIELD.w), y: clamp(keyAim.y + dy * dt * KEY_SPEED, 100, 560) };
    aim = keyAim;
  }

  function update(dt) {
    frameDt = dt;
    steerByKey(dt);
    const out = stepArchery(s, dt, { draw: aim, cancel });
    cancel = false;
    s = out.state;
    recoil = Math.max(0, recoil - dt / 260);
    out.events.forEach((e) => REACT[e.type]?.(e));
    if (!s.result) return;
    const won = s.result === 'win';
    stage.finish(s.result, scoreArchery(s), isReeds
      ? (won ? '기병들이 갈팡질팡한다. 이제 우는 화살 하나.' : '행렬의 꼬리가 끊어졌다.')
      : (won ? '아라나가 활을 머리 위로 흔들었다.' : '“다시! 해 지려면 멀었어!”'));
  }

  // ── 그리기 ─────────────────────────────
  function drawReedsBack(ctx, w, h, t) {
    wash(ctx, w, h, [[0, '#0a0f22'], [0.3, '#2b3355'], [0.42, '#6c6a72'], [0.47, '#a08d6a'], [1, '#17161d']]);
    glow(ctx, w * 0.78, Y(150), 150 * dim.k, INK.paper, 0.55);
    disc(ctx, w * 0.78, Y(150), 22 * dim.k, '#efe3c4');
    ridge(ctx, w, h, Y(212), 20, 2.2, 0, '#3a4060');
    shape(ctx, [[0, Y(236)], [w, Y(228)], [w, Y(262)], [0, Y(262)]], '#1c2036');
    const goal = s.hits / s.need;
    folk(ctx, lerp(w * 0.06, w * 0.62, goal), Y(233), 1.05 * dim.k, t, Math.max(1, Math.round((s.lives / s.tune.lives) * 8)), '#10142a');
    ctx.fillStyle = '#4b4238';
    ctx.fillRect(0, Y(258), w, h);
    const shade = ctx.createLinearGradient(0, Y(300), 0, h);
    shade.addColorStop(0, 'rgba(14,12,20,0)');
    shade.addColorStop(1, 'rgba(14,12,20,.9)');
    ctx.fillStyle = shade;
    ctx.fillRect(0, Y(300), w, h);
    reeds(ctx, w, Y(306), 62 * dim.k, 7, 1, t, s.wind, '#5d5345', '#857252');
  }

  function drawFieldBack(ctx, w, h, t) {
    const ride = s.round >= 6 ? s.t * 0.22 : 0;
    wash(ctx, w, h, [[0, '#26365f'], [0.22, '#6f7ea6'], [0.4, '#e3c896'], [0.42, '#7d8a55'], [1, '#26301f']]);
    ridge(ctx, w, h, Y(206), 30, 0.6, ride * 0.1, '#53608a');
    ctx.fillStyle = '#78824f';
    ctx.fillRect(0, Y(226), w, h);
    for (let i = 0; i < 8; i += 1) {
      const gap = Math.max(w, 420) / 7;
      const x = ((i * gap - ride * 0.35) % (gap * 8) + gap * 8) % (gap * 8) - 40;
      const y = Y(232 + (i % 3) * 5);
      if (i % 2) shape(ctx, [[x - 22, y], [x - 21, y - 14], [x, y - 25], [x + 21, y - 14], [x + 22, y]], '#e9dfc8');
      else {
        const wave = Math.sin(t * 3 + i) * 3;
        stroke(ctx, [[x, y], [x, y - 58]], 2, '#2b2a2f');
        shape(ctx, [[x, y - 58], [x + 26, y - 54 + wave], [x + 24, y - 41 + wave], [x, y - 40]], i % 4 ? INK.blood : '#33507c');
      }
    }
    const g = ctx.createLinearGradient(0, Y(236), 0, h);
    g.addColorStop(0, 'rgba(120,130,79,0)');
    g.addColorStop(1, 'rgba(20,28,20,.95)');
    ctx.fillStyle = g;
    ctx.fillRect(0, Y(236), w, h);
    for (let i = 0; i < 34; i += 1) {
      const z = (i % 6) / 6;
      const gx = (((Math.abs(Math.sin(i * 12.9)) * (w + 60)) - ride * (1.4 - z)) % (w + 60) + w + 60) % (w + 60) - 30;
      const gy = Y(depthY(z)) + 18;
      stroke(ctx, [[gx - 5, gy], [gx - 8, gy - 13], [gx, gy], [gx + 1, gy - 17], [gx + 4, gy], [gx + 9, gy - 11]], 1.4, tint('#1c2a1a', 0.6));
    }
  }

  function markShine(ctx, g, m, k) {
    const pulse = 0.65 + 0.35 * Math.sin(s.t / 180 + g.id);
    glow(ctx, X(m.x), Y(m.y), m.r * 2.3 * dim.k, g.kind === 'torch' ? '#ff8c3a' : INK.lamp, 0.55 * pulse);
    ctx.strokeStyle = tint(INK.lamp, 0.55 + 0.4 * pulse);
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(X(m.x), Y(m.y), m.r * k * dim.k + 5, 0, 7);
    ctx.stroke();
  }

  function drawMark(ctx, g, k, t) {
    const at = (x, y) => [X(g.x + x * k), Y(depthY(g.z) + y * k)];
    const isUp = g.mode === 'ride';
    const wave = Math.sin(t * 6 + g.id) * 5;
    if (g.kind === 'flag') {
      stroke(ctx, [at(-14, -70), at(-14, isUp ? -156 : -112)], 3 * k * dim.k, '#1a1410');
      if (isUp) shape(ctx, [at(-14, -156), at(-58, -150 + wave), at(-50, -138 + wave), at(-58, -124 + wave), at(-14, -122)], INK.blood);
    } else if (g.kind === 'bow') {
      ctx.strokeStyle = '#e4c188';
      ctx.lineWidth = 3.2 * k * dim.k;
      ctx.beginPath();
      ctx.arc(...at(12, -98), 27 * k * dim.k, -1.15, 1.15);
      ctx.stroke();
      if (isUp) stroke(ctx, [at(23, -122), at(8, -98), at(23, -74)], 1.6, INK.paper);
    } else if (g.kind === 'rein') {
      const slack = isUp ? 0 : 26;
      stroke(ctx, [at(14, -88), at(38, -78 + slack), at(isUp ? 64 : 44, isUp ? -98 : -40)], 3 * k * dim.k, '#e4c188');
    } else {
      stroke(ctx, [at(16, -84), at(24, -120)], 4 * k * dim.k, '#2a1a10');
      if (isUp) {
        glow(ctx, ...at(24, -132), 40 * k * dim.k, '#ff8c3a', 1);
        shape(ctx, [at(17, -122), at(20, -146 + wave), at(25, -138), at(30, -148 - wave), at(32, -122)], INK.lamp);
      }
    }
  }

  function drawRider(ctx, g, t) {
    const k = depthScale(g.z);
    const flip = g.mode === 'ride' ? 1 : -1;
    const gait = (s.t / (g.mode === 'ride' ? 720 : 420) + g.id * 0.3) % 1;
    const x = X(g.x);
    const y = Y(depthY(g.z));
    const color = ['#0a0c17', '#12131f', '#1f202c'][Math.round(g.z * 2)];
    horse(ctx, x, y, k * dim.k, flip, gait, { color, rim: tint(INK.gold, 0.5) });
    const wobble = g.mode === 'done' ? Math.sin(g.modeT / 130) * 0.16 : 0;
    riderTorso(ctx, x, y, k * dim.k, flip, { color, rim: tint(INK.gold, 0.4), lean: wobble });
    if (g.mode === 'ride' || g.modeT < 500) drawMark(ctx, g, k, t);
    if (g.mode === 'ride') markShine(ctx, g, markOf(g), 1);
  }

  function drawSur(ctx, g) {
    const m = markOf(g);
    const fall = g.mode === 'done' && !g.missed ? smooth(g.modeT / 420) : 0;
    const x = X(m.x);
    const y = Y(m.y);
    const r = m.r * dim.k;
    ctx.save();
    ctx.translate(x, Y(depthY(g.z)));
    stroke(ctx, [[-r * 0.7, 2], [0, -r], [r * 0.7, 2]], 4 * dim.k, '#2c2218');
    ctx.rotate(-fall * 0.5);
    ctx.globalAlpha = g.mode === 'done' ? 1 - smooth((g.modeT - 400) / 450) : 1;
    [[1, '#efe5cd'], [0.7, '#33507c'], [0.36, INK.blood], [0.12, INK.lamp]].forEach(([q, c]) => disc(ctx, 0, y - Y(depthY(g.z)), r * q, c));
    ctx.restore();
  }

  function drawArrows(ctx) {
    for (const a of s.arrows) {
      const k = clamp(a.age / 620);
      const target = { x: X(a.x + windDrift(a.wind, k)), y: Y(a.y) };
      const from = { x: dim.w / 2, y: dim.h * 0.9 };
      const q = smooth(a.age / flightMs(0.8));
      const x = lerp(from.x, target.x, Math.sqrt(q));
      const y = lerp(from.y, target.y, Math.sqrt(q)) - Math.sin(q * Math.PI) * 34 * dim.k;
      arrowShape(ctx, x, y, Math.atan2(target.y - from.y, target.x - from.x), lerp(120, 22, Math.sqrt(q)) * dim.k);
    }
  }

  function drawReticle(ctx) {
    if (!s.draw) return;
    const { x, y, power } = s.draw;
    const isReady = power >= 1;
    const r = lerp(46, 15, power) * dim.k;
    ctx.lineWidth = 2;
    ctx.strokeStyle = tint(isReady ? INK.lamp : INK.paper, 0.95);
    ctx.beginPath();
    ctx.arc(X(x), Y(y), r, 0, 7);
    ctx.stroke();
    disc(ctx, X(x), Y(y), 2.6, INK.paper);
    const drift = windDrift(s.wind, 0.5) * dim.k;
    if (Math.abs(drift) > 3) {
      const d = Math.sign(drift);
      stroke(ctx, [[X(x) + d * r, Y(y)], [X(x) + d * r + drift, Y(y)]], 2, tint(INK.jade, 0.95));
      disc(ctx, X(x) + d * r + drift, Y(y), 3.4, INK.jade);
    }
  }

  function drawBow(ctx, w, h) {
    const power = s.draw?.power ?? 0;
    const lean = s.draw ? (s.draw.x - 200) / 400 : 0;
    const base = h * 0.89;
    const R = Math.min(w * 0.42, 190);
    const pull = power * 58 - recoil * 14;
    ctx.save();
    ctx.translate(w / 2, base);
    ctx.rotate(lean * 0.6);
    const limb = (d) => {
      ctx.beginPath();
      ctx.moveTo(d * 12, -44);
      ctx.bezierCurveTo(d * R * 0.45, -66, d * R * 0.75, -44 + pull * 0.35, d * R * 0.86, -4 + pull * 0.35);
      ctx.quadraticCurveTo(d * R * 0.9, 12 + pull * 0.3, d * R, 2 + pull * 0.3);
      ctx.stroke();
    };
    ctx.lineCap = 'round';
    [[13, INK.night], [7, '#6e4520'], [2, INK.gold]].forEach(([lw, c]) => { ctx.lineWidth = lw; ctx.strokeStyle = c; limb(1); limb(-1); });
    stroke(ctx, [[-R, 2 + pull * 0.3], [0, 10 + pull], [R, 2 + pull * 0.3]], 1.8, tint(INK.paper, 0.9));
    stroke(ctx, [[-14, -44], [14, -44]], 16, '#23160e');
    stroke(ctx, [[-8, -40], [-26, -26], [-22, -12]], 3, INK.blood);
    if (s.draw || !s.arrows.length) arrowShape(ctx, 0, -92 + pull, -Math.PI / 2, 104);
    ctx.restore();
  }

  /** 말 위에서 쏠 때: 앞에 보이는 말의 목과 귀 */
  function drawMount(ctx, w, h) {
    if (isReeds || s.round < 6) return;
    const u = dim.k;
    const y = h * 0.8 + hoofBob(s.t) * 0.5 * u;
    const x = w / 2;
    shape(ctx, [[x - 64 * u, h + 30], [x - 40 * u, y + 70 * u], [x - 25 * u, y + 14 * u], [x - 27 * u, y - 24 * u], [x - 14 * u, y + 2 * u],
      [x + 14 * u, y + 2 * u], [x + 27 * u, y - 24 * u], [x + 25 * u, y + 14 * u], [x + 40 * u, y + 70 * u], [x + 64 * u, h + 30]], '#0c0d14');
    for (let i = 0; i < 7; i += 1) stroke(ctx, [[x + (i % 2 ? 2 : -2) * u, y + i * 14 * u], [x + (i % 2 ? 17 : -17) * u, y + (i * 14 + 15) * u]], 5 * u, '#1d1a20');
  }

  function drawWind(ctx, w, t) {
    const n = Math.round(Math.abs(s.wind) * 4);
    const y = 82;
    text(ctx, n ? '바람' : '바람 없음', 20, y, { px: 15, color: INK.moon, align: 'left' });
    const d = Math.sign(s.wind) || 1;
    for (let i = 0; i < n; i += 1) {
      const x = 68 + i * 15 + Math.sin(t * 4 + i) * 2;
      stroke(ctx, [[x - d * 4, y - 6], [x + d * 4, y], [x - d * 4, y + 6]], 2.4, INK.jade);
    }
  }

  function drawScore(ctx, w) {
    if (isReeds) {
      pips(ctx, 24, 58, s.lives, s.tune.lives, INK.paper);
      track(ctx, 20 + s.tune.lives * 17 + 12, 58, Math.min(130, w * 0.3), s.hits / s.need);
      return;
    }
    for (let i = 0; i < 9; i += 1) {
      const x = 24 + i * 19 + Math.floor(i / 3) * 7;
      const p = s.marks[i];
      ctx.lineWidth = 1.2;
      ctx.strokeStyle = tint(INK.paper, 0.75);
      ctx.beginPath();
      ctx.arc(x, 58, 6, 0, 7);
      ctx.stroke();
      if (p) disc(ctx, x, 58, 1.5 + p * 0.4, p === 10 ? INK.lamp : INK.paper);
      if (p === 0) stroke(ctx, [[x - 3, 55], [x + 3, 61]], 1.5, INK.blood);
    }
    text(ctx, `${s.points} / ${s.need}`, 24 + 9 * 19 + 26, 58, { px: 16, color: INK.paper, align: 'left' });
  }

  function drawBeat(ctx, w, h) {
    if (isReeds || s.round < 6) return;
    const k = 1 - Math.abs(hoofBob(s.t)) / 30;
    ctx.lineWidth = 2;
    ctx.strokeStyle = tint(k > 0.7 ? INK.lamp : INK.paper, 0.35 + 0.6 * k);
    ctx.beginPath();
    ctx.arc(w / 2, h * 0.74, 12 + (1 - k) * 22, 0, 7);
    ctx.stroke();
  }

  const setAim = (p) => {
    if (!start) return;
    aim = { x: clamp(REST_AIM.x - ((p.x - start.x) / dim.k) * DRAG, 0, FIELD.w), y: clamp(REST_AIM.y - ((p.y - start.y) / dim.k) * DRAG, 100, 560) };
  };

  return {
    begin: () => {
      stage.hint('아래로 당겨 겨누고, 놓으면 날아갑니다');
      stage.say(isReeds ? '칼 말고 활로. 사람 말고 끈을.' : '“말 위에서도 쏠 줄 알아야지!”', 2000);
    },
    resize(w, h) {
      const k = Math.min(w / 390, h / 640, 1.5);
      dim = { w, h, k, ox: (w - FIELD.w * k) / 2, oy: Math.max(36, h * 0.47 - 330 * k * 0.86) };
    },
    update,
    draw(ctx, w, h, t) {
      if (isReeds) drawReedsBack(ctx, w, h, t); else drawFieldBack(ctx, w, h, t);
      [...s.targets].sort((a, b) => b.z - a.z).forEach((g) => {
        if (g.type === 'sur') { drawSur(ctx, g); return; }
        drawRider(ctx, g, t);
        reeds(ctx, w, Y(depthY(g.z)) + 16, 34 * depthScale(g.z) * dim.k, 15, g.z * 10 + 3, t, s.wind, '#6d5f47', '#a08a5e');
      });
      motes.draw(ctx, w, h, frameDt, s.wind * 160, 14, 0.6);
      drawArrows(ctx);
      if (isReeds) reeds(ctx, w, h + 6, 128 * dim.k, 17, 9, t, s.wind, '#120f12', '#2a231c');
      drawBeat(ctx, w, h);
      drawMount(ctx, w, h);
      drawBow(ctx, w, h);
      drawReticle(ctx);
      sparks.draw(ctx, frameDt);
      drawScore(ctx, w);
      drawWind(ctx, w, t);
    },
    peek: () => ({ s, k: dim.k }),
    down(p) { start = p; setAim(p); stage.hint(''); },
    move: setAim,
    up(p) { start = null; aim = null; cancel = Boolean(p.cancelled); },
    key(code, isDown, { cancelled = false } = {}) {
      if (isDown) keys.add(code); else keys.delete(code);
      if (!BOW_KEYS.includes(code)) return;
      if (isDown) { keyAim = { x: 200, y: 330 }; aim = keyAim; stage.hint('화살표로 겨누고 놓으십시오'); } else { keyAim = null; aim = null; cancel = cancelled; }
    },
  };
}
