// 피난 화면. 양주 골목을 지붕 위에서 내려다본다.
import { clamp, createRng, dist, lerp } from './common.js';
import { INK, createSparks, disc, glow, lantern, pips, shape, stroke, text, tint, track, wash } from './draw.js';
import { ALLEYS, alleyOf, createEvac, groupPos, isExposed, isLit, patrolPos, scoreEvac, stepEvac } from './evac-logic.js';

const TAP_R = 34;
const ALLEY_W = 10;
const PEOPLE = [[0, 0], [2.6, 1.4], [-2.4, 1.8], [1.2, -2.6], [-1.6, -2.2], [3.6, -1.4], [-3.8, -0.4], [0.4, 3.6]];

function buildRoofs(index) {
  const rng = createRng(100 + index);
  const roofs = [];
  for (let y = -49; y < 192; y += 13) for (let x = -170; x < 270; x += 17) {
    roofs.push({ x: x + rng.range(-2, 2), y: y + rng.range(-1.5, 1.5), w: rng.range(13, 16.5), h: rng.range(9.5, 12), tone: rng(), flip: rng() < 0.5 });
  }
  return roofs;
}

export function evacGame(stage, cfg) {
  let s = createEvac(cfg);
  let roofs = buildRoofs(0);
  const sparks = createSparks();
  let tap = null;
  let cursor = 1;
  let keyMode = false;
  let frameDt = 16;
  let fit = { k: 3.4, ox: 0, oy: 0 };

  stage.goal('등불로 사람들을 수문까지');
  const X = (x) => fit.ox + x * fit.k;
  const Y = (y) => fit.oy + y * fit.k;
  const at = (n) => { const [x, y] = alleyOf(s).nodes[n]; return [X(x), Y(y)]; };

  const REACT = {
    lit: (e) => { stage.sfx('lamp'); sparks.ring(...at(e.node), INK.lamp, 34); },
    unlit: () => stage.sfx('tap'),
    snuffed: () => { stage.sfx('block'); stage.say('순찰이 등불을 껐다.', 1000); },
    glimpse: () => { stage.sfx('heartbeat'); stage.buzz(30); },
    caught: (e) => {
      stage.sfx('hurt');
      stage.buzz(70);
      sparks.ring(X(e.x), Y(e.y), INK.blood, 70, 800);
      stage.say('들켰다! 무리가 처음 자리로 흩어졌다.', 1700);
    },
    saved: () => { stage.sfx('splash'); sparks.burst(...at(alleyOf(s).gate), INK.lamp, 12); sparks.word('수문으로', at(alleyOf(s).gate)[0] - 20, at(alleyOf(s).gate)[1] + 40, INK.lamp, 22); },
    clear: (e) => { stage.sfx('perfect'); stage.say(`${ALLEYS[e.index].title} ${ALLEYS[e.index].folk}. 다 나갔다.`, 2000); },
    alley: (e) => { roofs = buildRoofs(e.index); cursor = 1; stage.sfx('page'); announce(); },
  };
  const announce = () => stage.say(`${alleyOf(s).title} ${alleyOf(s).folk}`, 1900);

  function update(dt) {
    frameDt = dt;
    const out = stepEvac(s, dt, { tap });
    tap = null;
    s = out.state;
    out.events.forEach((e) => REACT[e.type]?.(e));
    if (s.index === 0 && s.groups[0].node !== 0) stage.hint('불을 끄면 사람들은 어둠에 숨습니다');
    if (s.index > 0 && s.at > 200) stage.hint('');
    if (!s.result) return;
    stage.finish(s.result, scoreEvac(s), s.result === 'win'
      ? '세 골목이 비었다. 등불만 남았다.'
      : s.alarms >= s.tune.alarms ? '호각 소리가 골목을 메웠다.' : '달이 기울었다. 늦었다.');
  }

  function drawRoofs(ctx, w, h) {
    wash(ctx, w, h, [[0, '#0a0e20'], [1, '#070a16']]);
    roofs.forEach((r) => {
      const [x, y, rw, rh] = [X(r.x), Y(r.y), r.w * fit.k, r.h * fit.k];
      if (x > w || y > h || x + rw < 0 || y + rh < 0) return;
      ctx.fillStyle = r.tone < 0.5 ? '#151b36' : '#1a213f';
      ctx.fillRect(x, y, rw, rh);
      ctx.fillStyle = r.tone < 0.5 ? '#0f142a' : '#121832';
      if (r.flip) ctx.fillRect(x, y + rh / 2, rw, rh / 2); else ctx.fillRect(x + rw / 2, y, rw / 2, rh);
      const mid = r.flip ? [[x, y + rh / 2], [x + rw, y + rh / 2]] : [[x + rw / 2, y], [x + rw / 2, y + rh]];
      stroke(ctx, mid, 2, '#2c3560');
    });
  }

  function drawAlleys(ctx, t) {
    const alley = alleyOf(s);
    const line = (list, width, color) => stroke(ctx, list.map(([x, y]) => [X(x), Y(y)]), width * fit.k, color);
    const lanes = alley.edges.map(([a, b]) => [alley.nodes[a], alley.nodes[b]]);
    line(alley.canal, 13, '#0a1730');
    line(alley.canal, 10.5, '#17305a');
    for (let i = 0; i < 9; i += 1) {
      const [[ax, ay], [bx, by]] = alley.canal;
      const q = ((i / 9 + t * 0.012) % 1);
      const [x, y] = [lerp(ax, bx, q) + (ax === bx ? Math.sin(i * 9) * 3 : 0), lerp(ay, by, q) + (ay === by ? Math.sin(i * 9) * 3 : 0)];
      line([[x - 3, y], [x + 3, y]], 0.35, tint('#e58a76', 0.55));
    }
    lanes.forEach((l) => line(l, ALLEY_W + 1.6, '#060814'));
    lanes.forEach((l) => line(l, ALLEY_W, '#39446f'));
    lanes.forEach((l) => line(l, ALLEY_W - 5.5, '#414d7c'));
    const [gx, gy] = alley.nodes[alley.gate];
    line([[gx + 3, gy], [260, gy]], 8, '#17305a');
  }

  function drawGate(ctx, t) {
    const [x, y] = at(alleyOf(s).gate);
    const u = fit.k;
    glow(ctx, x, y, 24 * u, INK.lamp, 0.7);
    shape(ctx, [[x - 7 * u, y - 9 * u], [x + 7 * u, y - 9 * u], [x + 9 * u, y - 5.5 * u], [x - 9 * u, y - 5.5 * u]], '#0a0d1b');
    stroke(ctx, [[x - 6 * u, y - 6 * u], [x - 6 * u, y + 6 * u]], 2 * u, '#0a0d1b');
    stroke(ctx, [[x + 6 * u, y - 6 * u], [x + 6 * u, y + 6 * u]], 2 * u, '#0a0d1b');
    lantern(ctx, x - 6 * u, y - 2 * u, 0.9, true, t);
    text(ctx, '수문', x, y - 12 * u, { px: 17, color: INK.lamp });
  }

  function drawLamps(ctx, t) {
    const alley = alleyOf(s);
    alley.nodes.forEach((_, n) => {
      if (n === alley.gate) return;
      const [x, y] = at(n);
      const on = isLit(s, n);
      if (on) glow(ctx, x, y, 15 * fit.k, INK.lamp, 0.8);
      ctx.lineWidth = 1.4;
      ctx.strokeStyle = tint(on ? INK.lamp : INK.moon, on ? 0.9 : 0.4);
      ctx.beginPath();
      ctx.arc(x, y, 17, 0, 7);
      ctx.stroke();
      lantern(ctx, x, y - 2, 1.15, on, t);
      if (keyMode && n === cursor) { ctx.strokeStyle = INK.paper; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(x, y, 23, 0, 7); ctx.stroke(); }
    });
  }

  function drawPatrols(ctx, t) {
    s.patrols.forEach((p) => {
      const route = p.route.map(at);
      ctx.save();
      ctx.setLineDash([3, 9]);
      stroke(ctx, route, 1.6, 'rgba(255,122,98,.42)');
      ctx.restore();
      const q = patrolPos(s, p);
      const [x, y, r] = [X(q.x), Y(q.y), s.tune.sight * fit.k];
      glow(ctx, x, y, r * 1.5, '#ff5a3c', 0.5);
      disc(ctx, x, y, r, 'rgba(255,90,60,.13)');
      ctx.lineWidth = 1.4;
      ctx.strokeStyle = 'rgba(255,138,115,.8)';
      ctx.beginPath();
      ctx.arc(x, y, r, 0, 7);
      ctx.stroke();
      [[-6, 0], [6, 3]].forEach(([dx, dy], i) => {
        const step = Math.sin(t * 6 + i * 2) * 1.2;
        disc(ctx, x + dx, y + dy + step, 7, '#12060a');
        disc(ctx, x + dx, y + dy + step - 1, 3.6, '#c9503c');
        stroke(ctx, [[x + dx + 6, y + dy + 8], [x + dx + 9, y + dy - 13]], 1.8, '#d9b9a0');
      });
    });
  }

  function drawGroups(ctx, t) {
    s.groups.filter((g) => g.mode !== 'hidden' && g.mode !== 'saved').forEach((g) => {
      const q = groupPos(s, g);
      const isOut = isExposed(s, g);
      const isWalking = g.mode === 'walk';
      const u = fit.k * (g.panic > 0 ? 1.5 : 1);
      const color = isOut ? INK.paper : '#8f9cc9';
      const lift = isWalking ? 0 : 5.2;
      PEOPLE.forEach(([dx, dy], i) => {
        const bob = isWalking ? Math.sin(t * 9 + i * 1.9) * 0.4 : 0;
        const [x, y] = [X(q.x) + dx * u, Y(q.y + lift) + (dy + bob) * u];
        disc(ctx, x, y + 1, 1.75 * fit.k, '#05070f');
        disc(ctx, x, y - 1, 1.25 * fit.k, i === 0 ? '#e2705c' : color);
      });
      if (g.seen > 0.02) {
        ctx.lineWidth = 4;
        ctx.strokeStyle = '#ff6a50';
        ctx.beginPath();
        ctx.arc(X(q.x), Y(q.y), 28, -Math.PI / 2, -Math.PI / 2 + g.seen * Math.PI * 2);
        ctx.stroke();
      }
    });
  }

  function pick(p) {
    const alley = alleyOf(s);
    const near = alley.nodes.map((_, n) => ({ n, d: dist(...at(n), p.x, p.y) })).filter((q) => q.n !== alley.gate).sort((a, b) => a.d - b.d)[0];
    return near.d < TAP_R ? near.n : null;
  }

  function moveCursor(dx, dy) {
    const nodes = alleyOf(s).nodes;
    const [cx, cy] = nodes[cursor];
    const next = nodes.map(([x, y], n) => ({ n, along: (x - cx) * dx + (y - cy) * dy, side: Math.abs((x - cx) * dy) + Math.abs((y - cy) * dx) }))
      .filter((q) => q.n !== alleyOf(s).gate && q.along > 4).sort((a, b) => a.along + a.side * 2 - b.along - b.side * 2)[0];
    if (next) cursor = next.n;
  }
  const ARROWS = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0], KeyW: [0, -1], KeyS: [0, 1], KeyA: [-1, 0], KeyD: [1, 0] };

  return {
    begin: () => { announce(); stage.hint('등불을 누르면 켜집니다. 사람들이 빛을 따라옵니다'); },
    resize(w, h) {
      const k = Math.min((w - 20) / 104, (h - 178) / 140);
      fit = { k, ox: (w - 100 * k) / 2, oy: 106 + Math.max(0, (h - 178 - 140 * k) / 2) };
    },
    update,
    draw(ctx, w, h, t) {
      drawRoofs(ctx, w, h);
      drawAlleys(ctx, t);
      drawGate(ctx, t);
      drawLamps(ctx, t);
      drawGroups(ctx, t);
      drawPatrols(ctx, t);
      const g = ctx.createLinearGradient(0, 0, 0, 112);
      g.addColorStop(0, tint(INK.night, 0.95));
      g.addColorStop(1, tint(INK.night, 0));
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, 112);
      sparks.draw(ctx, frameDt);
      pips(ctx, 24, 58, s.tune.alarms - s.alarms, s.tune.alarms, INK.paper);
      const left = clamp(1 - s.t / s.tune.time);
      track(ctx, 20, 80, 130, left, '#e2705c');
      text(ctx, `골목 ${s.index + 1} / 3`, 166, 80, { px: 15, color: INK.moon, align: 'left' });
    },
    peek: () => ({ s, at }),
    down: (p) => { keyMode = false; tap = pick(p); },
    key(code, isDown) {
      if (!isDown) return;
      keyMode = true;
      if (ARROWS[code]) moveCursor(...ARROWS[code]);
      else if (['Space', 'Enter', 'KeyJ'].includes(code)) tap = cursor;
    },
  };
}
