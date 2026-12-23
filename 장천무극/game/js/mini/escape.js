// 도주 화면. 1=눈보라 숲, 2=사막 모래폭풍.
import { drawFighter } from '../art/fighters.js';
import { clamp, lerp, smooth } from './common.js';
import { INK, createFlakes, createSparks, disc, glow, lantern, pips, ridge, shape, stroke, tint, track, wash } from './draw.js';
import { createEscape, scoreEscape, stepEscape } from './escape-logic.js';
import { horse, riderTorso } from './figures.js';

const TRAVEL_MS = 1900;
const DAGGER_WARN = 1200;
const DAGGER_FLY = 480;
const GUST_WARN = 1300;
const SWIPE = 24;
const LOOKS = {
  1: { sky: [[0, '#04060d'], [0.3, INK.deep], [0.5, INK.dusk], [1, '#101731']], ground: ['#36416a', '#1a2242'], far: '#1a2140', near: '#0d1229', flake: INK.paper },
  2: { sky: [[0, '#1b1016'], [0.28, '#4a2a20'], [0.5, '#86532f'], [1, '#2a1712']], ground: ['#85573a', '#3b2119'], far: '#5c3626', near: '#341d18', flake: '#e8bd84' },
};

export function escapeGame(stage, cfg) {
  let s = createEscape(cfg);
  const isDesert = s.level === 2;
  const look = LOOKS[s.level];
  const flakes = createFlakes(stage.reducedMotion ? 40 : 150, 7, { color: look.flake, streak: stage.reducedMotion ? 0 : 0.03 });
  const sparks = createSparks();
  const gone = new Map();
  let move = 0;
  let anchor = null;
  let swiped = false;
  let shake = 0;
  let frameDt = 16;
  let stumble = 0;
  let dim = { w: 390, h: 800 };

  stage.goal(isDesert ? '폭풍보다 먼저, 바위 그늘까지' : '소소가 있는 객잔까지 달리십시오');
  const px = () => Math.min(dim.w * 0.34, 330);
  const top = () => dim.h * 0.47;
  const laneH = () => dim.h * 0.125;
  const laneY = (l) => top() + (l + 0.82) * laneH();
  const laneScale = (l) => (0.5 + l * 0.055) * clamp(dim.h / 800, 0.62, 1.1);
  const speed = () => (dim.w - px() + 60) / TRAVEL_MS;

  const REACT = {
    move: () => stage.sfx('whoosh'),
    lamp: (e) => {
      stage.sfx(e.healed ? 'lamp' : 'tap');
      gone.set(e.id, true);
      sparks.burst(px(), laneY(s.lane) - 40, isDesert ? INK.jade : INK.lamp, 9);
      if (e.healed) sparks.word('숨을 얻다', px(), laneY(s.lane) - 110, INK.lamp, 20);
    },
    gust: () => stage.sfx('wind'),
    hit: (e) => {
      stage.sfx('hurt');
      stage.buzz(60);
      shake = stage.reducedMotion ? 0 : 260;
      stumble = 420;
      gone.set(e.id, true);
      sparks.burst(px(), laneY(s.lane) - 50, INK.blood, 12);
      stage.say(s.breath <= 1 ? '숨이 턱까지 찼다. 한 번 더면 끝이다.' : e.kind === 'dagger' ? '비수가 스쳤다!' : '발이 걸렸다!', 1100);
    },
  };

  function update(dt) {
    frameDt = dt;
    const out = stepEscape(s, dt, { move });
    move = 0;
    s = out.state;
    out.events.forEach((e) => REACT[e.type]?.(e));
    shake = Math.max(0, shake - dt);
    stumble = Math.max(0, stumble - dt);
    if (s.t > 7000) stage.hint('');
    const left = 1 - s.t / s.length;
    if (left < 0.25 && left > 0.24) stage.say(isDesert ? '바위 그늘이 보인다.' : '객잔 불빛이다. 소소가 주방에 있다.', 1600);
    if (s.result) {
      stage.finish(s.result, scoreEscape(s), s.result === 'win'
        ? (isDesert ? '바위 그늘이다! 말을 눕혀라!' : '객잔 뒷문을 걷어찼다. “소소!”')
        : (isDesert ? '모래가 세상을 삼켰다.' : '검은 그림자가 앞을 막았다.'));
    }
  }

  function drawFar(ctx, w, h) {
    wash(ctx, w, h, look.sky);
    const go = s.t * 0.02;
    if (isDesert) { glow(ctx, w * 0.62, h * 0.25, 120, '#ffb36b', 0.6); disc(ctx, w * 0.62, h * 0.25, 24, tint('#ffd9a0', 0.75)); }
    const k = s.t / s.length;
    ridge(ctx, w, h, h * 0.36, 46, 1.3, go, look.far);
    if (!isDesert) {
      const lx = lerp(w * 0.9, w * 0.6, k);
      const size = lerp(0.7, 1.7, k);
      ridge(ctx, w, h, h * 0.42, 24, 4.1, go * 3, look.near);
      drawPines(ctx, w, h);
      drawInn(ctx, lx, h * 0.476, size * 1.15);
      return;
    }
    ridge(ctx, w, h, h * 0.42, 24, 4.1, go * 3, look.near);
  }

  /** 눈 속의 객잔. 다가갈수록 창의 불빛이 커진다. */
  function drawInn(ctx, x, y, k) {
    const at = (dx, dy) => [x + dx * k, y + dy * k];
    glow(ctx, x, y - 26 * k, 120 * k, INK.lamp, 0.55);
    shape(ctx, [at(-44, 0), at(-44, -34), at(44, -34), at(44, 0)], INK.night);
    shape(ctx, [at(-60, -30), at(-40, -52), at(40, -52), at(60, -30), at(48, -34), at(-48, -34)], INK.night);
    stroke(ctx, [at(-58, -31), at(-40, -53), at(40, -53), at(58, -31)], 2.4 * k, tint(INK.moon, 0.85));
    [-32, -10, 14].forEach((dx) => shape(ctx, [at(dx, -8), at(dx, -26), at(dx + 15, -26), at(dx + 15, -8)], INK.lamp));
    [-24.5, -2.5, 21.5].forEach((dx) => stroke(ctx, [at(dx, -8), at(dx, -26)], 1.4 * k, INK.night));
    lantern(ctx, ...at(50, -20), 0.6 * k, true, s.t / 1000);
  }

  function drawPines(ctx, w, h) {
    const gap = 74;
    const off = (s.t * 0.085) % gap;
    const first = Math.floor((s.t * 0.085) / gap);
    for (let i = -1; i < w / gap + 2; i += 1) {
      const r = Math.abs(Math.sin((i + first) * 91.7)) % 1;
      const x = i * gap - off + r * 30;
      const tall = h * (0.12 + 0.12 * r);
      const y = h * 0.475;
      shape(ctx, [[x - 3, y], [x - 2, y - tall], [x + 3, y]], INK.night);
      [0.25, 0.5, 0.75].forEach((q) => shape(ctx, [[x - tall * 0.24 * (1.1 - q), y - tall * (q - 0.12)], [x, y - tall * (q + 0.3)], [x + tall * 0.24 * (1.1 - q), y - tall * (q - 0.12)]], INK.night));
    }
  }

  function drawGround(ctx, w, h) {
    const g = ctx.createLinearGradient(0, top(), 0, h);
    g.addColorStop(0, look.ground[0]);
    g.addColorStop(1, look.ground[1]);
    ctx.fillStyle = g;
    ctx.fillRect(0, top(), w, h - top());
    const go = s.t * speed();
    for (let l = 0; l < 3; l += 1) {
      const y = laneY(l) + 6;
      for (let i = -1; i < w / 90 + 1; i += 1) {
        const x = i * 90 - (go % 90) + l * 34;
        stroke(ctx, [[x, y], [x + 38, y + 1]], 1.2, tint(INK.paper, 0.13));
      }
    }
    const isUrgent = Math.abs(s.y - s.lane) > 0.05;
    glow(ctx, px(), laneY(s.y) - 8, 90, isDesert ? '#ffb36b' : INK.moon, isUrgent ? 0.4 : 0.25);
  }

  function drawRock(ctx, it, x, y, k) {
    const dark = isDesert ? '#24120f' : '#080b18';
    const cap = isDesert ? tint('#e0a76c', 0.8) : tint(INK.moon, 0.85);
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(k, k);
    if (it.look === 0) {
      shape(ctx, [[-44, 4], [-38, -36], [-14, -62], [20, -56], [42, -26], [46, 4]], dark);
      shape(ctx, [[-38, -36], [-14, -62], [20, -56], [34, -38], [12, -46], [-12, -48]], cap);
    } else if (it.look === 1 && !isDesert) {
      stroke(ctx, [[-46, -10], [44, -30]], 24, dark);
      stroke(ctx, [[-44, -22], [40, -42]], 5, cap);
      stroke(ctx, [[0, -26], [-10, -62]], 6, dark);
      stroke(ctx, [[22, -30], [38, -68]], 5, dark);
    } else if (it.look === 1) {
      [-34, -14, 6, 26].forEach((bx, i) => stroke(ctx, [[bx, 2], [bx - 8, -28 - i * 5], [bx + 10, -50 - i * 3]], 5, '#ecd3ad'));
      stroke(ctx, [[-42, -4], [44, -8]], 6, '#ecd3ad');
    } else {
      shape(ctx, [[-34, 4], [-28, -46], [-6, -78], [10, -70], [26, -30], [38, 4]], dark);
      shape(ctx, [[-28, -46], [-6, -78], [10, -70], [14, -58], [-4, -60], [-20, -38]], cap);
    }
    ctx.restore();
  }

  function drawLamp(ctx, x, y, k) {
    if (!isDesert) { lantern(ctx, x, y - 48 * k, 1.5 * k, true, s.t / 1000); return; }
    glow(ctx, x, y - 34 * k, 46 * k, INK.jade, 0.8);
    shape(ctx, [[x - 9 * k, y - 50 * k], [x + 9 * k, y - 50 * k], [x + 19 * k, y - 26 * k], [x + 10 * k, y - 8 * k], [x - 10 * k, y - 8 * k], [x - 19 * k, y - 26 * k]], '#cfeee2');
    stroke(ctx, [[x - 6 * k, y - 54 * k], [x + 6 * k, y - 54 * k]], 5 * k, INK.blood);
  }

  function drawDagger(ctx, it, l) {
    const left = it.at - s.t;
    if (left > DAGGER_WARN || left < -500) return;
    const y = laneY(l) - 46 * laneScale(l) * 1.8;
    const fly = 1 - left / DAGGER_FLY;
    if (left > 0) {
      const blink = 0.45 + 0.35 * Math.sin(s.t / 60);
      const reach = px() * clamp(1 - (left - DAGGER_FLY) / (DAGGER_WARN - DAGGER_FLY));
      stroke(ctx, [[0, y], [reach, y]], 9, tint(INK.blood, 0.28 + blink * 0.3));
      stroke(ctx, [[0, y], [reach, y]], 1.5, '#ff8a73');
      shape(ctx, [[6, y - 13], [28, y], [6, y + 13]], tint('#ff6a55', 0.6 + blink * 0.4));
    }
    if (fly < 0) return;
    const x = px() * fly;
    stroke(ctx, [[x - 60, y], [x - 10, y]], 2, tint(INK.moon, 0.5));
    shape(ctx, [[x + 24, y], [x - 6, y - 6], [x - 14, y], [x - 6, y + 6]], INK.paper);
    disc(ctx, x - 18, y, 4, INK.blood);
  }

  function drawItems(ctx, w, l) {
    for (const it of s.order) {
      if (it.lane !== l || gone.has(it.id)) continue;
      const left = it.at - s.t;
      if (left > TRAVEL_MS + 200) break;
      if (left < -1600) continue;
      if (it.kind === 'dagger') { drawDagger(ctx, it, l); continue; }
      if (it.kind === 'gust') continue;
      const x = px() + left * speed();
      const k = laneScale(l) * 1.75;
      if (it.kind === 'lamp') drawLamp(ctx, x, laneY(l), k);
      else drawRock(ctx, it, x, laneY(l), k);
    }
  }

  function drawRunner(ctx, t) {
    const k = laneScale(s.y);
    const x = px() + (stumble > 0 ? -14 * Math.sin((stumble / 420) * Math.PI) : 0);
    const y = laneY(s.y);
    const alpha = s.hurt > 0 && Math.floor(s.t / 90) % 2 ? 0.55 : 1;
    ctx.save();
    ctx.globalAlpha = alpha;
    if (isDesert) {
      const gait = (s.t / 520) % 1;
      const bob = Math.abs(Math.sin(gait * Math.PI * 2)) * 5;
      horse(ctx, x, y, k * 1.35, 1, gait, { rim: tint(INK.lamp, 0.8) });
      riderTorso(ctx, x - 26 * k, y - bob * k - 2, k * 1.05, 1, { rim: tint(INK.lamp, 0.5), lean: 0.22 });
      riderTorso(ctx, x + 4 * k, y - bob * k - 4, k * 1.35, 1, { furHat: false, rim: tint(INK.lamp, 0.9), lean: 0.24 });
    } else {
      drawFighter(ctx, 'sobaek', stumble > 0 ? 'hurt' : 'run', t, { x, y, scale: k, facing: 1, alpha: 1 });
    }
    ctx.restore();
  }

  function drawChasers(ctx, w, h, t) {
    const near = smooth(1 - s.breath / s.maxBreath);
    if (isDesert) {
      const edge = lerp(-w * 0.02, px() * 0.72, near);
      const g = ctx.createLinearGradient(edge - 40, 0, edge + 130, 0);
      g.addColorStop(0, 'rgba(120,68,36,.96)');
      g.addColorStop(1, 'rgba(120,68,36,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, edge + 130, h);
      return;
    }
    const x = lerp(-70, px() * 0.34, near);
    [[0, 0.1, 0], [-46, 1.2, 0.3], [14, 2.2, 0.17]].forEach(([dx, l, off]) => drawFighter(ctx, 'assassin', 'run', t + off,
      { x: x + dx, y: laneY(l) - 4, scale: laneScale(l) * 0.96, facing: 1, alpha: 0.9 }));
  }

  function drawGust(ctx, w, h) {
    const gust = s.order.slice(s.next).find((i) => i.kind === 'gust');
    if (!gust || gust.at - s.t > GUST_WARN) return;
    const k = 1 - (gust.at - s.t) / GUST_WARN;
    for (let i = 0; i < 9; i += 1) {
      const x = ((i + 0.5) / 9) * w;
      const y = top() + ((k * 1.6 + i * 0.37) % 1) * laneH() * 3;
      const yy = gust.dir > 0 ? y : top() * 2 + laneH() * 3 - y;
      const d = gust.dir * 16;
      stroke(ctx, [[x - 14, yy - d], [x, yy], [x + 14, yy - d]], 4, tint(INK.paper, 0.3 + 0.55 * k));
    }
    stage.hint(gust.dir > 0 ? '바람이 아래로 민다' : '바람이 위로 민다');
  }

  function drawVeil(ctx, w, h) {
    if (isDesert) {
      const g = ctx.createLinearGradient(w * 0.55, 0, w, 0);
      g.addColorStop(0, 'rgba(134,83,47,0)');
      g.addColorStop(1, 'rgba(134,83,47,.72)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
    }
    const calm = stage.reducedMotion ? 0.3 : 1;
    flakes.draw(ctx, w, h, frameDt, (isDesert ? -620 : -330) * calm, (isDesert ? 30 : 170) * calm, isDesert ? 0.6 : 0.85);
  }

  function drawPads(ctx, w, h) {
    const a = clamp((7000 - s.t) / 1200);
    if (a <= 0) return;
    const y = Math.min(h * 0.905, h - 92);
    [[w * 0.16, -1], [w * 0.84, 1]].forEach(([x, d]) => {
      stroke(ctx, [[x - 13, y - d * 6], [x, y + d * 7], [x + 13, y - d * 6]], 3, tint(INK.paper, a * 0.85));
    });
  }

  return {
    begin: () => stage.hint('위아래로 밀기 · 왼쪽 누르면 위, 오른쪽은 아래'),
    resize: (w, h) => { dim = { w, h }; },
    update,
    draw(ctx, w, h, t) {
      if (shake > 0) ctx.translate(Math.sin(shake) * shake * 0.03, Math.cos(shake * 1.3) * shake * 0.02);
      drawFar(ctx, w, h);
      drawGround(ctx, w, h);
      drawChasers(ctx, w, h, t);
      const mine = Math.round(s.y);
      for (let l = 0; l < 3; l += 1) {
        drawItems(ctx, w, l);
        if (l === mine) drawRunner(ctx, t);
      }
      drawVeil(ctx, w, h);
      if (isDesert) drawGust(ctx, w, h);
      sparks.draw(ctx, frameDt);
      drawPads(ctx, w, h);
      pips(ctx, 24, 56, s.breath, s.maxBreath);
      track(ctx, 20, 78, Math.min(w - 110, 260), s.t / s.length);
    },
    peek: () => ({ s }),
    down: (p) => { anchor = p; swiped = false; },
    move(p) {
      if (!anchor || Math.abs(p.y - anchor.y) < SWIPE) return;
      move = Math.sign(p.y - anchor.y);
      anchor = p;
      swiped = true;
    },
    up(p) {
      if (anchor && !swiped && !p.cancelled) move = p.x < dim.w / 2 ? -1 : 1;
      anchor = null;
    },
    key(code, isDown) {
      if (!isDown) return;
      if (['ArrowUp', 'KeyW', 'ArrowLeft', 'KeyA'].includes(code)) move = -1;
      if (['ArrowDown', 'KeyS', 'ArrowRight', 'KeyD'].includes(code)) move = 1;
    },
  };
}
