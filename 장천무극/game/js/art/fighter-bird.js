// 신조: 사람보다 큰 늙은 새. 사람과 같은 뼈대를 쓰되 손은 날개 끝, 골반은 몸통이다.
import { mix } from './fighter-poses.js';
import { blob, disc, limb, poly, ribbon, track } from './fighter-body.js';

const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k];
const lerp = (a, b, k) => [mix(a[0], b[0], k), mix(a[1], b[1], k)];
const part = (path, fill, extra) => ({ path, fill, ...extra });
const rod = (path, line, width, extra) => ({ path, line, width, ...extra });

function wing(root, elbow, hand, tone, lag, sway, droop = 1) {
  const spread = Math.hypot(hand[0] - root[0], hand[1] - root[1]) / 64; const tip = add(root, [hand[0] - root[0], hand[1] - root[1]], 1.5);
  const wrist = add(lerp(elbow, tip, 0.35), [0, -4]); const out = [];
  for (let i = 6; i >= 0; i -= 1) { // 늙은 깃: 하나는 빠져 있다
    if (i === 3) continue;
    const from = lerp(root, tip, 0.18 + i * 0.11); const reach = mix(26, 44, spread) * (0.75 + i * 0.07);
    const out1 = [tip[0] - root[0], tip[1] - root[1]]; const d = Math.hypot(...out1) || 1; const a = [out1[0] / d, out1[1] / d];
    const end = add(add(from, a, reach * (0.35 + i * 0.09)), [lag[0] * 0.8 + sway, reach * (0.95 - i * 0.06) * droop + lag[1] * 0.4]);
    out.push(part(ribbon(from, end, 8, 3, 3), i % 2 ? tone[0] : tone[1]));
  }
  out.push(part(blob([add(root, [-6, -8]), wrist, tip, add(tip, [0, 5]), add(lerp(root, tip, 0.55), [0, 15]), add(root, [2, 20])]), tone[2]));
  return out;
}

// 쓰러지면 몸이 두꺼운 만큼 띄우고, 날개는 땅 위에 눕힌다
const lay = (j) => { const up = (y) => (q) => [q[0], Math.min(-y, q[1] - 16)]; const [body, tip] = [up(16), up(14)]; return { ...j, hip: body(j.hip), chest: body(j.chest), skull: body(j.skull), elbow: tip(j.elbow), hand: tip(j.hand), elbowFar: tip(j.elbowFar), handFar: tip(j.handFar), knee: tip(j.knee), foot: tip(j.foot), kneeFar: tip(j.kneeFar), footFar: tip(j.footFar) }; };

export function dressBird(bones, { lag, time, pose }) {
  const fallen = pose === 'down'; const j = fallen ? lay(bones) : bones; const droop = fallen ? 0.12 : 1; const sway = Math.sin(time * 2.2) * 2;
  const f = [Math.cos(j.lean), Math.sin(j.lean)]; const u = [f[1], -f[0]]; const b = (x, y) => add(add(j.hip, f, x), u, y);
  const beakUp = Math.sin(time * 1.6) * 0.04 + j.headAngle * 0.55; const skull = add(add(j.skull, f, 10), u, 4);
  const hc = Math.cos(beakUp); const hs = Math.sin(beakUp); const q = (x, y) => [skull[0] + x * hc + y * hs, skull[1] + x * hs - y * hc];
  const dark = ['#3b3b48', '#33333f', '#45444f']; const light = ['#5b5964', '#4a4954', '#6d6a72']; const out = [];
  out.push(...wing(b(4, 48), j.elbowFar, j.handFar, dark, lag.hand, sway, droop));
  [-8, 0, 8].forEach((x, i) => out.push(part(ribbon(b(-20, 4), fallen ? b(-14 + x * 0.5, -58 - i * 5) : add(b(-54 - i * 4, -22 + x), lag.hem), 7, 4, 4), i % 2 ? '#3b3b48' : '#4a4954')));
  [[j.kneeFar, j.footFar, '#8a6a34'], [j.knee, j.foot, '#b98c44']].forEach(([knee, foot, tone]) => {
    const hock = add(lerp(knee, foot, 0.35), [-6, 0]);
    out.push(part(limb(j.hip, lerp(knee, hock, 0.4), 15, 7), '#4a4954'), rod(track([lerp(knee, hock, 0.4), hock, foot]), tone, 5.4));
    if (!fallen) out.push(...[[17, 0], [11, -1], [-9, 0]].map(([x]) => rod(track([add(foot, [0, -3]), add(foot, [x, -1])]), tone, 3.6)));
  });
  out.push(part(blob([b(-26, 2), b(-14, -16), b(12, -14), b(26, 10), b(24, 40), b(10, 58), b(-10, 54), b(-24, 30)]), '#4a4954'));
  [[8, 6], [-6, 2], [14, 22], [0, 20], [8, 36]].forEach(([x, y]) => out.push(part(blob([b(x - 7, y + 5), b(x + 7, y + 5), b(x + 4, y - 8), b(x - 4, y - 8)]), '#6d6a72', { flat: 1 })));
  out.push(part(ribbon(b(4, 44), q(-6, -2), 14, 8.5, -7), '#7a6a66'));
  for (let i = 0; i < 5; i += 1) out.push(part(ribbon(b(-8 + i * 6, 56), add(b(-10 + i * 7, 36 - (i % 2) * 6), lag.hem, 0.3), 4.4, 1.4, 1), i % 2 ? '#8c8990' : '#6d6a72'));
  out.push(part(blob([q(-13, 0), q(-11, 11), q(2, 14), q(12, 8), q(12, -5), q(2, -11), q(-9, -9)]), '#7a6a66'));
  out.push(part(blob([q(-9, 10), q(-7, 21), q(1, 20), q(5, 24), q(8, 14), q(3, 11)]), '#a3483c'));
  out.push(part(poly([q(9, 10), q(24, 7), q(33, -4), q(33, -17), q(28, -9), q(18, -6), q(9, -7)]), '#d0a350'), rod(track([q(10, 0), q(24, 0), q(30, -7)]), '#4a2f18', 1.3, { flat: 1 }));
  out.push(part(disc(q(5, 4), 3.4), '#f0b848', { flat: 1 }), part(disc(q(5.8, 4), 1.8), '#0a0810', { flat: 1 }), part(ribbon(q(-1, 9), q(11, 7), 1.5, 1), '#2c242a', { flat: 1 }));
  out.push(...wing(b(-8, 46), j.elbow, j.hand, light, lag.hand, sway, droop));
  if (j.fan > 0.4) out.push(...[-0.4, 0, 0.4].map((a) => rod(track([add(j.hand, [Math.cos(a - 2.2), Math.sin(a - 2.2)], 34), add(j.hand, [Math.cos(a - 2.2), Math.sin(a - 2.2)], 62)]), '#e8eeff', 2.6)));
  return out;
}
