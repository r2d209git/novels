// 소리의 뼈대: 갈래(음악·효과음) → 울림 → 고르개 → 부드러운 천장. 악기는 모두 그 자리에서 합성한다.
const CEILING_FROM = 0.6;
const CEILING_ROOM = 0.36;
const ROOM_SECONDS = 1.5;
const STRING_SECONDS = 2.4;
const STRING_STEP = 3; // 반음 셋마다 줄 하나를 만들고 사이는 속도로 맞춘다
const SILENT = 0.0001;

export const hz = (midi) => 440 * 2 ** ((midi - 69) / 12);

export function createRandom(seed = 1) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), a | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function makeBuffer(ctx, seconds, fill) {
  const buffer = ctx.createBuffer(1, Math.ceil(seconds * ctx.sampleRate), ctx.sampleRate);
  fill(buffer.getChannelData(0), ctx.sampleRate);
  return buffer;
}

/** 0은 정확히 0으로, 큰 소리는 0.96 아래로 눕힌다. 앞에서 반으로 줄여 넣으므로 2배까지 받는다. */
export function ceilingCurve(points = 2049) {
  const mid = (points - 1) / 2;
  return Float32Array.from({ length: points }, (_, i) => {
    const x = ((i - mid) / mid) * 2;
    const size = Math.abs(x);
    if (size <= CEILING_FROM) return x;
    return Math.sign(x) * (CEILING_FROM + CEILING_ROOM * Math.tanh((size - CEILING_FROM) / CEILING_ROOM));
  });
}

function createOutput(ctx) {
  const squeeze = ctx.createDynamicsCompressor();
  squeeze.threshold.value = -16;
  squeeze.knee.value = 14;
  squeeze.ratio.value = 4;
  squeeze.attack.value = 0.004;
  squeeze.release.value = 0.2;
  const half = ctx.createGain();
  half.gain.value = 0.5;
  const ceiling = ctx.createWaveShaper();
  ceiling.curve = ceilingCurve();
  const gate = ctx.createGain();
  squeeze.connect(half).connect(ceiling).connect(gate).connect(ctx.destination);
  return { squeeze, gate };
}

export function createKit(ctx, seed = 1) {
  const random = createRandom(seed);
  const { squeeze, gate } = createOutput(ctx);
  const room = ctx.createConvolver();
  room.buffer = makeBuffer(ctx, ROOM_SECONDS, (data, rate) => {
    for (let i = 0; i < data.length; i += 1) data[i] = (random() * 2 - 1) * Math.exp((-i / rate) * 4.2);
  });
  room.connect(squeeze);
  const bus = (wet) => {
    const gain = ctx.createGain();
    const send = ctx.createGain();
    send.gain.value = wet;
    gain.connect(squeeze);
    gain.connect(send).connect(room);
    return gain;
  };
  const noise = makeBuffer(ctx, 2, (data) => { for (let i = 0; i < data.length; i += 1) data[i] = random() * 2 - 1; });
  return { ctx, random, gate, music: bus(0.34), sfx: bus(0.16), noise, strings: new Map() };
}

/** 뜯는 줄(카플러스-스트롱). 부드러운 손끝이면 bright가 작다. */
function stringBuffer(kit, midi) {
  if (kit.strings.has(midi)) return kit.strings.get(midi);
  const { ctx, random } = kit;
  const period = Math.max(2, Math.round(ctx.sampleRate / hz(midi) - 0.5));
  const buffer = makeBuffer(ctx, STRING_SECONDS, (data) => {
    let soft = 0;
    let sum = 0;
    for (let i = 0; i < period; i += 1) { soft += 0.55 * (random() * 2 - 1 - soft); data[i] = soft; sum += soft; }
    for (let i = 0; i < period; i += 1) data[i] -= sum / period;
    const keep = 0.9985 - 0.0012 * Math.max(0, (60 - midi) / 24);
    for (let i = period; i < data.length; i += 1) data[i] = keep * 0.5 * (data[i - period] + data[i - period - 1 < 0 ? 0 : i - period - 1]);
    let peak = 0;
    for (const v of data) peak = Math.max(peak, Math.abs(v));
    const tail = Math.round(data.length * 0.15);
    for (let i = 0; i < data.length; i += 1) data[i] = (data[i] / (peak || 1)) * Math.min(1, (data.length - i) / tail);
  });
  const made = { buffer, tuned: ctx.sampleRate / (period + 0.5) };
  kit.strings.set(midi, made);
  return made;
}

function shapeGain(kit, out, t, { gain, attack, dur, hold = 0 }) {
  const node = kit.ctx.createGain();
  const g = node.gain;
  g.setValueAtTime(0, t);
  g.linearRampToValueAtTime(gain, t + attack);
  if (hold) g.setValueAtTime(gain, t + attack + hold);
  g.exponentialRampToValueAtTime(SILENT, t + dur);
  g.linearRampToValueAtTime(0, t + dur + 0.02);
  node.connect(out);
  return node;
}

function run(source, t, dur) {
  source.start(t);
  source.stop(t + dur + 0.03);
}

function filterOf(kit, { type = 'lowpass', f = 2000, q = 0.7 }) {
  const node = kit.ctx.createBiquadFilter();
  node.type = type;
  node.frequency.value = f;
  node.Q.value = q;
  return node;
}

export function tone(kit, out, t, { f, to = f, slide = 0, type = 'sine', dur = 0.2, attack = 0.004, hold = 0, gain = 0.3, cut = 0 }) {
  const osc = kit.ctx.createOscillator();
  osc.type = type;
  osc.frequency.setValueAtTime(f, t);
  if (to !== f) osc.frequency.exponentialRampToValueAtTime(to, t + (slide || dur));
  const env = shapeGain(kit, out, t, { gain, attack, dur, hold });
  if (cut) osc.connect(filterOf(kit, { f: cut })).connect(env); else osc.connect(env);
  run(osc, t, dur);
  return osc;
}

/** path: [[초, 헤르츠], …] 를 따라 색이 변하는 바람 소리 */
export function hiss(kit, out, t, { type = 'bandpass', path = [[0, 1000]], q = 0.8, dur = 0.2, attack = 0.005, hold = 0, gain = 0.3 }) {
  const source = kit.ctx.createBufferSource();
  source.buffer = kit.noise;
  source.loop = true;
  const filter = filterOf(kit, { type, f: path[0][1], q });
  path.forEach(([at, f], i) => (i ? filter.frequency.exponentialRampToValueAtTime(f, t + at) : filter.frequency.setValueAtTime(f, t)));
  source.connect(filter).connect(shapeGain(kit, out, t, { gain, attack, dur, hold }));
  source.start(t, kit.random() * 1.5);
  source.stop(t + dur + 0.03);
}

export function pluck(kit, out, t, { midi, gain = 0.4, dur = 2.2, bend = 0, cut = 5200 }) {
  const base = Math.round(midi / STRING_STEP) * STRING_STEP;
  const { buffer, tuned } = stringBuffer(kit, base);
  const source = kit.ctx.createBufferSource();
  source.buffer = buffer;
  const rate = hz(midi) / tuned;
  const length = Math.min(dur, STRING_SECONDS / (rate * 1.02) - 0.05);
  source.playbackRate.setValueAtTime(rate, t);
  if (bend) { // 농현: 뜯은 뒤 줄을 눌러 올렸다 놓는다
    source.playbackRate.setValueAtTime(rate, t + 0.09);
    source.playbackRate.linearRampToValueAtTime(rate * 2 ** (bend / 12), t + 0.2);
    source.playbackRate.linearRampToValueAtTime(rate, t + 0.38);
  }
  source.connect(filterOf(kit, { f: cut })).connect(shapeGain(kit, out, t, { gain, attack: 0.002, dur: length, hold: length * 0.3 }));
  run(source, t, length);
}

function vibrato(kit, osc, t, dur, f, depth, speed) {
  const lfo = kit.ctx.createOscillator();
  lfo.frequency.value = speed;
  const amount = kit.ctx.createGain();
  amount.gain.setValueAtTime(0, t);
  amount.gain.linearRampToValueAtTime(0, t + Math.min(0.25, dur * 0.3));
  amount.gain.linearRampToValueAtTime(f * depth, t + Math.min(0.7, dur * 0.7));
  lfo.connect(amount).connect(osc.frequency);
  run(lfo, t, dur);
}

/** 피리: 둥근 소리 둘에 숨소리를 섞는다. 앞 음(from)에서 미끄러져 든다. */
export function flute(kit, out, t, { midi, from = midi - 1, gain = 0.2, dur = 1 }) {
  const f = hz(midi);
  const attack = Math.min(0.09, dur * 0.25);
  const hold = Math.max(0, dur * 0.55 - attack);
  [['triangle', 1, 1], ['sine', 2, 0.28]].forEach(([type, times, share]) => {
    const osc = tone(kit, out, t, { f: hz(from) * times, to: f * times, slide: 0.07, type, dur, attack, hold, gain: gain * share });
    vibrato(kit, osc, t, dur, f * times, 0.009, 5.2);
  });
  hiss(kit, out, t, { path: [[0, f * 2]], q: 2.5, dur, attack: 0.03, hold: hold * 0.5, gain: gain * 0.3 });
}

/** 해금·마두금: 활로 문지르는 줄 */
export function fiddle(kit, out, t, { midi, from = midi, gain = 0.16, dur = 1.2, body = 900 }) {
  const f = hz(midi);
  const attack = Math.min(0.16, dur * 0.3);
  const hold = Math.max(0, dur * 0.6 - attack);
  const nose = filterOf(kit, { type: 'peaking', f: body * 1.9, q: 1.2 });
  nose.gain.value = 7;
  const lid = filterOf(kit, { f: 3000 });
  nose.connect(lid).connect(out);
  [0.9985, 1.0015].forEach((off) => {
    const osc = tone(kit, nose, t, { f: hz(from) * off, to: f * off, slide: 0.12, type: 'sawtooth', dur, attack, hold, gain: gain * 0.5 });
    vibrato(kit, osc, t, dur, f, 0.008, 5.6);
  });
}

/** 북: 낮은 몸통에 가죽 소리를 얹어 작은 스피커에서도 들리게 한다. */
export function drum(kit, out, t, { f = 90, gain = 0.6, dur = 0.4, skin = 0.5 }) {
  tone(kit, out, t, { f: f * 1.9, to: f, slide: 0.07, dur, attack: 0.002, gain });
  tone(kit, out, t, { f: f * 4.2, to: f * 2.6, slide: 0.05, type: 'triangle', dur: dur * 0.45, attack: 0.002, gain: gain * skin * 0.8 });
  hiss(kit, out, t, { type: 'lowpass', path: [[0, 2600], [0.05, 500]], dur: 0.07, attack: 0.001, gain: gain * skin });
}

/** 장구채·딱따기 */
export function stick(kit, out, t, { f = 900, gain = 0.25 }) {
  tone(kit, out, t, { f, to: f * 0.8, type: 'triangle', dur: 0.06, attack: 0.001, gain });
  hiss(kit, out, t, { path: [[0, f * 3]], q: 1.4, dur: 0.035, attack: 0.001, gain: gain * 0.6 });
}

const METAL = { bell: [[1, 1, 1], [2.01, 0.55, 0.8], [2.74, 0.34, 0.55], [4.1, 0.2, 0.35], [5.4, 0.1, 0.2]],
  gong: [[1, 1, 1], [1.47, 0.7, 0.9], [2.09, 0.6, 0.75], [2.56, 0.42, 0.6], [3.38, 0.34, 0.5], [4.6, 0.2, 0.35]] };
export function metal(kit, out, t, { kind = 'bell', f = 520, gain = 0.3, dur = 2.6, attack = 0.003 }) {
  METAL[kind].forEach(([times, share, life]) => tone(kit, out, t, { f: f * times, dur: dur * life, attack, gain: gain * share }));
}
