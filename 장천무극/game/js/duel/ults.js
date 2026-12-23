// 절기와 기술의 그림. 무대(stage.js)가 자리와 붓을 빌려 준다.
import { drawFighter } from '../art/fighters.js';
import { FRIENDS, TECHS } from './techs.js';

const TAU = Math.PI * 2;
const clamp = (n) => Math.max(0, Math.min(1, n));
const ease = (n) => { const k = clamp(n); return 1 - (1 - k) ** 3; };
const GOLD = '#ffcf78', MOON = '#cdd3ea', PAPER = '#f4efe2', JADE = '#7fb8a4';

/** 절기 동안 두 사람의 몸짓과 자리. → {me:{pose,dx,lift,spin}, foe:{...}} */
export function ultPoses(act, reach) {
  const { t, id } = act;
  const { ult } = TECHS[id];
  const hit = t >= ult.hits[0];
  const back = 1 - ease((t - ult.time + 0.3) / 0.3);
  const foe = { pose: hit ? 'hurt' : 'ready', dx: hit ? 16 : 0, lift: 0, spin: 0 };
  const me = { pose: hit ? 'strike' : 'windup_palm', dx: 0, lift: 0, spin: 0 };
  if (id === 'flour') me.pose = hit ? 'strike' : 'windup_dart';
  if (id === 'arrows') { const near = ult.hits.some((h) => t >= h - 0.16 && t < h - 0.02); me.pose = near ? 'bow_loose' : 'bow_draw'; me.dx = -26; me.lift = 46 * Math.sin(Math.PI * clamp(t / ult.time)); }
  if (id === 'seven') me.dx = hit ? reach * 0.5 * back : -14;
  if (id === 'sky5') {
    me.dx = reach * 1.5 * ease(t / 0.32) * back; me.pose = t < 0.3 ? 'run' : t < 1 ? 'wrestle' : 'ready';
    const k = clamp((t - 0.4) / 0.55);
    foe.lift = 210 * Math.sin(Math.PI * k); foe.spin = -TAU * k; foe.pose = t < 0.4 ? 'ready' : t < 0.95 ? 'hurt' : 'down'; foe.dx = 30 * k;
  }
  if (id === 'wheel') { me.pose = 'turn'; me.dx = reach * 0.9 * ease(t / 0.4) * back; }
  if (id === 'bowl') me.pose = 'sky';
  if (id === 'five') me.pose = t > 1.25 ? 'strike' : 'ready';
  if (id === 'five' && t > 1.25) me.dx = reach * back;
  return { me, foe };
}

export function createUltPainter(c, { fonts, reducedMotion }) {
  const stroke = (color, width, alpha) => { c.strokeStyle = color; c.lineWidth = width; c.globalAlpha = alpha; c.lineCap = 'round'; };
  const paint = {
    flour(t, m, f, S) {
      const k = clamp((t - 0.25) / 0.3);
      if (k < 1) { c.globalAlpha = 1; c.fillStyle = PAPER; c.beginPath(); c.ellipse(m.x + (f.x - m.x) * k, m.y - 70 * S * Math.sin(Math.PI * k), 15 * S, 19 * S, t * 9, 0, TAU); c.fill(); return; }
      const q = clamp((t - 0.55) / 0.55);
      c.fillStyle = PAPER;
      for (let i = 0; i < 15; i++) { const a = i * 2.4, r = (16 + 74 * ease(q)) * S * (0.45 + 0.55 * ((i * 0.37) % 1)); c.globalAlpha = 0.34 * (1 - q); c.beginPath(); c.arc(f.x + Math.cos(a) * r, f.y + Math.sin(a) * r * 0.8, (20 + 22 * q) * S, 0, TAU); c.fill(); }
    },
    arrows(t, m, f, S) {
      for (const h of TECHS.arrows.ult.hits) {
        const k = (t - h + 0.12) / 0.12;
        if (k < 0 || k > 1.6) continue;
        const x = m.x + (f.x - m.x) * Math.min(1, k), y = m.y - 60 * S + (f.y - m.y + 60 * S) * Math.min(1, k);
        stroke(GOLD, 3 * S, clamp(1.6 - k)); c.beginPath(); c.moveTo(x - 64 * S, y - 26 * S); c.lineTo(x, y); c.stroke();
      }
    },
    seven(t, m, f, S, w) {
      const k = ease((t - 0.66) / 0.3), fade = 1 - clamp((t - 1) / 0.35);
      if (t < 0.7) { for (let i = 0; i < 7; i++) { const a = -Math.PI / 2 + i * TAU / 7 + t * 3, r = 96 * S * (1 - ease(t / 0.7)) + 10 * S; c.globalAlpha = 0.9; c.fillStyle = MOON; c.beginPath(); c.arc(m.x + 30 * S + Math.cos(a) * r, m.y + Math.sin(a) * r, 6 * S, 0, TAU); c.fill(); } return; }
      for (let line = 0; line < 3; line++) {
        stroke([GOLD, PAPER, MOON][line], [30, 12, 4][line] * S, fade * [0.4, 0.8, 0.9][line]); c.beginPath();
        for (let i = 0; i <= 26; i++) { const q = i / 26 * k, x = m.x + 30 * S + (w - m.x) * q, y = m.y + Math.sin(q * 9 - t * 9 + line * 0.5) * 24 * S * Math.sin(Math.PI * Math.min(1, q * 1.3)); if (i) c.lineTo(x, y); else c.moveTo(x, y); }
        c.stroke();
      }
    },
    sky5(t, m, f, S, w, floor) {
      if (t < 0.95) return;
      const k = clamp((t - 0.95) / 0.45);
      stroke(PAPER, 6 * S * (1 - k), 1 - k); c.beginPath(); c.ellipse(f.x, floor, 150 * S * ease(k), 26 * S * ease(k), 0, 0, TAU); c.stroke();
    },
    wheel(t, m, f, S) {
      const x = (m.x + f.x) / 2 + 20 * S, fade = clamp(t / 0.2) * (1 - clamp((t - 1.3) / 0.3));
      for (let i = 0; i < 5; i++) { const a = t * (7 + i) + i * 1.3; stroke([JADE, MOON, GOLD, JADE, PAPER][i], (9 - i) * S * 0.8, fade * 0.8); c.beginPath(); c.ellipse(x, m.y, (54 + i * 25) * S, (54 + i * 19) * S, 0, a, a + 3.7); c.stroke(); }
    },
    bowl(t, m, f, S, w) {
      const k = ease(t / 0.6), fade = 1 - clamp((t - 1.3) / 0.3);
      for (let i = 0; i < 5; i++) { stroke(i % 2 ? GOLD : MOON, 2.5 * S, fade * (0.8 - i * 0.12)); c.beginPath(); c.arc(m.x, m.y + 20 * S, (60 + i * 46) * S * k, Math.PI, TAU); c.stroke(); }
      for (let i = 0; i < 16; i++) { const q = (t * 1.5 + i * 0.0625) % 1, x = f.x + (m.x - f.x) * q, y = f.y - 110 * S * Math.sin(Math.PI * q) + ((i * 29) % 34 - 17) * S; c.globalAlpha = fade * 0.9 * (1 - q * 0.5); c.fillStyle = i % 3 ? MOON : GOLD; c.beginPath(); c.arc(x, y, 3.6 * S, 0, TAU); c.fill(); }
    },
    five(t, m, f, S, w, floor) {
      FRIENDS.forEach((who, i) => {
        const at = TECHS.five.ult.hits[i] - 0.24, k = (t - at) / 0.42;
        if (k < 0 || k > 1) return;
        const x = -40 + (w + 110) * k;
        c.save(); drawFighter(c, FRIEND_LOOK[who], Math.abs(x - f.x) < 80 * S ? 'strike' : 'run', t, { x, y: floor - 20 * S * Math.sin(Math.PI * k), scale: S * 0.96, facing: 1, alpha: 1 }); c.restore();
        stroke([GOLD, MOON, PAPER, JADE, GOLD][i], 5 * S, 0.7 * (1 - k)); c.beginPath(); c.moveTo(x - 130 * S, m.y); c.lineTo(x, m.y - 6 * S); c.stroke();
      });
    },
  };
  /** 화면을 가라앉히고 기술의 이름을 크게 쓴다 */
  function veil(act, w, h) {
    const { t, id } = act, end = TECHS[id].ult.time;
    c.globalAlpha = 0.5 * clamp(t / 0.12) * (1 - clamp((t - end + 0.25) / 0.25)); c.fillStyle = '#05070f'; c.fillRect(-40, -40, w + 80, h + 80);
    c.globalAlpha = 1;
  }
  function title(act, w, y) {
    const { t, id } = act, end = TECHS[id].ult.time, pop = ease(t / 0.18);
    c.globalAlpha = pop * (1 - clamp((t - end + 0.3) / 0.3)); c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
    c.font = `${Math.round(Math.min(56, w / 7.4) * (reducedMotion ? 1 : 1.35 - 0.35 * pop))}px ${fonts.brush}`;
    c.lineWidth = 9; c.strokeStyle = 'rgba(5,7,15,.85)'; c.fillStyle = GOLD; c.strokeText(TECHS[id].name, w / 2, y); c.fillText(TECHS[id].name, w / 2, y); c.globalAlpha = 1;
  }
  return { veil, title, effect(act, m, f, S, w, floor) { c.save(); paint[act.id]?.(act.t, m, f, S, w, floor); c.restore(); c.globalAlpha = 1; } };
}
const FRIEND_LOOK = { soso: 'soso', cheongwan: 'villager', sohye: 'sohye', aisha: 'shade', arana: 'temur' };
