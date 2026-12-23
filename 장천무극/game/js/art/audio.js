// 소리의 문(계약서 7절). 어떤 경우에도 예외를 던지지 않는다. 타이머는 곡이 흐를 때 하나뿐이다.
import { createKit } from './audio-kit.js';
import { MUSIC_IDS, createSong, isSong, playBar } from './audio-music.js';
import { SFX_IDS, playSfx } from './audio-sfx.js';

export { MUSIC_IDS, SFX_IDS };

const TICK_MS = 250;
const LOOK_AHEAD = 0.9;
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
  let deck = null; // 지금 흐르는 곡 {id, gain, song, nextAt}
  let wanted = 'none';
  let timer = 0;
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

  function stopTimer() {
    clearInterval(timer);
    timer = 0;
  }
  function tick() {
    if (!deck) { stopTimer(); return; }
    const now = ctx.currentTime;
    if (deck.nextAt < now) deck.nextAt = now + 0.05;
    while (deck.nextAt < now + LOOK_AHEAD) {
      if (level.music > 0) playBar(kit, deck.gain, deck.nextAt, deck.song);
      deck.nextAt += deck.song.seconds;
    }
  }
  function startTimer() {
    if (timer || !deck || isHeld) return;
    const safeTick = safely(tick);
    safeTick();
    timer = setInterval(safeTick, TICK_MS);
  }

  /** 사라지는 곡은 소리 없는 표지가 끝날 때 떼어 낸다(타이머를 쓰지 않는다). */
  function fadeOut(old) {
    rampTo(ctx, old.gain.gain, 0, FADE_OUT);
    const marker = ctx.createConstantSource();
    marker.offset.value = 0;
    marker.connect(old.gain);
    marker.onended = () => old.gain.disconnect();
    marker.start();
    marker.stop(ctx.currentTime + FADE_OUT + 0.05);
  }

  function syncMusic() {
    if (!kit || (deck?.id ?? 'none') === wanted) return;
    if (deck) fadeOut(deck);
    deck = null;
    stopTimer();
    if (wanted === 'none') return;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(1, ctx.currentTime + FADE_IN);
    gain.connect(kit.music);
    deck = { id: wanted, gain, song: createSong(wanted, Math.floor(Math.random() * 1e9)), nextAt: ctx.currentTime + 0.08 };
    startTimer();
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
      [kit.music, kit.sfx].forEach((bus) => { bus.gain.value = 0; });
      applyVolume(0.02);
    } catch {
      isDead = true;
      ctx?.close?.()?.catch?.(() => {});
      ctx = kit = null;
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
    }),
    suspend: safely(() => {
      isHeld = true;
      dropRetry();
      stopTimer();
      ctx?.suspend()?.catch?.(() => {});
    }),
    resume: safely(() => {
      isHeld = false;
      wake();
      startTimer();
    }),
  };
}
