// 효과음. (kit, out, t, p) p는 되풀이가 질리지 않게 조금씩 달라지는 높이 배수.
import { drum, fiddle, flute, hiss, metal, pluck, stick, tone } from './audio-kit.js';

const SOUNDS = {
  tap: (k, o, t, p) => stick(k, o, t, { f: 1150 * p, gain: 0.52 }),
  page(k, o, t, p) {
    hiss(k, o, t, { path: [[0, 1800 * p], [0.13, 5200 * p]], q: 0.9, dur: 0.17, attack: 0.05, gain: 0.5 });
    hiss(k, o, t + 0.12, { path: [[0, 4200], [0.08, 2200]], q: 0.9, dur: 0.1, attack: 0.01, gain: 0.32 });
  },
  choice(k, o, t) {
    pluck(k, o, t, { midi: 74, gain: 0.5, dur: 1.2 });
    pluck(k, o, t + 0.09, { midi: 81, gain: 0.55, dur: 1.6 });
  },
  whoosh: (k, o, t, p) => hiss(k, o, t, { path: [[0, 450 * p], [0.12, 2600 * p], [0.28, 700 * p]], q: 1.1, dur: 0.3, attack: 0.09, gain: 0.85 }),
  hit(k, o, t, p) {
    drum(k, o, t, { f: 120 * p, gain: 0.55, dur: 0.22, skin: 0.9 });
    hiss(k, o, t, { path: [[0, 2300 * p], [0.1, 900]], q: 0.7, dur: 0.13, attack: 0.001, gain: 0.95 });
    tone(k, o, t, { f: 980 * p, to: 430, type: 'triangle', dur: 0.12, attack: 0.001, gain: 0.32 });
  },
  heavy(k, o, t, p) {
    drum(k, o, t, { f: 72 * p, gain: 0.85, dur: 0.6, skin: 0.8 });
    tone(k, o, t, { f: 820 * p, to: 260, type: 'triangle', dur: 0.26, attack: 0.002, gain: 0.42 });
    hiss(k, o, t, { type: 'lowpass', path: [[0, 4200], [0.28, 420]], dur: 0.36, attack: 0.002, gain: 0.72 });
  },
  perfect(k, o, t) {
    metal(k, o, t, { f: 1175, gain: 0.2, dur: 1.3 });
    pluck(k, o, t, { midi: 81, gain: 0.35, dur: 0.9 });
    pluck(k, o, t + 0.07, { midi: 88, gain: 0.4, dur: 1.1 });
  },
  block(k, o, t, p) {
    stick(k, o, t, { f: 620 * p, gain: 0.55 });
    metal(k, o, t, { kind: 'gong', f: 700 * p, gain: 0.13, dur: 0.35 });
    drum(k, o, t, { f: 150, gain: 0.3, dur: 0.14, skin: 0.8 });
  },
  hurt(k, o, t, p) {
    tone(k, o, t, { f: 640 * p, to: 250 * p, type: 'sawtooth', dur: 0.28, attack: 0.004, gain: 0.42, cut: 2000 });
    drum(k, o, t, { f: 95, gain: 0.5, dur: 0.25, skin: 0.6 });
  },
  bow(k, o, t, p) {
    tone(k, o, t, { f: 520 * p, to: 230 * p, type: 'triangle', slide: 0.05, dur: 0.24, attack: 0.001, gain: 0.45 });
    pluck(k, o, t, { midi: 55, gain: 0.4, dur: 0.4, cut: 3200 });
    hiss(k, o, t + 0.02, { path: [[0, 1400], [0.2, 4200]], q: 1.2, dur: 0.3, attack: 0.03, gain: 0.45 });
  },
  arrowhit(k, o, t, p) {
    stick(k, o, t, { f: 420 * p, gain: 0.6 });
    drum(k, o, t, { f: 140 * p, gain: 0.45, dur: 0.14, skin: 0.9 });
    [0.03, 0.075, 0.115, 0.15].forEach((d, i) => tone(k, o, t + d, { f: 560 * p, type: 'triangle', dur: 0.045, attack: 0.006, gain: 0.34 - i * 0.07 }));
  },
  drum(k, o, t, p) {
    drum(k, o, t, { f: 84 * p, gain: 0.85, dur: 0.7, skin: 0.9 });
    tone(k, o, t, { f: 620 * p, to: 380 * p, type: 'triangle', dur: 0.2, attack: 0.002, gain: 0.26 });
  },
  gong(k, o, t) {
    metal(k, o, t, { kind: 'gong', f: 176, gain: 0.26, dur: 3.4, attack: 0.02 });
    metal(k, o, t, { kind: 'gong', f: 177.6, gain: 0.16, dur: 3, attack: 0.12 });
    hiss(k, o, t, { path: [[0, 900], [0.5, 2600]], q: 0.6, dur: 1.2, attack: 0.05, gain: 0.12 });
  },
  flute(k, o, t) {
    flute(k, o, t, { midi: 76, gain: 0.28, dur: 0.42 });
    flute(k, o, t + 0.34, { midi: 81, from: 79, gain: 0.32, dur: 1.5 });
  },
  bell: (k, o, t) => metal(k, o, t, { f: 523, gain: 0.3, dur: 3 }),
  splash(k, o, t, p) {
    hiss(k, o, t, { type: 'lowpass', path: [[0, 4200 * p], [0.35, 600]], dur: 0.45, attack: 0.006, gain: 0.6 });
    [0.1, 0.19, 0.31].forEach((d, i) => tone(k, o, t + d, { f: (620 + i * 210) * p, to: (1150 + i * 260) * p, slide: 0.06, dur: 0.09, attack: 0.004, gain: 0.15 }));
  },
  heartbeat(k, o, t) {
    [[0, 0.8], [0.21, 0.55]].forEach(([d, g]) => {
      tone(k, o, t + d, { f: 105, to: 52, slide: 0.09, dur: 0.2, attack: 0.006, gain: g });
      tone(k, o, t + d, { f: 520, to: 300, slide: 0.08, type: 'triangle', dur: 0.15, attack: 0.008, gain: g * 0.45 });
    });
  },
  lamp(k, o, t) {
    hiss(k, o, t, { path: [[0, 700], [0.12, 2400], [0.4, 900]], q: 0.7, dur: 0.45, attack: 0.04, gain: 0.32 });
    [74, 81, 86].forEach((m, i) => tone(k, o, t + 0.08 + i * 0.07, { f: 440 * 2 ** ((m - 69) / 12), dur: 1.2, attack: 0.08, gain: 0.17 - i * 0.035 }));
  },
  seal(k, o, t) {
    drum(k, o, t, { f: 105, gain: 0.8, dur: 0.3, skin: 1 });
    stick(k, o, t, { f: 480, gain: 0.45 });
    metal(k, o, t + 0.03, { kind: 'gong', f: 220, gain: 0.12, dur: 1.8, attack: 0.02 });
  },
  win(k, o, t) {
    [62, 67, 69, 74, 79, 81].forEach((m, i) => pluck(k, o, t + i * 0.085, { midi: m, gain: 0.42, dur: 1.9 }));
    flute(k, o, t + 0.5, { midi: 86, from: 84, gain: 0.2, dur: 1.4 });
    drum(k, o, t, { f: 90, gain: 0.5, dur: 0.4 });
    drum(k, o, t + 0.51, { f: 90, gain: 0.65, dur: 0.6 });
  },
  lose(k, o, t) {
    [69, 67, 64, 62].forEach((m, i) => pluck(k, o, t + i * 0.24, { midi: m, gain: 0.45 - i * 0.04, dur: 1.8 }));
    fiddle(k, o, t + 0.7, { midi: 62, from: 64, gain: 0.13, dur: 1.5 });
  },
  wind: (k, o, t, p) => hiss(k, o, t, { path: [[0, 420 * p], [0.7, 1050 * p], [1.3, 560 * p], [2, 760 * p]], q: 2.2, dur: 2.2, attack: 0.6, gain: 0.95 }),
  qi(k, o, t, p) {
    [62, 69, 74].forEach((m, i) => tone(k, o, t + i * 0.05, { f: 440 * 2 ** ((m - 69.4) / 12) * p, to: 440 * 2 ** ((m - 69) / 12) * p, dur: 0.8, attack: 0.2, gain: 0.16 }));
    hiss(k, o, t, { path: [[0, 600], [0.5, 3000]], q: 1.8, dur: 0.65, attack: 0.3, gain: 0.2 });
  },
};

export const SFX_IDS = Object.keys(SOUNDS);
export function playSfx(kit, id, t, out = kit.sfx) {
  SOUNDS[id](kit, out, t, 0.96 + kit.random() * 0.08);
}
