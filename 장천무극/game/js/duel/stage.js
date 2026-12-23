// 투명한 무대: 땅 그림자, 두 사람, 기의 원, 신호의 빛. 배경은 코어가 깐다.
import { drawFighter } from '../art/fighters.js';
import { GI_MAX, RESERVE, GRIP, DIFFICULTY } from './rules.js';
import { cueOf } from './engine.js';
import { createFx } from './fx.js';
import { createUltPainter, ultPoses } from './ults.js';

const TAU = Math.PI * 2;
const INK = { gold: '#d8c48f', lamp: '#ffcf78', moon: '#cdd3ea', mist: '#8d97bd', blood: '#a3201c', ember: '#e2574c', jade: '#7fb8a4', paper: '#f4efe2', night: '#05070f' };
const WIND = { thrust: 'windup_thrust', sweep: 'windup_sweep', palm: 'windup_palm', pull: 'windup_pull', dart: 'windup_dart', feint: 'windup_thrust' };

// 뒤로 뻗는 길이(키 180 기준). 상대의 칼끝·날개·쓰러진 머리가 화면 밖으로 나가지 않게 안으로 당긴다
const BLADE = { jinsam: 66, sohye: 78, namgungblade: 106, namgung: 82, hajokdo: 82, singjo: 82, sagara: 36, orak: 35, assassin: 35 };
const REAR = { windup_sweep: (n) => 14 + n, windup_palm: (n) => 44 + n * 0.62, windup_dart: (n, who) => (who === 'sohye' ? 46 + n * 0.7 : 72), hurt: (n) => 50 + n * 0.6, down: () => 104 };
const EDGE = 8;
const DASH_TIME = 0.62;
const APPROACH = 0.75; // 고리가 좁혀 오는 시간(초)

export function createStage(canvas, def, { reducedMotion, difficulty }) {
  const c = canvas.getContext('2d');
  const css = getComputedStyle(canvas);
  const fonts = { brush: css.getPropertyValue('--brush').trim() || 'serif' };
  const fx = createFx({ reducedMotion, fonts });
  const ults = createUltPainter(c, { fonts, reducedMotion });
  let dash = null, thrown = -9, ghosts = [];
  const guided = difficulty !== 'hard';
  let w = 0, h = 0, L = null, t = 0;
  const pose = { me: { id: 'ready', at: 0, dx: 0 }, foe: { id: 'idle', at: 0, dx: 0 } };
  let foeStrikeUntil = -1, foeHurtUntil = -1, glint = null, entering = 0, ending = null, dim = 0;

  function resize(padTop) {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    w = canvas.clientWidth; h = canvas.clientHeight;
    canvas.width = Math.max(1, Math.round(w * dpr)); canvas.height = Math.max(1, Math.round(h * dpr));
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    const sideways = padTop < h * 0.3; // 눕힌 전화기: 조작부가 무대 위에 겹친다
    const floor = sideways ? h * 0.88 : padTop - 92;
    const scale = Math.max(0.6, Math.min(w / 375, (floor - (sideways ? 60 : 86)) / (sideways ? 235 : 300), 1.9));
    const gap = Math.min(w * 0.25, 150 * scale);
    L = { scale, y: floor, me: w / 2 - gap, foe: w / 2 + gap, chest: 100 * scale };
  }

  const setPose = (p, id) => { if (p.id !== id) { p.id = id; p.at = t; } };
  const ease = (p, to, dt, k = 14) => { p.dx += (to - p.dx) * (1 - Math.exp(-dt * k)); };
  const mePos = () => ({ x: L.me + pose.me.dx, y: L.y - L.chest });
  const foePos = () => ({ x: L.foe + pose.foe.dx, y: L.y - L.chest });

  function posture(s, dt) {
    const { me, foe } = s;
    const reach = (L.foe - L.me) * 0.42;
    pose.me.lift = pose.foe.lift = pose.foe.spin = 0;
    ghosts = ghosts.filter((g) => t - g.at < 0.26);
    if (s.act) return actPosture(s.act, reach);
    if (s.clash) return clashPosture(s.clash, dt);
    if (dash && t - dash.at < DASH_TIME) { dashPosture(reach, dt); } else dash = null;
    const mine = { idle: 'ready', charge: 'windup_palm', strike: 'strike', dodge: 'dodge', hurt: 'hurt', tangle: 'hurt', regret: 'hurt', guard: me.ring ? 'turn' : s.arts.includes('sky') ? 'sky' : 'receive' }[me.state];
    const mdx = { charge: -6, strike: reach * 0.9, dodge: -24, hurt: -20, regret: -6, tangle: -12 }[me.state] ?? 0;
    if (!dash) setPose(pose.me, ending ? ending.me : mine);
    if (!dash) ease(pose.me, ending ? 0 : mdx * L.scale ** 0.5, dt, me.state === 'strike' ? 26 : 15);

    let id = 'idle', fdx = 0;
    if (foe.state === 'windup') {
      const pulledBack = foe.move.fake && foe.faked && foe.marked === 0;
      id = t < foeStrikeUntil ? 'strike' : pulledBack ? 'ready' : WIND[foe.move.type];
      fdx = t < foeStrikeUntil ? -reach * 0.8 : pulledBack ? -reach * 0.3 : 8;
    } else if (t < foeStrikeUntil) { id = 'strike'; fdx = -reach; }
    else if (foe.state === 'recover') { id = 'ready'; fdx = -reach * 0.35; }
    else if (foe.state === 'open' || foe.state === 'empty') { id = 'hurt'; fdx = foe.state === 'open' ? -4 : 0; }
    else if (foe.wait - foe.st < 0.5) id = 'ready';
    if (t < foeHurtUntil) { id = 'hurt'; fdx = Math.max(fdx, 14); }
    const fly = (t - thrown) / 0.6;
    if (fly >= 0 && fly < 1.7 && !ending) { // 메치기: 한 바퀴 돌아 떨어지고 잠시 누워 있다
      const k = Math.min(1, fly);
      pose.foe.lift = 120 * Math.sin(Math.PI * k); pose.foe.spin = -TAU * k; id = k < 1 ? 'hurt' : 'down'; fdx = 26;
    }
    if (def.who === 'hajokdo' || def.hollowBody) fdx *= 0.15; // 제자리에서 친다
    const foeId = ending ? ending.foe : id;
    const rear = (REAR[foeId]?.(BLADE[def.who] ?? 0, def.who) ?? 40) * L.scale;
    setPose(pose.foe, foeId); ease(pose.foe, Math.min(ending ? 10 : fdx, w - EDGE - rear - L.foe), dt, id === 'strike' ? 30 : 11);
  }

  function actPosture(act, reach) {
    const p = ultPoses(act, reach / Math.sqrt(L.scale));
    setPose(pose.me, p.me.pose); setPose(pose.foe, p.foe.pose);
    const k = Math.sqrt(L.scale);
    pose.me.dx = p.me.dx * k; pose.me.lift = p.me.lift; pose.foe.dx = p.foe.dx * k; pose.foe.lift = p.foe.lift; pose.foe.spin = p.foe.spin;
    if (Math.abs(p.me.dx) > 30) leaveGhost();
  }
  // 맞붙음: 두 사람이 가운데서 밀고 밀린다
  function clashPosture(clash, dt) {
    setPose(pose.me, 'wrestle'); setPose(pose.foe, 'wrestle');
    const mid = (L.foe - L.me) / 2 - 42 * L.scale, push = (clash.p - 0.5) * 90 * L.scale;
    ease(pose.me, mid + push, dt, 16); ease(pose.foe, -mid + push, dt, 16);
  }
  // 파고들기: 상대를 스쳐 등 뒤로 나갔다가 제자리로 뛰어 돌아온다
  function dashPosture(reach, dt) {
    const k = (t - dash.at) / DASH_TIME, past = (L.foe - L.me) + 34 * L.scale;
    setPose(pose.me, k < 0.55 ? 'strike' : 'dodge');
    pose.me.dx = k < 0.32 ? past * (1 - (1 - k / 0.32) ** 3) : k < 0.55 ? past : past * (1 - (k - 0.55) / 0.45);
    pose.me.lift = k > 0.55 ? 90 * Math.sin(Math.PI * (k - 0.55) / 0.45) : 0;
    leaveGhost();
  }
  function leaveGhost() {
    if (reducedMotion || (ghosts.length && t - ghosts.at(-1).at < 0.04)) return;
    ghosts.push({ at: t, x: L.me + pose.me.dx, lift: pose.me.lift, id: pose.me.id, age: t - pose.me.at });
  }

  // ---- 엔진 이벤트를 몸으로
  function react(e, s) {
    const m = mePos(), f = foePos(), S = L.scale;
    const hand = { x: f.x - 34 * S, y: f.y - 6 * S };
    const on = {
      windup() { glint = null; },
      glint() { glint = { at: t, lead: e.lead, red: e.move === 'pull' || (e.blade && !s.arts.includes('sky')) || e.blade }; },
      swing() { foeStrikeUntil = t + 0.2; if (e.move === 'palm' || def.beat) fx.ring(f.x - 30 * S, f.y, 10, 90 * S, def.beat ? INK.gold : INK.moon, 0.35, 4); },
      hollow() { fx.ring(f.x - 20 * S, f.y, 6, 60 * S, INK.mist, 0.5, 1.5); },
      evade() { if (e.perfect) { fx.slow(0.2); fx.ring(m.x, m.y, 20, 84 * S, INK.paper, 0.4, 3); fx.word('틈', f.x, f.y - 92 * S, INK.paper, 26); } },
      strike() {
        const big = e.spent / GI_MAX;
        fx.splash(f.x - 16 * S, f.y, 1, 5 + e.spent * 2.2, e.blocked ? INK.mist : INK.night, 200 + e.spent * 26);
        fx.ring(f.x - 14 * S, f.y, 8, (30 + e.spent * 9) * S, e.reserve ? INK.lamp : INK.moon, 0.38, 2 + big * 4);
        if (e.dealt > 0.5 && !e.blocked) foeHurtUntil = t + 0.16 + big * 0.14;
        if (e.combo > 0) fx.word(['하나', '둘'][e.combo - 1] ?? '셋', f.x - 10 * S, f.y - 74 * S, INK.paper, 24 + e.combo * 5);
        fx.stop(e.reserve ? 0.1 : 0.03 + big * 0.05); fx.shake(3 + e.spent * 0.9);
        if (e.reserve) { fx.word('유회', m.x + 40 * S, m.y - 104 * S, INK.lamp, 40); fx.flash(INK.lamp, 0.14); }
        else if (e.stance === 'empty' && !e.regret) fx.word('셋이 아니다', f.x, f.y - 96 * S, INK.mist, 22);
        else if (e.blocked && !e.regret && !e.tech && !e.combo) fx.word('막혔다', f.x, f.y - 96 * S, INK.mist, 20);
      },
      tech() {
        const name = { kick: '걷어차기', throw: '메치기', dash: '파고들기', sand: '흘려 치기', inside: '칼 안으로' }[e.id];
        fx.word(name, f.x, f.y - 118 * S, INK.lamp, 36); fx.shake(9); fx.stop(0.08);
        if (['dash', 'inside', 'sand'].includes(e.id)) { dash = { at: t }; fx.ring(f.x, f.y, 8, 120 * S, INK.paper, 0.4, 5); fx.splash(f.x, f.y, 1, 16, INK.paper, 380); }
        if (e.id === 'throw') thrown = t;
        if (e.id === 'kick') { foeHurtUntil = t + 0.45; fx.splash(f.x, L.y - 12, 1, 14, INK.moon, 300); }
      },
      spirit() { fx.ring(m.x, m.y, 30, 170 * S, INK.lamp, 0.7, 5); },
      ult() { dash = null; glint = null; fx.flash(INK.paper, 0.3); },
      ultHit() { fx.shake(e.last ? 16 : 8); fx.stop(e.last ? 0.12 : 0.03); fx.splash(f.x, f.y - pose.foe.lift * S, 1, e.last ? 26 : 10, e.id === 'flour' ? INK.paper : INK.lamp, 420); if (e.last) { fx.ring(f.x, f.y, 10, 190 * S, INK.lamp, 0.55, 8); fx.slow(0.2); } },
      clash() { fx.shake(12); fx.flash(INK.paper, 0.25); fx.word('힘겨루기', w / 2, m.y - 128 * S, INK.lamp, 40); },
      push() { const x = (m.x + f.x) / 2; fx.splash(x, m.y - 14 * S, Math.random() < 0.5 ? 1 : -1, 5, INK.lamp, 260); fx.shake(3); },
      clashEnd() { fx.word(e.won ? '밀어냈다!' : '밀렸다', w / 2, m.y - 124 * S, e.won ? INK.lamp : INK.ember, 36); fx.shake(12); fx.stop(0.1); fx.ring((m.x + f.x) / 2, m.y, 10, 170 * S, e.won ? INK.lamp : INK.ember, 0.5, 7); },
      regret() { fx.word('회', m.x, m.y - 104 * S, INK.ember, 40); },
      ward() { fx.word('남긴 셋', m.x, m.y - 104 * S, INK.gold, 26); fx.ring(m.x, m.y, 24, 92 * S, INK.gold, 0.4, 6); fx.stop(0.07); },
      hurt() { fx.splash(m.x + 10, m.y, -1, 10, INK.blood, 260); fx.shake(9); fx.stop(0.05); fx.flash(INK.blood, 0.26); },
      broken() { fx.word(e.blade ? '칼은 받을 수 없다' : '당기는 힘은 받을 수 없다', w / 2, m.y - 112 * S, INK.ember, 26); },
      receive() {
        fx.ring(m.x + 20 * S, m.y, 10, (e.art === 'sky' ? 120 + 90 * e.sky : 60) * S, e.fresh ? INK.jade : INK.mist, 0.55, 4);
        if (e.art === 'flow' && e.fresh) fx.ring(m.x, L.y, 6, 80 * S, INK.jade, 0.6, 3);
        fx.stop(0.05); fx.shake(e.fresh ? 3 : 6);
        if (!e.fresh) fx.word('늦었다', m.x, m.y - 104 * S, INK.mist, 20);
      },
      return() { fx.word('되돌림', m.x + 30 * S, m.y - 104 * S, INK.lamp, 34); fx.splash(f.x, f.y, 1, 20, INK.night, 380); fx.ring(f.x, f.y, 10, 110 * S, INK.lamp, 0.45, 6); fx.stop(0.1); fx.shake(9); foeHurtUntil = t + 0.3; },
      flow() { fx.ring(m.x, L.y, 6, 70 * S, INK.jade, 0.5, 2); },
      tangle() { fx.word('엉켰다', m.x, m.y - 104 * S, INK.mist, 26); fx.shake(5); },
      interrupt() { fx.word('끊었다', f.x, f.y - 96 * S, INK.paper, 26); },
      awaken() { fx.word('하늘', m.x, m.y - 118 * S, INK.paper, 44); fx.ring(m.x, m.y, 20, 420 * S, INK.moon, 1.3, 3); },
      refill() { fx.word('되돌아온다', f.x, f.y - 96 * S, INK.ember, 24); },
      ally() { fx.ring(m.x, m.y, 20, 150 * S, INK.lamp, 0.7, 3); },
      phase() { if (e.enter) entering = t; },
      shatter() { fx.flash(INK.night, 0.8); fx.shake(14); fx.stop(0.25); },
      over() { finale(e); },
    };
    on[e.type]?.();
  }

  function finale({ result, gather, scripted }) {
    glint = null;
    const won = result === 'win';
    const leaves = def.goal === 'endure';
    ending = { at: t, leaves: won && leaves, me: won ? (gather ? 'sky' : 'ready') : scripted || def.spar ? 'hurt' : 'down', foe: won ? (leaves || def.spar ? 'idle' : gather ? 'hurt' : 'down') : 'idle', scripted };
    if (def.layers && won) fx.beads(foePos().x, foePos().y, L.y);
    if (gather) fx.ring(mePos().x, mePos().y, 30, Math.max(w, h), INK.moon, 1.8, 3);
    fx.slow(0.5);
  }

  // ---- 그리기
  function shadow(x, r) {
    c.globalAlpha = 0.42; c.fillStyle = INK.night;
    c.beginPath(); c.ellipse(x, L.y + 3, r, r * 0.17, 0, 0, TAU); c.fill(); c.globalAlpha = 1;
  }

  // 기 열 칸: 소백을 두른 붓획의 원. 아래의 금빛 셋이 '셋의 금'
  function giRing(s) {
    const { me } = s;
    const { x, y } = mePos();
    const R = 74 * L.scale, step = TAU / GI_MAX, start = Math.PI / 2 - step * 1.5;
    const left = me.gi - me.charge, low = left < RESERVE, charging = me.state === 'charge';
    const grip = charging && left <= GRIP && left >= RESERVE;
    c.lineCap = 'butt';
    for (let i = 0; i < GI_MAX; i++) {
      const a0 = start + i * step + 0.05, a1 = start + (i + 1) * step - 0.05, mine = i < RESERVE;
      const full = Math.max(0, Math.min(1, left - i)), had = Math.max(0, Math.min(1, me.gi - i));
      const width = (mine ? 6.5 : 4.5) * Math.sqrt(L.scale);
      const arc = (from, to, color, alpha, lw) => { c.globalAlpha = alpha; c.strokeStyle = color; c.lineWidth = lw; c.beginPath(); c.arc(x, y, R, from, to); c.stroke(); };
      arc(a0, a1, INK.night, 0.5, width + 2.5);
      arc(a0, a1, mine ? INK.gold : INK.mist, 0.24, 1.5);
      if (had > full) arc(a0 + (a1 - a0) * full, a0 + (a1 - a0) * had, mine ? INK.ember : INK.lamp, 0.55, width * 0.6);
      if (full > 0) arc(a0, a0 + (a1 - a0) * full, mine ? (low ? INK.ember : grip ? INK.lamp : INK.gold) : INK.moon, me.state === 'regret' ? 0.35 : 0.95, width + (grip && mine ? 3 + Math.sin(t * 34) : 0));
    }
    // 셋의 금
    for (const a of [start, start + RESERVE * step]) {
      c.globalAlpha = grip ? 1 : 0.8; c.strokeStyle = grip ? INK.lamp : INK.gold; c.lineWidth = grip ? 3 : 2;
      c.beginPath(); c.moveTo(x + Math.cos(a) * (R - 9), y + Math.sin(a) * (R - 9)); c.lineTo(x + Math.cos(a) * (R + (grip ? 17 : 10)), y + Math.sin(a) * (R + (grip ? 17 : 10))); c.stroke();
    }
    if (charging) palmLight(x, y, me.charge, grip);
    if (me.ward > 0) { c.globalAlpha = Math.min(0.7, me.ward); c.strokeStyle = INK.gold; c.lineWidth = 1.5; c.beginPath(); c.arc(x, y, R - 11, 0, TAU); c.stroke(); }
    c.globalAlpha = 1;
  }

  function palmLight(x, y, amount, grip) {
    const r = (5 + amount * 2.6) * L.scale, px = x + 30 * L.scale, py = y - 4 * L.scale;
    const g = c.createRadialGradient(px, py, 0, px, py, r * 2);
    g.addColorStop(0, grip ? INK.lamp : INK.paper); g.addColorStop(0.35, 'rgba(255,207,120,.45)'); g.addColorStop(1, 'rgba(255,207,120,0)');
    c.globalAlpha = 0.9; c.fillStyle = g; c.beginPath(); c.arc(px, py, r * 2, 0, TAU); c.fill();
  }

  function guardLight(s) {
    const { me } = s;
    const { x, y } = mePos();
    if (me.ring) {
      const R = 92 * L.scale, near = Math.abs(1 - me.ring.p) <= DIFFICULTY[s.difficulty].ring;
      c.lineCap = 'round'; c.strokeStyle = near ? INK.lamp : INK.jade; c.lineWidth = (near ? 9 : 6) * Math.sqrt(L.scale); c.globalAlpha = 0.95;
      c.beginPath(); c.arc(x, y, R, -Math.PI / 2, -Math.PI / 2 + Math.min(1, me.ring.p) * TAU); c.stroke();
      c.lineWidth = 3; c.strokeStyle = INK.lamp; c.beginPath(); c.moveTo(x, y - R - 13); c.lineTo(x, y - R + 13); c.stroke();
    } else if (me.state === 'guard' && s.arts.includes('sky')) {
      for (let i = 0; i < 4; i++) {
        c.globalAlpha = 0.4 - i * 0.08; c.strokeStyle = INK.moon; c.lineWidth = 1.6;
        c.beginPath(); c.arc(x, y, (92 + i * (16 + 34 * me.sky)) * L.scale + Math.sin(t * 2 + i) * 2, Math.PI * 1.03, TAU * 0.985); c.stroke();
      }
    }
    c.globalAlpha = 1;
  }

  function signal(s) {
    if (!glint || s.foe.state !== 'windup') return;
    const age = t - glint.at, k = age / glint.lead;
    if (k > 1.05) { glint = null; return; }
    const f = foePos(), x = f.x - 36 * L.scale, y = f.y - 10 * L.scale, color = glint.red ? INK.ember : INK.lamp;
    const r = 34 * L.scale * (age < 0.07 ? age / 0.07 : Math.max(0.35, 1 - (age - 0.07) * 1.9));
    c.globalAlpha = 1; c.fillStyle = color; c.beginPath();
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + 0.2, q = i % 2 ? r * 0.13 : r; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); }
    c.closePath(); c.fill();
    c.fillStyle = INK.paper; c.beginPath(); c.arc(x, y, r * 0.16, 0, TAU); c.fill();
    c.globalAlpha = 1;
  }

  // 때의 고리: 밖에서 좁혀 와 금테에 닿는 순간부터 닿기 전까지가 누를 때다
  function timing(s) {
    if (!guided || ending || s.act || s.clash) return;
    const { act, wait } = cueOf(s);
    const now = act === 'dodge' || act === 'guard';
    if (!now && (wait === Infinity || wait <= 0 || wait > APPROACH)) return;
    const { x, y } = mePos(), S = L.scale, R = 98 * S;
    const color = act === 'guard' || (s.foe.move.ocean && s.arts.includes('flow')) ? INK.jade : INK.lamp;
    const ring = (r, width, alpha, ink) => { c.globalAlpha = alpha; c.strokeStyle = ink; c.lineWidth = width; c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke(); };
    ring(R, 7 * S, 0.45, INK.night);
    ring(R, now ? 8 * S : 2.5 * S, now ? 1 : 0.6, color);
    if (!now) ring(R + 95 * S * (wait / APPROACH), 4 * S, 0.35 + 0.6 * (1 - wait / APPROACH), INK.paper);
    c.globalAlpha = 1;
  }

  function clashBar({ p }) {
    const W = Math.min(300, w * 0.74), x = (w - W) / 2, y = L.y + 22;
    c.globalAlpha = 0.8; c.fillStyle = INK.night; c.fillRect(x - 3, y - 3, W + 6, 16);
    c.globalAlpha = 1; c.fillStyle = INK.lamp; c.fillRect(x, y, W * p, 10); c.fillStyle = INK.blood; c.fillRect(x + W * p, y, W * (1 - p), 10);
    c.fillStyle = INK.paper; c.fillRect(x + W * p - 2, y - 6, 4, 22);
  }

  function hint(s) { // 살로 읽기, 그리고 육청완의 셈
    const known = s.foe.state === 'windup' && (s.arts.includes('read') || s.reveal > 0);
    if (!known) return;
    const fake = s.foe.move.type === 'feint' && s.foe.marked === 0;
    const f = foePos();
    c.font = `${Math.round(19 * Math.sqrt(L.scale))}px ${fonts.brush}`; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.lineWidth = 4; c.strokeStyle = 'rgba(5,7,15,.75)'; c.fillStyle = fake ? INK.mist : INK.paper; c.globalAlpha = Math.min(1, s.foe.st * 5);
    const tall = def.who === 'singjo' ? 160 : s.foe.move.type === 'palm' ? 142 : 118; // 새의 머리와 든 손 위로 비킨다
    const y = f.y - tall * L.scale;
    c.strokeText(s.foe.move.label, f.x, y); c.fillText(s.foe.move.label, f.x, y); c.globalAlpha = 1;
  }

  function waterfall() {
    const { x } = mePos(), n = reducedMotion ? 10 : 26;
    c.strokeStyle = INK.moon; c.lineCap = 'round';
    for (let i = 0; i < n; i++) {
      const q = (i * 0.618) % 1, sx = x + (q - 0.5) * 190 * L.scale, len = 60 + 90 * ((i * 0.37) % 1);
      const y = (((t * (520 + 240 * q)) + i * 97) % (L.y + len)) - len;
      c.globalAlpha = 0.13 + 0.14 * ((i * 0.77) % 1); c.lineWidth = 1 + 2.5 * ((i * 0.53) % 1);
      c.beginPath(); c.moveTo(sx, y); c.lineTo(sx, Math.min(L.y, y + len)); c.stroke();
    }
    c.globalAlpha = 1;
  }

  // 역광: 어두운 배경에서도 실루엣이 떠오르게
  function backlight(x, color, alpha) {
    const r = 135 * L.scale, y = L.y - L.chest;
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, color); g.addColorStop(1, 'rgba(5,7,15,0)');
    c.globalAlpha = alpha; c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.globalAlpha = 1;
  }

  function fighter(p, who, x, facing, alpha, drop = 0) {
    if (p.lift) drop += p.lift * L.scale;
    backlight(x, facing > 0 ? 'rgba(255,207,120,.5)' : 'rgba(205,211,234,.5)', alpha * 0.55);
    shadow(x, 40 * L.scale * alpha);
    c.save();
    if (p.spin) { const cy = L.y - drop - 80 * L.scale; c.translate(x, cy); c.rotate(p.spin); c.translate(-x, -cy); }
    drawFighter(c, who, p.id, t - p.at, { x, y: L.y - drop, scale: L.scale, facing, alpha });
    c.restore();
  }

  function draw(s, dt, frozen) {
    if (!frozen) { t += dt; posture(s, dt); fx.step(dt); }
    c.clearRect(0, 0, w, h);
    c.save();
    const [ox, oy] = frozen ? [0, 0] : fx.offset();
    c.translate(ox, oy);
    if (def.waterfall) waterfall();
    if (s.act) ults.veil(s.act, w, h);
    const fall = entering ? Math.max(0, 1 - (t - entering) / 0.4) : 0;
    const leaving = ending?.leaves ? Math.min(1, (t - ending.at) / 1.4) : 0;
    fighter(pose.foe, def.who, L.foe + pose.foe.dx + leaving * 70, -1, 1 - leaving, fall * fall * 260);
    for (const g of ghosts) { c.save(); drawFighter(c, 'sobaek', g.id, g.age, { x: g.x, y: L.y - g.lift * L.scale, scale: L.scale, facing: 1, alpha: 0.32 * (1 - (t - g.at) / 0.26) }); c.restore(); }
    fighter(pose.me, 'sobaek', L.me + pose.me.dx, 1, 1);
    if (s.act) { ults.effect(s.act, mePos(), foePos(), L.scale, w, L.y); ults.title(s.act, w, Math.max(104, L.y - 262 * L.scale)); }
    if (s.clash) clashBar(s.clash);
    if (!ending && !s.act && !s.clash) giRing(s);
    guardLight(s); timing(s); signal(s); hint(s); fx.draw(c, w, h);
    c.restore();
    dim += ((ending?.scripted ? 0.72 : frozen ? 0.34 : 0) - dim) * Math.min(1, dt * 7);
    if (dim > 0.01) { c.globalAlpha = dim; c.fillStyle = INK.night; c.fillRect(0, 0, w, h); c.globalAlpha = 1; if (frozen) { giRing(s); guardLight(s); timing(s); signal(s); } }
  }
  return { resize, react, draw, pace: fx.pace };
}
