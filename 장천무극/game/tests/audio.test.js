import test from 'node:test';
import assert from 'node:assert/strict';
import { MUSIC_IDS, SFX_IDS, createAudio } from '../js/art/audio.js';
import { ceilingCurve } from '../js/art/audio-kit.js';
import { existsSync } from 'node:fs';
import { CREDIT, TRACKS, createLibrary } from '../js/art/audio-music.js';

const SFX = 'tap page choice whoosh hit heavy perfect block hurt bow arrowhit drum gong flute bell splash heartbeat lamp seal win lose wind qi'.split(' ');
const MUSIC = 'lamp road tension battle sorrow heaven feast steppe summit none'.split(' ');
const METHODS = ['unlock', 'sfx', 'music', 'setVolume', 'suspend', 'resume'];

test('소리: 계약서의 효과음과 곡이 모두 있다', () => {
  assert.deepEqual([...SFX_IDS].sort(), SFX.sort());
  assert.deepEqual([...MUSIC_IDS].sort(), MUSIC.sort());
});

test('소리: AudioContext가 없거나 만들다 터져도 예외가 없다', () => {
  const broken = class { constructor() { throw new Error('막힘'); } };
  for (const Context of [undefined, broken, class {}]) {
    const a = createAudio({ Context });
    assert.deepEqual(Object.keys(a).sort(), [...METHODS].sort());
    for (let i = 0; i < 2; i += 1) {
      a.music('lamp'); a.unlock(); a.sfx('tap'); a.sfx('없음'); a.music('없음'); a.music(); a.setVolume(); a.setVolume(null);
      a.setVolume({ music: NaN }); a.suspend(); a.resume(); a.music('none');
    }
  }
});

test('소리: 천장은 0을 0으로 두고 1을 넘지 않는다', () => {
  const curve = ceilingCurve();
  assert.equal(curve[1024], 0);
  assert.ok(curve.every((v, i) => Number.isFinite(v) && Math.abs(v) < 0.97 && (i === 0 || v >= curve[i - 1])));
});

test('곡: 음원 파일과 출처가 모두 있다', () => {
  MUSIC.filter((id) => id !== 'none').forEach((id) => {
    assert.ok(TRACKS[id], id);
    assert.ok(existsSync(new URL(`../audio/${id}.mp3`, import.meta.url)), `${id}.mp3`);
  });
  assert.ok(CREDIT.by && CREDIT.licenseUrl);
});

test('곡: 둘까지만 들고 있고, 실패한 곡은 다시 받는다', async () => {
  let calls = 0, isBroken = true;
  const load = createLibrary({ decodeAudioData: async (b) => b }, async () => { calls += 1; return { ok: !isBroken, status: 404, arrayBuffer: async () => new ArrayBuffer(1) }; });
  await assert.rejects(load('lamp'));
  isBroken = false;
  await load('lamp'); await load('lamp');
  assert.equal(calls, 2);
  await load('road'); await load('battle'); await load('lamp');
  assert.equal(calls, 5);
});
