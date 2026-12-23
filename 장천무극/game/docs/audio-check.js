// 귀 대신 수치로: OfflineAudioContext에 그려 무음·찢어짐·NaN·음정을 잰다. docs/audio-preview.html이 쓴다.
import { createKit, fiddle, flute, hz, pluck } from '../js/art/audio-kit.js';
import { SFX_IDS, playSfx } from '../js/art/audio-sfx.js';

const RATE = 44100;
const SMALL_SPEAKER_HZ = 400;
const db = (v) => (v > 0 ? Number((20 * Math.log10(v)).toFixed(1)) : -Infinity);

async function render(seconds, volume, paint) {
  const ctx = new OfflineAudioContext(1, Math.ceil(seconds * RATE), RATE);
  const kit = createKit(ctx, 11);
  kit.music.gain.value = kit.sfx.gain.value = volume;
  paint(kit);
  return (await ctx.startRendering()).getChannelData(0);
}

/** 작은 스피커 흉내: 낮은 소리를 두 번 깎는다. */
function thin(data) {
  const k = Math.exp((-2 * Math.PI * SMALL_SPEAKER_HZ) / RATE);
  let out = data;
  for (let pass = 0; pass < 2; pass += 1) {
    const next = new Float32Array(out.length);
    for (let i = 1; i < out.length; i += 1) next[i] = k * (next[i - 1] + out[i] - out[i - 1]);
    out = next;
  }
  return out;
}

function measure(data) {
  let peak = 0; let sum = 0; let bad = 0; let mean = 0;
  for (const v of data) { if (!Number.isFinite(v)) bad += 1; peak = Math.max(peak, Math.abs(v)); sum += v * v; mean += v; }
  const window = RATE / 20;
  let loud = 0; let quiet = 0; let longest = 0;
  for (let i = 0; i + window <= data.length; i += window) {
    let part = 0;
    for (let j = 0; j < window; j += 1) part += data[i + j] ** 2;
    const r = Math.sqrt(part / window);
    loud = Math.max(loud, r);
    quiet = r < 0.0015 ? quiet + 0.05 : 0;
    longest = Math.max(longest, quiet);
  }
  return { bad, peak: Number(peak.toFixed(3)), rms: db(Math.sqrt(sum / data.length)), loudest: db(loud), dc: Number((mean / data.length).toFixed(5)), quiet: Number(longest.toFixed(2)) };
}
const report = (id, data) => ({ id, ...measure(data), thin: measure(thin(data)).loudest });

export const checkSfx = (id, volume = 1) => render(4, volume, (kit) => playSfx(kit, id, 0.01)).then((d) => report(id, d));
/** 가장 시끄러운 때: 모든 효과음을 0.1초마다 */
export const checkWorst = () => render(8, 1, (kit) => {
  for (let i = 0; i < 70; i += 1) playSfx(kit, SFX_IDS[i % SFX_IDS.length], 0.1 + i * 0.1);
}).then((d) => report('최악', d));
export const checkMute = () => render(3, 0, (kit) => { playSfx(kit, 'gong', 0.1); }).then((d) => measure(d).peak);

/** 뜯고 불고 켠 소리의 실제 높이가 몇 센트 어긋나는가 */
export async function checkPitch(name, midi) {
  const play = { pluck, flute, fiddle }[name];
  const data = await render(1.6, 1, (kit) => play(kit, kit.sfx, 0, { midi, from: midi, dur: 1.5, gain: 0.3 }));
  const part = data.subarray(Math.round(RATE * 0.25), Math.round(RATE * 0.25) + 16384);
  const strength = (f) => {
    let re = 0; let im = 0;
    for (let i = 0; i < part.length; i += 1) {
      const w = (0.5 - 0.5 * Math.cos((2 * Math.PI * i) / part.length)) * part[i];
      re += w * Math.cos((2 * Math.PI * f * i) / RATE); im += w * Math.sin((2 * Math.PI * f * i) / RATE);
    }
    return re * re + im * im;
  };
  let best = 0; let top = -1;
  for (let c = -120; c <= 120; c += 4) { const s = strength(hz(midi + c / 100)); if (s > top) { top = s; best = c; } }
  return { name, midi, cents: best };
}
