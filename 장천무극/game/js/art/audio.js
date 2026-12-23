// 소리의 문(계약서 7절). 어떤 경우에도 예외를 던지지 않는다. 타이머는 쓰지 않는다.
import { createKit } from './audio-kit.js';
import { MUSIC_IDS, createLibrary, isSong } from './audio-music.js';
import { SFX_IDS, playSfx } from './audio-sfx.js';

export { MUSIC_IDS, SFX_IDS };

const FADE_IN = 1.1;
const FADE_OUT = 1.6;
const SAME_SFX_GAP = 0.04;
const VOLUME_RAMP = 0.06;
const RETRY_EVENTS = ['pointerup', 'touchend', 'click', 'keydown'];

const isLevel = (v) => typeof v === 'number' && Number.isFinite(v);
const toLevel = (v, old) => (isLevel(v) ? Math.min(1, Math.max(0, v)) : old);
const loudness = (v) => v ** 1.5; // 귀에 고르게 들리는 눈금

function rampTo(ctx, param, value, seconds) {
  const now = ctx.currentTime;
  const from = param.value;
  param.cancelScheduledValues(now);
  param.setValueAtTime(from, now);
  param.linearRampToValueAtTime(value, now + seconds);
}

export function createAudio({ Context = globalThis.AudioContext ?? globalThis.webkitAudioContext } = {}) {
  let ctx = null;
  let kit = null;
  let library = null;
  let deck = null; // 지금 흐르는 곡 {id, gain, source}
  let wanted = 'none';
  let isHeld = false;
  let isDead = !Context;
  let level = { music: 0.6, sfx: 0.8 };
  let retry = null;
  const lastPlayed = new Map();

  const safely = (fn) => (...args) => { try { return fn(...args); } catch { return undefined; } };

  function applyVolume(seconds = VOLUME_RAMP) {
    if (!kit) return;
    rampTo(ctx, kit.music.gain, loudness(level.music), seconds);
    rampTo(ctx, kit.sfx.gain, loudness(level.sfx), seconds);
    rampTo(ctx, kit.gate.gain, level.music + level.sfx > 0 ? 1 : 0, seconds); // 둘 다 0이면 남은 울림까지 끊는다
  }

  function fadeOut({ gain, source }) {
    rampTo(ctx, gain.gain, 0, FADE_OUT);
    if (!source) { gain.disconnect(); return; }
    source.onended = () => gain.disconnect();
    source.stop(ctx.currentTime + FADE_OUT + 0.05);
  }

  function begin(mine, buffer) {
    if (deck !== mine) return; // 받는 사이에 다른 곡으로 넘어갔다
    const now = ctx.currentTime;
    mine.source = ctx.createBufferSource();
    mine.source.buffer = buffer;
    mine.source.loop = true;
    mine.source.connect(mine.gain);
    mine.gain.gain.setValueAtTime(0, now);
    mine.gain.gain.linearRampToValueAtTime(1, now + FADE_IN);
    mine.source.start(now);
  }

  function syncMusic() {
    if (!kit) return;
    const target = level.music > 0 ? wanted : 'none'; // 음악을 끈 사람은 곡을 내려받지 않는다
    if ((deck?.id ?? 'none') === target) return;
    if (deck) fadeOut(deck);
    deck = null;
    if (target === 'none') return;
    const mine = { id: target, gain: ctx.createGain(), source: null };
    mine.gain.connect(kit.music);
    deck = mine;
    // 못 받으면 조용히 이어 가고, 다음에 화면을 누를 때 다시 받는다
    library(target).then((buffer) => begin(mine, buffer)).catch(() => { if (deck === mine) { mine.gain.disconnect(); deck = null; } });
  }

  function dropRetry() {
    retry?.abort();
    retry = null;
  }
  /** 손가락을 대는 순간(pointerdown)은 허락으로 치지 않는 기기가 있다. 열릴 때까지 다음 손짓에 다시 연다. */
  function wake() {
    if (!ctx || isHeld) return;
    if (ctx.state === 'running') { dropRetry(); return; }
    ctx.resume()?.then?.(() => { if (ctx.state === 'running') dropRetry(); }, () => {});
    if (retry || typeof globalThis.addEventListener !== 'function') return;
    retry = new AbortController();
    RETRY_EVENTS.forEach((type) => globalThis.addEventListener(type, safely(wake), { signal: retry.signal, capture: true, passive: true }));
  }

  function open() {
    if (ctx || isDead) return;
    try {
      ctx = new Context({ latencyHint: 'interactive' });
      kit = createKit(ctx, Math.floor(Math.random() * 1e9));
      library = createLibrary(ctx);
      [kit.music, kit.sfx].forEach((bus) => { bus.gain.value = 0; });
      applyVolume(0.02);
    } catch {
      isDead = true;
      ctx?.close?.()?.catch?.(() => {});
      ctx = kit = library = null;
    }
  }

  return {
    unlock: safely(() => { open(); wake(); syncMusic(); }),
    sfx: safely((id) => {
      if (!kit || isHeld || level.sfx === 0 || ctx.state !== 'running' || !SFX_IDS.includes(id)) return;
      const now = ctx.currentTime;
      if (now - (lastPlayed.get(id) ?? -1) < SAME_SFX_GAP) return;
      lastPlayed.set(id, now);
      playSfx(kit, id, now + 0.005);
    }),
    music: safely((id) => {
      if (id !== 'none' && !isSong(id)) return;
      wanted = id;
      syncMusic();
    }),
    setVolume: safely((next = {}) => {
      level = { music: toLevel(next?.music, level.music), sfx: toLevel(next?.sfx, level.sfx) };
      applyVolume();
      syncMusic();
    }),
    suspend: safely(() => {
      isHeld = true;
      dropRetry();
      ctx?.suspend()?.catch?.(() => {});
    }),
    resume: safely(() => {
      isHeld = false;
      wake();
    }),
  };
}
