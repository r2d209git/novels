// 곡 짓기. 다섯 음으로 된 짧은 가락을 이어 붙이되, 자리·높이·쉼을 매번 바꾼다.
// 여기서는 음표만 만든다(소리 없음): {v 악기, at 박, dur 박, m 음높이, g 세기}
import { createRandom, drum, fiddle, flute, metal, pluck, stick } from './audio-kit.js';

const PYEONG = [0, 2, 5, 7, 9]; // 평조: 맑고 너그럽다
const GYEMYEON = [0, 3, 5, 7, 10]; // 계면조: 슬프다
const GUNG = [0, 2, 4, 7, 9]; // 궁조: 환하다

// 가락 한 도막은 두 마디. [박, 음계 자리, 길이(박)]
const CALM = [
  [[0, 5, 1.5], [1.5, 7, 0.5], [2, 6, 2], [4.5, 4, 0.5], [5, 5, 2.5]],
  [[0, 7, 2], [2, 8, 1], [3, 7, 1], [4, 5, 3]],
  [[1, 4, 1], [2, 5, 1], [3, 7, 2], [5, 6, 0.5], [5.5, 5, 2]],
  [[0, 9, 1.5], [1.5, 8, 0.5], [2, 7, 1.5], [4, 5, 1], [5, 4, 2.5]],
  [[0.5, 5, 0.5], [1, 6, 0.5], [1.5, 7, 2.5], [5, 5, 2.5]],
];
const WALK = [
  [[0, 5, 1], [1, 7, 0.5], [1.5, 8, 0.5], [2, 7, 1], [3, 5, 1], [4, 6, 1], [5, 5, 0.5], [5.5, 4, 0.5], [6, 5, 1.5]],
  [[0, 8, 1], [1, 9, 0.5], [1.5, 8, 0.5], [2, 7, 1.5], [4, 7, 0.5], [4.5, 8, 0.5], [5, 7, 0.5], [5.5, 5, 0.5], [6, 5, 1.5]],
  [[0, 5, 0.5], [0.5, 5, 0.5], [1, 7, 1], [2, 9, 1.5], [4, 8, 1], [5, 7, 1], [6, 7, 1.5]],
  [[1, 4, 0.5], [1.5, 5, 0.5], [2, 6, 1], [3, 7, 1], [4, 5, 1.5], [6, 4, 1.5]],
];
const FIGHT = [
  [[0, 5, 0.5], [0.5, 5, 0.5], [1, 7, 0.5], [1.5, 8, 1], [3, 7, 0.5], [3.5, 5, 0.5], [4, 6, 1], [5.5, 5, 0.5], [6, 5, 1]],
  [[0, 10, 1.5], [2, 9, 0.5], [2.5, 8, 0.5], [3, 7, 1], [4, 8, 1.5], [6, 7, 0.5], [6.5, 5, 1]],
  [[0.5, 5, 0.5], [1, 6, 0.5], [1.5, 7, 0.5], [2, 8, 1.5], [4.5, 7, 0.5], [5, 6, 0.5], [5.5, 5, 0.5], [6, 4, 1.5]],
];
const LONG = [
  [[0, 5, 3], [3, 6, 1], [4, 5, 3.5]], [[0, 7, 2.5], [2.5, 8, 0.5], [3, 7, 1], [4, 6, 1], [5, 5, 2.5]],
  [[1, 9, 2], [3, 8, 1], [4, 7, 3.5]], [[0, 4, 1], [1, 5, 2], [4, 7, 1], [5, 5, 2.5]],
];
const DANCE = [ // 6박 두 마디
  [[0, 5, 1], [1, 7, 1], [2, 8, 1], [3, 7, 2], [5, 5, 1], [6, 6, 1], [7, 7, 1], [8, 5, 1], [9, 5, 2.5]],
  [[0, 8, 2], [2, 9, 1], [3, 8, 1], [4, 7, 1], [5, 5, 1], [6, 7, 2], [8, 6, 1], [9, 5, 2.5]],
  [[0, 5, 1], [1, 5, 1], [2, 7, 1], [3, 9, 2], [5, 8, 1], [6, 7, 1], [7, 8, 1], [8, 7, 1], [9, 7, 2.5]],
];

const hits = (v, list) => list.map(([at, g, m]) => ({ v, at, dur: 1, m, g }));
const arp = (degrees, step, g, from = 0) => degrees.map((d, i) => ({ v: 'pluck', at: from + i * step, dur: 3, d, g: g * (i % 2 ? 0.75 : 1) }));
const pick = (rnd, list) => list[Math.floor(rnd() * list.length)];

/** 반주는 (난수, 마디 번호) → 음표. d는 음계 자리(엔진이 높이로 바꾼다). */
const SONGS = {
  lamp: { bpm: 60, beats: 4, root: 62, scale: PYEONG, motifs: CALM, leads: ['pluck', 'pluck', 'flute'], air: 0.3, g: 1.55,
    back: (r, b) => (b % 2 ? arp([2, 4], 2, 0.2, 0.5) : arp(pick(r, [[0, 3, 5], [0, 2, 4], [-2, 2, 3]]), 1, 0.26)) },
  road: { bpm: 96, beats: 4, root: 62, scale: PYEONG, motifs: WALK, leads: ['flute', 'pluck'], air: 0.2, g: 1.1,
    back: (r, b) => [...arp(pick(r, [[0, 3, 5, 3], [0, 2, 5, 2], [-2, 3, 4, 3]]), 1, 0.27), ...hits('drum', [[0, 0.24, 100], ...(b % 2 ? [[2.5, 0.14, 120]] : [])]), ...hits('stick', [[1, 0.06, 900], [3, 0.08, 900]])] },
  tension: { bpm: 76, beats: 4, root: 57, scale: GYEMYEON, motifs: LONG, leads: ['fiddle', 'flute'], air: 0.5, g: 1.5,
    back: (r, b) => [...arp(b % 4 === 3 ? [0, 0, 1, 0] : [0, 0, 0, 0], 1, 0.26), ...hits('drum', [[0, 0.3, 82], [0.5, 0.17, 82], ...(r() < 0.35 ? [[3.5, 0.16, 82]] : [])]), ...(b % 4 === 2 ? [{ v: 'fiddle', at: 0, dur: 4, d: 3, g: 0.07 }] : [])] },
  battle: { bpm: 138, beats: 4, root: 57, scale: GYEMYEON, motifs: FIGHT, leads: ['fiddle', 'flute', 'pluck'], air: 0.22, g: 0.92,
    back: (r, b) => [...arp(pick(r, [[0, 5, 3, 5, 0, 5, 4, 5], [0, 3, 5, 3, 1, 3, 5, 3], [0, 5, 0, 5, 2, 5, 3, 5]]), 0.5, 0.25),
      ...hits('drum', b % 4 === 3 ? [[0, 0.5, 84], [1, 0.32, 110], [2, 0.42, 84], [2.5, 0.34, 110], [3, 0.42, 96], [3.5, 0.44, 84]] : [[0, 0.5, 84], [1.5, 0.3, 110], [2, 0.42, 84], [3, 0.26, 120]]),
      ...hits('stick', [[0.5, 0.08, 1100], [1, 0.12, 900], [2.5, 0.08, 1100], [3, 0.12, 900]])] },
  sorrow: { bpm: 54, beats: 4, root: 57, scale: GYEMYEON, motifs: [...LONG, CALM[0], CALM[2]], leads: ['fiddle', 'fiddle', 'flute'], air: 0.25, g: 1.45,
    back: (r, b) => (b % 2 ? arp([3, 2], 2, 0.22) : arp(pick(r, [[0, 3, 5], [0, 2, 4], [-1, 2, 5]]), 0.5, 0.27)) },
  heaven: { bpm: 56, beats: 4, root: 62, scale: GUNG, motifs: [...LONG, CALM[1], CALM[3]], leads: ['flute'], air: 0.3, g: 1.5,
    back: (r, b) => [...arp(pick(r, [[0, 3, 5, 7, 8, 10], [0, 2, 5, 7, 10, 7], [-2, 3, 5, 6, 8, 11]]), 0.5, 0.2), ...(b % 2 ? [] : [{ v: 'bell', at: 0, dur: 4, d: pick(r, [5, 7, 10]), g: 0.1 }])] },
  feast: { bpm: 176, beats: 6, root: 62, scale: GUNG, motifs: DANCE, leads: ['flute', 'pluck', 'fiddle'], air: 0.12, g: 1,
    back: (r, b) => [...arp(pick(r, [[0, 3, 5], [0, 2, 4]]), 1, 0.25), ...arp([2, 4], 1, 0.2, 4), ...hits('drum', b % 2 ? [[0, 0.36, 96], [3, 0.24, 120], [5, 0.2, 120]] : [[0, 0.4, 96], [4, 0.24, 120]]), ...hits('stick', [[2, 0.12, 1000], [3, 0.08, 1000], [5, 0.12, 1000]])] },
  steppe: { bpm: 112, beats: 4, root: 57, scale: PYEONG, motifs: [WALK[0], WALK[2], LONG[1], LONG[2], WALK[3]], leads: ['fiddle', 'fiddle', 'flute'], air: 0.2, g: 1.12,
    back: (r, b) => [...[0, 1, 2, 3].flatMap((n) => hits('drum', [[n, n ? 0.2 : 0.32, 92], [n + 0.5, 0.11, 130], [n + 0.75, 0.13, 130]])), ...arp(b % 4 === 3 ? [-1, 2] : [0, 3], 2, 0.25), ...(b % 2 ? [] : [{ v: 'fiddle', at: 0, dur: 8, d: 0, g: 0.05 }])] },
  summit: { bpm: 80, beats: 4, root: 57, scale: PYEONG, motifs: [...CALM, LONG[1]], leads: ['both', 'flute', 'both'], air: 0.18, g: 1.15,
    back: (r, b) => [...arp(pick(r, [[0, 3, 5, 7, 8, 7, 5, 3], [0, 2, 5, 6, 7, 6, 5, 2], [-2, 3, 4, 5, 8, 5, 4, 3]]), 0.5, 0.21), ...hits('drum', b % 4 === 3 ? [[0, 0.45, 78], [2, 0.3, 90], [3, 0.36, 84], [3.5, 0.4, 78]] : [[0, 0.45, 78], [2.5, 0.22, 90]]), ...(b % 8 === 0 ? [{ v: 'gong', at: 0, dur: 4, d: 0, g: 0.07 }] : [])] },
};
export const MUSIC_IDS = [...Object.keys(SONGS), 'none'];
export const isSong = (id) => Object.hasOwn(SONGS, id);

const LEAD_GAIN = { pluck: 0.42, flute: 0.17, fiddle: 0.15 };
const SHIFTS = [0, 0, 0, 1, -1, 2];

export function midiOf(song, d) {
  const n = song.scale.length;
  return song.root + song.scale[((d % n) + n) % n] + 12 * Math.floor(d / n);
}

/** 가락 한 도막을 고르고 옮기고 다듬는다. 같은 도막을 잇달아 쓰지 않는다. */
function writePhrase(song, rnd, last, isClosing) {
  const choices = song.motifs.filter((m) => m !== last);
  const motif = pick(rnd, choices);
  const shift = isClosing ? 0 : pick(rnd, SHIFTS);
  const notes = motif.filter((_, i) => i === 0 || i === motif.length - 1 || rnd() > 0.14)
    .map(([at, d, dur]) => ({ at, d: Math.min(d + shift, 11), dur, g: 0.86 + rnd() * 0.24, bend: dur >= 1.5 && rnd() < 0.45 ? 1 : 0 }));
  if (isClosing) notes[notes.length - 1] = { ...notes.at(-1), d: 5 };
  return { motif, notes };
}

/** 마디를 하나씩 내주는 곡. 같은 seed면 같은 곡. */
export function createSong(id, seed = 1) {
  const song = SONGS[id];
  const rnd = createRandom(seed);
  let bar = 0;
  let line = [];
  let last = null;
  let lead = 0;
  function plan() {
    const isClosing = bar % 8 === 6;
    line = [];
    if (bar === 0 || (!isClosing && rnd() < song.air)) return;
    const phrase = writePhrase(song, rnd, last, isClosing);
    last = phrase.motif;
    if (bar % 8 === 0 || rnd() < 0.3) lead += 1;
    const voice = song.leads[lead % song.leads.length];
    const voices = voice === 'both' ? ['flute', 'fiddle'] : [voice];
    line = voices.flatMap((v) => phrase.notes.map((n) => ({ ...n, v, d: voice === 'both' && v === 'fiddle' ? n.d - 5 : n.d, g: n.g * LEAD_GAIN[v] * (voices.length > 1 ? 0.8 : 1) })));
  }
  return {
    seconds: (60 / song.bpm) * song.beats,
    beat: 60 / song.bpm,
    next() {
      if (bar % 2 === 0) plan();
      const from = (bar % 2) * song.beats;
      const mine = line.filter((n) => n.at >= from && n.at < from + song.beats).map((n) => ({ ...n, at: n.at - from }));
      const notes = [...song.back(rnd, bar), ...mine].map((n) => ({ ...n, m: n.m ?? midiOf(song, n.d), g: n.g * song.g }));
      bar += 1;
      return notes;
    },
  };
}

const VOICES = {
  pluck: (k, o, t, n, s) => pluck(k, o, t, { midi: n.m, gain: n.g, dur: Math.max(1.2, n.dur * s), bend: n.bend ?? 0 }),
  flute: (k, o, t, n, s) => flute(k, o, t, { midi: n.m, gain: n.g, dur: Math.max(0.2, n.dur * s * 1.04) }),
  fiddle: (k, o, t, n, s) => fiddle(k, o, t, { midi: n.m, from: n.m - (n.bend ? 2 : 0.4), gain: n.g, dur: Math.max(0.25, n.dur * s * 1.06) }),
  drum: (k, o, t, n) => drum(k, o, t, { f: n.m, gain: n.g, dur: 0.42 }),
  stick: (k, o, t, n) => stick(k, o, t, { f: n.m, gain: n.g }),
  bell: (k, o, t, n) => metal(k, o, t, { f: 440 * 2 ** ((n.m - 69) / 12), gain: n.g, dur: 2.8 }),
  gong: (k, o, t, n) => metal(k, o, t, { kind: 'gong', f: 440 * 2 ** ((n.m - 69) / 12), gain: n.g, dur: 3.2, attack: 0.03 }),
};
/** 한 마디를 t부터 울린다. 손으로 치는 듯 아주 조금 어긋난다. */
export function playBar(kit, out, t, song) {
  song.next().forEach((n) => VOICES[n.v](kit, out, t + n.at * song.beat + kit.random() * 0.012, n, song.beat));
}
