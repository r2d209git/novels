// 옥패 화면. 위는 옥패, 아래는 물에 뒤집혀 비친 상.
import { clamp, dist, smooth } from './common.js';
import { INK, createSparks, disc, drawStars, glow, pips, starField, stroke, text, tint, track, wash } from './draw.js';
import { STAGES, createJade, isHinting, pathLength, scoreJade, stepJade } from './jade-logic.js';

const TOUCH_R = 30;
const PULSE_MS = 620;
const STONE = [[0, '#a9d8c5'], [0.5, INK.jade], [1, '#4d8573']];

export function jadeGame(stage, cfg) {
  let s = createJade(cfg);
  const isEasy = cfg.difficulty === 'easy';
  const sky = starField(11, 70);
  const sparks = createSparks();
  let touch = null;
  let finger = null;
  let downStar = null;
  let hasLinked = false;
  let cursor = 0;
  let clock = 0;
  let wave = 0;
  let frameDt = 16;
  let box = { x: 0, y: 0, w: 280, h: 300, water: 420 };

  stage.goal('물에 비친 별은 거꾸로입니다');
  const starAt = (star) => [box.x + star.x * box.w, box.y + star.y * box.h];
  const mirrorAt = (star) => { const [x, y] = starAt(star); return [x, box.water * 2 - y]; };

  const REACT = {
    link: () => { stage.sfx('tap'); stage.buzz(10); hasLinked = true; sparks.ring(...starAt(s.stars[s.linked - 1] ?? s.stars[0]), INK.lamp, 34); },
    ripple: (e) => {
      stage.sfx('splash');
      wave = 1;
      sparks.ring(...starAt(s.stars[e.id]), INK.blood, 40);
      stage.say('물결이 인다. 비친 별이 아니다.', 1200);
    },
    solved: (e) => { stage.sfx('perfect'); stage.say(STAGES[e.stage].solved, 2500); stage.hint(''); },
    stage: (e) => { stage.sfx('page'); clock = 0; cursor = 0; stage.say(STAGES[e.stage].title, 1500); tell(); },
  };
  const tell = () => stage.hint('물속에서 반짝이는 차례대로, 옥패 위의 별을 이으십시오');

  function update(dt) {
    frameDt = dt;
    clock += dt;
    wave = Math.max(0, wave - dt / 1500);
    const out = stepJade(s, dt, { touch });
    touch = null;
    s = out.state;
    out.events.forEach((e) => REACT[e.type]?.(e));
    if (!s.result) return;
    stage.finish(s.result, scoreJade(s), s.result === 'win'
      ? '세 번째 여울, 거북바위 아래. 국자 끝이 가리키는 쪽.'
      : '물결이 별을 다 지웠다. 가라앉기를 기다린다.');
  }

  function drawSlab(ctx) {
    const pad = 20;
    const [x, y, w, h] = [box.x - pad, box.y - pad, box.w + pad * 2, box.h + pad * 2];
    const r = 26;
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
    const g = ctx.createLinearGradient(x, y, x + w, y + h);
    STONE.forEach(([at, c]) => g.addColorStop(at, c));
    ctx.fillStyle = g;
    ctx.fill();
    ctx.clip();
    for (let i = 0; i < 7; i += 1) {
      ctx.strokeStyle = tint(i % 2 ? INK.paper : '#2b5a4c', 0.12);
      ctx.lineWidth = 8 + (i % 3) * 9;
      ctx.beginPath();
      ctx.moveTo(x, y + h * (i / 7));
      ctx.bezierCurveTo(x + w * 0.3, y + h * (i / 7 + 0.2), x + w * 0.6, y + h * (i / 7 - 0.15), x + w, y + h * (i / 7 + 0.1));
      ctx.stroke();
    }
    drawEngraving(ctx);
    ctx.restore();
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#d9f1e6';
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
    ctx.stroke();
    disc(ctx, x + w / 2, y + 2, 7, INK.night);
    stroke(ctx, [[x + w / 2, y + 2], [x + w / 2 - 8, y - 22], [x + w / 2 + 5, y - 46]], 3, INK.blood);
  }

  /** 새긴 획: 별 길이 풀리면 드러나는 물결·여울·거북 등딱지 */
  function drawEngraving(ctx) {
    const at = (u, v) => [box.x + u * box.w, box.y + v * box.h];
    const dark = tint('#1f4a3e', 0.32);
    if (s.stage === 1) {
      for (let i = 0; i < 4; i += 1) stroke(ctx, Array.from({ length: 13 }, (_, k) => at(0.22 + i * 0.18 + Math.sin(k * 0.9 + i) * 0.04, k / 12)), 2, dark);
      [0.3, 0.55, 0.84].forEach((v) => stroke(ctx, [at(0.02, v), at(0.98, v + 0.02)], 3, dark));
    }
    if (s.stage === 2) {
      const c = at(0.5, 0.44);
      const hex = Array.from({ length: 6 }, (_, i) => [c[0] + Math.cos(i * 1.047 + 0.52) * box.w * 0.36, c[1] + Math.sin(i * 1.047 + 0.52) * box.h * 0.33]);
      stroke(ctx, hex, 3, dark, true);
      hex.forEach((p) => stroke(ctx, [[c[0] + (p[0] - c[0]) * 0.45, c[1] + (p[1] - c[1]) * 0.45], p], 2, dark));
    }
  }

  function drawWater(ctx, w, h, t) {
    const g = ctx.createLinearGradient(0, box.water, 0, h);
    g.addColorStop(0, '#2c4263');
    g.addColorStop(1, '#070b18');
    ctx.fillStyle = g;
    ctx.fillRect(0, box.water, w, h - box.water);
    stroke(ctx, [[0, box.water], [w, box.water]], 1.5, tint(INK.moon, 0.7));
    for (let i = 0; i < 16; i += 1) {
      const y = box.water + 8 + i * i * 1.9 + 4 * i;
      const x = w * (0.5 + 0.42 * Math.sin(i * 2.4 + t * 0.12));
      const half = 26 + i * 5;
      stroke(ctx, [[x - half, y], [x + half, y + Math.sin(t + i) * 1.5]], 1, tint(INK.moon, 0.14));
    }
  }

  function drawReflection(ctx, h, t) {
    const n = pathLength(s);
    const isSolved = s.solvedT >= 0;
    const cycle = n + 2;
    const step = clock / PULSE_MS;
    const head = step % cycle;
    const ripple = (x, y) => [x + Math.sin(y * 0.09 + t * 2.2) * (1.6 + wave * 13), y];
    const spots = s.stars.slice(0, n).map((star) => ripple(...mirrorAt(star)));
    if (isEasy || isSolved) stroke(ctx, spots, 1.5, tint(INK.moon, isSolved ? 0.8 : 0.3));
    spots.forEach(([x, y], i) => {
      if (y > h + 10) return;
      const near = isSolved ? 1 : clamp(1 - Math.abs(head - i - 0.5) * 1.1);
      glow(ctx, x, y, 16 + near * 30, INK.moon, (0.35 + near * 0.65) * (1 - wave * 0.6));
      disc(ctx, x, y, 3 + near * 3.5, tint(INK.paper, (0.55 + near * 0.45) * (1 - wave * 0.6)));
    });
    if (!isSolved && head < n - 1) {
      const i = Math.floor(head);
      const k = smooth(head - i);
      const [ax, ay] = spots[i];
      const [bx, by] = spots[i + 1];
      stroke(ctx, [[ax, ay], [ax + (bx - ax) * k, ay + (by - ay) * k]], 2, tint(INK.lamp, 0.75 * (1 - wave)));
    }
  }

  function drawStarsOnSlab(ctx, t) {
    const done = s.stars.slice(0, s.linked).map(starAt);
    if (done.length > 1) {
      stroke(ctx, done, 7, tint('#173a30', 0.55));
      stroke(ctx, done, 3, INK.lamp);
    }
    if (done.length && finger && s.solvedT < 0) stroke(ctx, [done.at(-1), [finger.x, finger.y]], 2, tint(INK.lamp, 0.6));
    const shows = isHinting(s);
    s.stars.forEach((star) => {
      const [x, y] = starAt(star);
      const isOn = star.id < s.linked;
      if (isOn) glow(ctx, x, y, 34, INK.lamp, 0.95);
      if (star.id === s.linked && shows) glow(ctx, x, y, 40, INK.paper, 0.4 + 0.4 * Math.sin(t * 5));
      disc(ctx, x, y, 10, tint('#143a30', 0.55));
      disc(ctx, x, y, isOn ? 6.5 : 5, isOn ? INK.paper : '#e6f6ee');
      if (star.id === cursor && keyMode) { ctx.lineWidth = 2; ctx.strokeStyle = INK.paper; ctx.beginPath(); ctx.arc(x, y, 17, 0, 7); ctx.stroke(); }
    });
  }

  let keyMode = false;
  const nearest = (p, reach) => {
    const list = s.stars.map((star) => { const [x, y] = starAt(star); return { id: star.id, d: dist(x, y, p.x, p.y) }; }).sort((a, b) => a.d - b.d);
    return list[0].d <= reach ? list[0].id : null;
  };
  function moveCursor(dx, dy) {
    const from = starAt(s.stars[cursor]);
    const ranked = s.stars.filter((q) => q.id !== cursor).map((q) => {
      const [x, y] = starAt(q);
      const along = (x - from[0]) * dx + (y - from[1]) * dy;
      const side = Math.abs((x - from[0]) * dy) + Math.abs((y - from[1]) * dx);
      return { id: q.id, along, cost: along + side * 2 };
    }).filter((q) => q.along > 4).sort((a, b) => a.cost - b.cost);
    if (ranked.length) cursor = ranked[0].id;
  }
  const ARROWS = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0], KeyW: [0, -1], KeyS: [0, 1], KeyA: [-1, 0], KeyD: [1, 0] };

  return {
    begin: () => { tell(); stage.say(STAGES[0].title, 1500); },
    resize(w, h) {
      const water = h * 0.55;
      const head = w > 700 ? 66 : 144; // 좁은 화면은 점수 줄 아래로 내린다
      const bh = clamp(water - head, 110, 340);
      const bw = Math.min(w - 96, bh * 1.3, 360);
      box = { x: (w - bw) / 2, y: water - bh - 34, w: bw, h: bh, water };
    },
    update,
    draw(ctx, w, h, t) {
      wash(ctx, w, h, [[0, INK.night], [0.3, INK.deep], [0.55, '#33405f'], [1, INK.night]]);
      drawStars(ctx, sky, w, box.water, t, 0.8);
      drawWater(ctx, w, h, t);
      drawReflection(ctx, h, t);
      drawSlab(ctx);
      drawStarsOnSlab(ctx, t);
      sparks.draw(ctx, frameDt);
      const max = s.tune.ripples;
      pips(ctx, 24, 58, max - s.ripples, max, INK.jade);
      track(ctx, 20, 80, 90, 1 - s.t / s.tune.time, INK.moon);
      text(ctx, `${s.stage + 1} / 3`, 124, 80, { px: 15, color: INK.moon, align: 'left' });
    },
    peek: () => ({ s, starAt }),
    down(p) {
      keyMode = false;
      finger = p;
      hasLinked = false;
      downStar = nearest(p, TOUCH_R);
      if (downStar === s.linked) touch = downStar;
    },
    move(p) {
      finger = p;
      if (nearest(p, TOUCH_R * 0.8) === s.linked) touch = s.linked;
    },
    up(p) {
      // 끌며 스친 별은 허물이 아니다. 한 자리에서 누른 별만 센다.
      const id = nearest(p, TOUCH_R);
      if (!p.cancelled && !hasLinked && id !== null && id === downStar && id > s.linked) touch = id;
      finger = null;
    },
    key(code, isDown) {
      if (!isDown) return;
      keyMode = true;
      if (ARROWS[code]) moveCursor(...ARROWS[code]);
      else if (['Space', 'Enter', 'KeyJ'].includes(code)) touch = cursor;
    },
  };
}
