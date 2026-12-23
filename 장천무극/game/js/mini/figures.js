// 놀이에만 나오는 그림자들: 말, 말 탄 사람, 갈대, 작은 무리.
import { INK, disc, shape, stroke, tint } from './draw.js';

const BODY = [[-46, -62], [-40, -72], [-20, -74], [4, -70], [22, -76], [36, -100], [46, -112], [50, -119], [54, -111],
  [70, -98], [72, -91], [66, -87], [54, -92], [48, -80], [42, -62], [34, -48], [10, -42], [-18, -42], [-38, -46]];
const LEGS = [[-38, 0], [-30, 0.5], [28, 0.25], [36, 0.75]];

function leg(ctx, x, phase, gait, color) {
  const a = Math.sin((gait + phase) * Math.PI * 2);
  const lift = Math.max(0, Math.cos((gait + phase) * Math.PI * 2));
  const knee = [x + a * 13, -26 - lift * 5];
  const hoof = [x + a * 25 - lift * 9, -1 - lift * 15];
  stroke(ctx, [[x, -50], knee], 9, color);
  stroke(ctx, [knee, hoof], 5, color);
}

/** 발끝이 (x,y). s=1이면 등 높이 74px. gait는 걸음 바퀴 수. */
export function horse(ctx, x, y, s, facing, gait, { color = INK.night, rim = null } = {}) {
  ctx.save();
  ctx.translate(x, y - Math.abs(Math.sin(gait * Math.PI * 2)) * 5 * s);
  ctx.scale(s * facing, s);
  LEGS.forEach(([lx, p]) => leg(ctx, lx, p, gait, color));
  shape(ctx, BODY, color);
  const sway = Math.sin(gait * Math.PI * 2) * 6;
  shape(ctx, [[-44, -70], [-62, -64 + sway], [-76, -40 + sway], [-60, -50 + sway], [-44, -58]], color);
  shape(ctx, [[22, -78], [34, -104], [44, -114], [32, -110 + sway * 0.4], [16, -92 + sway * 0.4]], color);
  if (rim) stroke(ctx, [[-40, -72], [-20, -74], [4, -70], [22, -76], [36, -100], [46, -113]], 1.6, rim);
  ctx.restore();
}

/** 말 위의 윗몸. 털모자(furHat)면 몽골 기병, 아니면 소백(붉은 끈 머리). */
export function riderTorso(ctx, x, y, s, facing, { color = INK.night, furHat = true, rim = null, lean = 0 } = {}) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s * facing, s);
  ctx.translate(0, -66);
  ctx.rotate(lean);
  shape(ctx, [[-14, 6], [-15, -22], [-9, -42], [9, -42], [14, -20], [16, 6], [20, 30], [11, 32], [2, 8]], color);
  disc(ctx, 1, -53, 9.5, color);
  if (furHat) {
    shape(ctx, [[-13, -55], [-9, -66], [1, -73], [11, -66], [14, -55]], color);
    stroke(ctx, [[-13, -56], [14, -56]], 5, color);
  } else {
    disc(ctx, -5, -63, 5, color);
    stroke(ctx, [[-7, -61], [-20, -57], [-32, -61]], 2.4, INK.blood);
    shape(ctx, [[-13, -34], [-34, -14], [-40, 8], [-22, 0], [-14, 4]], color);
  }
  if (rim) stroke(ctx, [[-14, -20], [-9, -42], [-8, -56], [0, -66]], 1.5, rim);
  ctx.restore();
}

/** 갈대 한 줄. 바람(wind)만큼 눕는다. */
export function reeds(ctx, w, baseY, height, step, seed, t, wind, color, headColor) {
  for (let x = -20; x < w + 20; x += step) {
    const r = Math.abs(Math.sin(x * 12.9898 + seed * 78.233) * 43758.5453) % 1;
    const tall = height * (0.6 + 0.5 * r);
    const bend = (wind * 0.26 + Math.sin(t * 1.6 + x * 0.02 + r * 3) * 0.05) * tall;
    const px = x + r * step;
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.2 + r * 1.4;
    ctx.beginPath();
    ctx.moveTo(px, baseY);
    ctx.quadraticCurveTo(px + bend * 0.25, baseY - tall * 0.6, px + bend, baseY - tall);
    ctx.stroke();
    if (r > 0.3) {
      ctx.save();
      ctx.translate(px + bend, baseY - tall);
      ctx.rotate(0.35 + wind * 0.5);
      ctx.fillStyle = headColor;
      ctx.beginPath();
      ctx.ellipse(0, -4, 2.2, 9, 0, 0, 7);
      ctx.fill();
      ctx.restore();
    }
  }
}

const FOLK = [[0, 1, 0], [15, 0.82, 1], [29, 0.95, 2], [42, 0.6, 0], [56, 1, 1], [71, 0.88, 2], [85, 0.62, 1], [98, 0.96, 0]];
/** 짐을 이고 아이를 업고 걷는 피난 행렬. n은 남은 사람 수. */
export function folk(ctx, x, y, s, t, n, color) {
  FOLK.slice(0, n).forEach(([dx, tall, load], i) => {
    const px = x + dx * s;
    const py = y - Math.abs(Math.sin(t * 5 + i * 1.7)) * 1.6 * s;
    const k = s * tall;
    shape(ctx, [[px - 5 * k, py], [px - 4 * k, py - 20 * k], [px + 4 * k, py - 20 * k], [px + 6 * k, py]], color);
    disc(ctx, px + k, py - 24 * k, 4 * k, color);
    if (load === 1) disc(ctx, px - 6 * k, py - 17 * k, 4.6 * k, color);
    if (load === 2) shape(ctx, [[px - 8 * k, py - 29 * k], [px + 9 * k, py - 29 * k], [px + 7 * k, py - 36 * k], [px - 6 * k, py - 36 * k]], color);
  });
}

export function arrowShape(ctx, x, y, angle, len, alpha = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  stroke(ctx, [[-len, 0], [0, 0]], Math.max(1, len / 26), tint(INK.gold, alpha));
  shape(ctx, [[len * 0.14, 0], [-len * 0.06, -len * 0.05], [-len * 0.06, len * 0.05]], tint(INK.paper, alpha));
  shape(ctx, [[-len, 0], [-len * 1.08, -len * 0.07], [-len * 0.84, 0], [-len * 1.08, len * 0.07]], tint(INK.mist, alpha));
  ctx.restore();
}
