// 결투 그림의 몸짓. 오른쪽(+x)을 보는 키 180 몸 하나의 기준점이며, 발바닥이 y=0이다. 순수 함수.
// p 골반, lean 몸통 기울기, head 고개, m/o 주된 손과 다른 손, nf/ff 가까운 발과 먼 발,
// eb/eo 두 팔꿈치가 굽는 쪽과 정도, wa 무기 각(0=앞, 음수=위), rot 골반을 축으로 한 온몸 회전, fan 침 부채, bow 활, pull 시위를 당긴 정도
const sin = Math.sin; const cos = Math.cos;
const clamp01 = (n) => Math.min(1, Math.max(0, n));
export const smooth = (n) => { const k = clamp01(n); return k * k * (3 - 2 * k); };
export const mix = (a, b, k) => a + (b - a) * k;
const at = (a, b, k) => [mix(a[0], b[0], k), mix(a[1], b[1], k)];

const BASE = { p: [0, -89], lean: 0.03, head: 0, m: [9, -84], o: [14, -87], nf: [-10, 0], ff: [10, 0], wa: 0.95, rot: 0, fan: 0, bow: 0, pull: 0, eb: 1, eo: 1 };
const pose = (patch) => ({ ...BASE, ...patch });

/** 치기: 바로 앞의 몸짓(via)을 이어받아 끝낸다 */
const STRIKES = {
  thrust: () => pose({ p: [20, -68], lean: 0.44, head: -0.3, m: [106, -122], o: [-22, -118], nf: [-44, 0], ff: [46, 0], wa: 0.02 }),
  sweep: (t) => { const k = smooth(t / 0.13); const a = mix(2.9, -0.35, k); return pose({ p: [mix(4, 14, k), -66], lean: mix(0.7, 0.3, k), head: -0.25, m: [34 + cos(a) * 58, -108 + sin(a) * 40], o: [-20, -112], nf: [-42, 0], ff: [42, 0], wa: a }); },
  palm: (t) => { const k = smooth(t / 0.1); return pose({ p: [18, -66], lean: 0.5, head: -0.35, m: [mix(40, 104, k), mix(-190, -116, k)], o: [mix(50, 98, k), mix(-186, -92, k)], nf: [-46, 0], ff: [44, 0], wa: -0.5 }); },
  pull: (t) => { const k = smooth(t / 0.16); return pose({ p: [mix(8, -20, k), -62], lean: mix(0.3, -0.34, k), head: 0.12, m: [mix(74, 2, k), mix(-126, -112, k)], o: [mix(70, 14, k), mix(-98, -92, k)], nf: [-50, 0], ff: [24, 0], wa: -1.2 }); },
  dart: () => pose({ p: [10, -64], lean: 0.5, head: -0.35, m: [92, -118], o: [-26, -92], nf: [-46, 0], ff: [36, 0], wa: 0.1 }),
};

const POSE = {
  idle: (t) => { const b = sin(t * 1.9); return pose({ p: [0, -88.6 + b * 0.6], m: [9, -84 + b], o: [14, -87 + b], lean: 0.03 + b * 0.008 }); },
  ready: (t) => { const b = sin(t * 3); return pose({ p: [-4, -79 + b], lean: 0.14, m: [30, -104 + b * 1.4], o: [46, -122 - b * 1.4], nf: [-29, 0], ff: [23, 0], wa: -0.55 + b * 0.03 }); },
  // 다섯 신호. 찌르기=긴 가로선, 쓸기=낮게 숙이고 뒤로 늘인 무기, 장=외발로 선 높은 Y, 당기기=주저앉아 벌린 아가리, 침=무릎 꿇고 뒤로 든 부채
  windup_thrust: (t) => { const s = sin(t * 9) * 0.8; return pose({ p: [-20, -70], lean: -0.14, head: 0.1, m: [-52 + s, -108], o: [44, -132], nf: [-54, 0], ff: [26, 0], wa: -0.02 }); },
  windup_sweep: (t) => { const s = sin(t * 8) * 1.2; return pose({ p: [4, -62], lean: 0.92, head: -0.62, m: [-14 + s, -56], o: [16, -72], nf: [-40, 0], ff: [40, 0], wa: 2.92 }); },
  windup_palm: (t) => { const s = sin(t * 8); return pose({ p: [-2, -91], lean: -0.1, head: -0.12, m: [-44, -190 + s], o: [36, -196 - s], nf: [-4, 0], ff: [16, -46], wa: -2, eb: -0.6 }); },
  windup_pull: (t) => { const s = sin(t * 11) * 1.4; return pose({ p: [-22, -48], lean: -0.5, head: 0.4, m: [20 + s, -146], o: [28 + s, -58], nf: [-58, 0], ff: [26, 0], wa: -0.95 }); },
  windup_dart: (t) => { const s = sin(t * 9); return pose({ p: [-8, -44], lean: 0.3, head: -0.2, m: [-46, -128 + s], o: [40, -72], nf: [-46, -3], ff: [22, 0], wa: -2.3, fan: 1 }); },
  dodge: () => pose({ p: [-24, -72], lean: -0.62, head: 0.42, m: [-46, -78], o: [2, -124], nf: [-52, 0], ff: [18, 0], wa: -2.4 }),
  receive: (t) => { const a = t * 2.2; return pose({ p: [-6, -68], lean: -0.02, m: [44 + cos(a) * 5, -92 + sin(a) * 4], o: [46 - cos(a) * 5, -134 - sin(a) * 4], nf: [-36, 0], ff: [28, 0], wa: -1.35 }); },
  turn: (t) => { const a = t * 4.4; return pose({ p: [sin(a) * 4, -76], lean: 0.08 + sin(a) * 0.1, m: [10 + cos(a) * 50, -116 + sin(a) * 34], o: [10 - cos(a) * 50, -116 - sin(a) * 34], nf: [-28, 0], ff: [26, 0], wa: a, eb: cos(a), eo: -cos(a) }); },
  sky: (t) => { const b = sin(t * 1.4); return pose({ p: [0, -92], lean: -0.06, head: -0.22, m: [-58, -160 + b * 2], o: [62, -164 + b * 2], nf: [-6, 0], ff: [7, 0], wa: 1.5, eb: -0.35, eo: 0.6 }); },
  hurt: (t) => { const k = smooth((t - 0.16) / 0.3); return pose({ p: [mix(-20, -8, k), mix(-78, -70, k)], lean: mix(-0.5, 0.42, k), head: mix(0.5, 0.3, k), m: at([-50, -136], [18, -96], k), o: at([14, -150], [28, -62], k), nf: [-40, 0], ff: [18, 0], wa: mix(-2.2, 1.1, k) }); },
  down: () => pose({ p: [0, -11], lean: 0.02, head: 0.05, m: [-6, 46], o: [-10, -88], nf: [-4, 76], ff: [12, 66], rot: -1.54, wa: 1.5 }),
  bow_draw: (t) => { const k = smooth(t / 0.55); return pose({ p: [-2, -87], lean: -0.07, m: [mix(50, -12, k), -142], o: [66, -141], nf: [-22, 0], ff: [22, 0], bow: 1, pull: k }); },
  bow_loose: (t) => { const k = smooth(t / 0.12); return pose({ p: [-2, -87], lean: -0.1, m: [mix(-12, -52, k), mix(-142, -128, k)], o: [67, -139], nf: [-22, 0], ff: [22, 0], bow: 1, eb: 0.2 }); },
  run: (t) => {
    const a = t * 13; const foot = (q) => [cos(q) * 38 - 6, Math.min(0, sin(q)) * 30];
    return pose({ p: [0, -82 - Math.abs(sin(a)) * 5], lean: 0.42, head: -0.28, nf: foot(a), ff: foot(a + Math.PI), m: [22 + cos(a + Math.PI) * 30, -104 - cos(a) * 6], o: [26 + cos(a) * 30, -104 + cos(a) * 6], wa: 2.7 });
  },
  ride: (t) => { const b = Math.abs(sin(t * 7)) * 3; return pose({ p: [0, -80 - b], lean: 0.2, head: -0.12, nf: [16, -30], ff: [24, -32], m: [40, -104 - b], o: [44, -108 - b], wa: 2.6 }); },
  wrestle: (t) => { const s = sin(t * 2.3); return pose({ p: [-12 + s * 2, -72], lean: 0.74, head: -0.42, m: [68 + s * 2, -100], o: [66 - s, -122], nf: [-48, 0], ff: [18, 0] }); },
  swim: (t) => { const a = t * 2.6; const k = 0.5 + 0.5 * sin(a); const g = 0.5 + 0.5 * sin(a - 0.9); return pose({ p: [0, -92 + sin(a) * 2], lean: 0, head: -0.5, m: [mix(4, 34, k), mix(-206, -128, k)], o: [mix(-2, -32, k), mix(-206, -132, k)], nf: [mix(-6, -24, g), mix(-2, -28, g)], ff: [mix(6, 26, g), mix(-2, -26, g)], rot: 1.3 }); },
};
export const POSES = [...Object.keys(POSE)];
POSES.splice(POSES.indexOf('dodge'), 0, 'strike');

// 소백의 기 모으기는 두 손을 가슴 앞에 모은다(결투 화면이 그 자리에 빛을 그린다)
const gather = (t) => { const s = sin(t * 7); return pose({ p: [-14, -66], lean: -0.04, m: [28, -92 + s], o: [30, -116 - s], nf: [-46, 0], ff: [26, 0] }); };

/** 한 몸짓의 기준점. via는 바로 앞의 준비 동작, style은 맨손/무기 */
export function keysOf(poseId, t, { via = null, who = '', armed = false } = {}) {
  if (poseId === 'strike') return STRIKES[via ?? (armed ? 'thrust' : 'palm')](t);
  if (poseId === 'windup_palm' && who === 'sobaek') return gather(t);
  return (POSE[poseId] ?? POSE.idle)(t);
}

export function mixKeys(a, b, k) {
  if (k >= 1) return b;
  if (k <= 0) return a;
  return Object.fromEntries(Object.keys(b).map((key) => [key, Array.isArray(b[key]) ? at(a[key], b[key], k) : mix(a[key], b[key], k)]));
}

const BLEND = { strike: 0.06, hurt: 0.08, dodge: 0.09, down: 0.5, sky: 0.3, idle: 0.24, bow_loose: 0.05 };
export const blendTime = (poseId) => BLEND[poseId] ?? 0.16;

/* ---------- 뼈대 ---------- */
const LEG = 46.5; const ARM = 32; const TORSO = 54;
/** 두 마디 관절. bend의 부호가 굽는 쪽이다. 닿지 않으면 끝을 당긴다. */
export function joint(a, c, len, bend) {
  let dx = c[0] - a[0]; let dy = c[1] - a[1]; const d = Math.hypot(dx, dy) || 0.001;
  const r = Math.min(d, len * 2 - 0.2); dx /= d; dy /= d;
  const h = Math.sqrt(Math.max(0, len * len - (r * r) / 4)) * bend;
  return { mid: [a[0] + dx * (r / 2) - dy * h, a[1] + dy * (r / 2) + dx * h], end: [a[0] + dx * r, a[1] + dy * r] };
}

/** 기준점 → 모든 관절의 자리 */
export function skeleton(k) {
  const spin = (q) => { const c = cos(k.rot); const s = sin(k.rot); const x = q[0] - k.p[0]; const y = q[1] - k.p[1]; return [k.p[0] + x * c - y * s, k.p[1] + x * s + y * c]; };
  const up = [sin(k.lean), -cos(k.lean)]; const fwd = [cos(k.lean), sin(k.lean)];
  const chest = [k.p[0] + up[0] * TORSO, k.p[1] + up[1] * TORSO];
  const nod = k.lean * 0.75 + k.head; const headUp = [sin(nod), -cos(nod)];
  const neck = [chest[0] + up[0] * 5, chest[1] + up[1] * 5];
  const skull = [neck[0] + headUp[0] * 17, neck[1] + headUp[1] * 17];
  const near = [chest[0] - fwd[0] * 5, chest[1] - fwd[1] * 5 + 3]; const far = [chest[0] + fwd[0] * 6, chest[1] + fwd[1] * 6 + 2];
  const arm = joint(near, k.m, ARM, k.eb); const armFar = joint(far, k.o, ARM, k.eo);
  const leg = joint([k.p[0] - 3, k.p[1]], k.nf, LEG, -1); const legFar = joint([k.p[0] + 4, k.p[1]], k.ff, LEG, -1);
  return {
    hip: k.p, chest: spin(chest), neck: spin(neck), skull: spin(skull), headAngle: nod + k.rot, lean: k.lean + k.rot, rot: k.rot,
    shoulder: spin(near), elbow: spin(arm.mid), hand: spin(arm.end), shoulderFar: spin(far), elbowFar: spin(armFar.mid), handFar: spin(armFar.end),
    knee: spin(leg.mid), foot: spin(leg.end), kneeFar: spin(legFar.mid), footFar: spin(legFar.end),
    weapon: k.wa + k.rot, fan: k.fan, bow: k.bow, pull: k.pull,
  };
}
