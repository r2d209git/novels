import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { CHAPTERS, loadChapter } from '../js/data/index.js';
import { CHARACTERS } from '../js/data/characters.js';
import { ITEMS } from '../js/data/items.js';
import { SKILLS } from '../js/data/skills.js';
import { COMPANIONS, HEARTS, newState } from '../js/core/state.js';
import { advance, startCursor, takeBranch, takeOption } from '../js/core/reader.js';

const words = (s) => new Set(s.split(' '));
const BGS = words('inn innhill hill ruins snowroad reeds manor banquet manornight emei goldpeak desert firehall crescent daidu steppe steppenight ger archive wudang hanriver underwater guiyun tomb cliff yangzhou bloodmoon bridge huashan huashandawn black');
const WEATHERS = words('none snow blizzard rain mist sand embers petals stars leaves');
const MUSIC = words('lamp road tension battle sorrow heaven feast steppe summit none');
const SFX = words('tap page choice whoosh hit heavy perfect block hurt bow arrowhit drum gong flute bell splash heartbeat lamp seal win lose wind qi');
const MOODS = words('calm laugh sad angry shock soft');
const FOES = words('jinsam sohye orak1 assassin orak2 hasan sagara1 janggunbo namgung1 singjo namgung2 hajokdo sagara2');
const GAMES = words('escape archery buh jade dive evac');
const NEEDS = {
  ch01: 'escape orak1 bow jade receipt soyo', ch02: 'archery assassin map', ch03: 'orak2 hangryong handkerchief',
  ch04: 'escape hasan read flow seonghwa needles', ch05: 'archery buh sagara1 arrow tiger rubbing',
  ch06: 'jade dive janggunbo circle pebble dragonsaber', ch07: 'namgung1', ch08: 'dive singjo sky',
  ch09: 'evac namgung2 coins', ch10: 'hajokdo sagara2 decree',
};
const MODERN = /홀에서|리듬|타이밍|테이블|스타일|포인트|컨디션|텐트|그룹|레벨|파워|스피드|에너지|이미지|힌트|키스|데이트/;
const MAX_TEXT = 95;
const EMOJI = /\p{Extended_Pictographic}/u;

function* everyStep(steps, path) {
  for (const [i, s] of (steps ?? []).entries()) {
    yield [s, `${path}[${i}]`];
    for (const [k, o] of (s.options ?? []).entries()) yield* everyStep(o.steps, `${path}[${i}].opt${k}`);
    yield* everyStep(s.then, `${path}[${i}].then`);
    yield* everyStep(s.else, `${path}[${i}].else`);
  }
}

const CHECK = {
  narr: (s) => s.text && [...s.text].length <= MAX_TEXT,
  say: (s) => CHARACTERS[s.who] && s.text && [...s.text].length <= MAX_TEXT && (!s.mood || MOODS.has(s.mood)),
  choice: (s) => s.options.length >= 2 && s.options.every((o) => o.text && HEARTS.includes(o.heart)
    && Object.entries(o.bond ?? {}).every(([w, n]) => COMPANIONS.includes(w) && Math.abs(n) <= 2)),
  if: (s) => typeof s.flag === 'string' && Array.isArray(s.then),
  item: (s) => ITEMS[s.id], skill: (s) => SKILLS[s.id],
  bg: (s) => BGS.has(s.id) && (!s.weather || WEATHERS.has(s.weather)),
  music: (s) => MUSIC.has(s.id), sfx: (s) => SFX.has(s.id),
  mini: (s) => GAMES.has(s.game) && [1, 2].includes(s.level ?? 1),
  duel: (s) => FOES.has(s.foe) && (s.allies ?? []).every((a) => COMPANIONS.includes(a)),
  title: (s) => s.text,
};

for (const info of CHAPTERS) {
  const written = existsSync(new URL(`../js/data/${info.id}.js`, import.meta.url));
  test(`${info.id} ${info.hanja}`, { skip: !written && '아직 쓰이지 않음' }, async () => {
    const ch = await loadChapter(info.id);
    assert.equal(ch.id, info.id);
    assert.equal(ch.no, info.no);
    assert.equal(ch.hanja, info.hanja);
    assert.ok(ch.place && ch.season && ch.scenes[ch.start], '머리글과 시작 장면');
    const bad = [];
    const found = new Set();
    for (const [name, sc] of Object.entries(ch.scenes)) {
      if (!BGS.has(sc.bg)) bad.push(`${name}: bg ${sc.bg}`);
      if (sc.weather && !WEATHERS.has(sc.weather)) bad.push(`${name}: weather ${sc.weather}`);
      if (sc.music && !MUSIC.has(sc.music)) bad.push(`${name}: music ${sc.music}`);
      if (sc.next && sc.next !== 'end' && !ch.scenes[sc.next]) bad.push(`${name}: next ${sc.next}`);
      for (const [s, at] of everyStep(sc.steps, name)) {
        if (!CHECK[s.t]?.(s)) bad.push(`${at}: ${JSON.stringify(s).slice(0, 140)}`);
        const all = [s.text, s.prompt, ...(s.options ?? []).map((o) => o.text)].filter(Boolean).join(' ');
        if (MODERN.test(all) || EMOJI.test(all)) bad.push(`${at}: 금지어 ${all.slice(0, 60)}`);
        for (const o of s.options ?? []) if (o.goto && !ch.scenes[o.goto]) bad.push(`${at}: goto ${o.goto}`);
        found.add(s.game ?? s.foe ?? s.id);
      }
    }
    for (const need of NEEDS[info.id].split(' ')) if (!found.has(need)) bad.push(`빠짐: ${need}`);
    assert.deepEqual(bad, []);
  });

  test(`${info.id} 끝까지 걸어 본다`, { skip: !written && '아직 쓰이지 않음' }, async () => {
    const ch = await loadChapter(info.id);
    const visited = new Set();
    for (let pick = 0; pick < 4; pick += 1) {
      for (const won of [true, false]) {
        const flags = { ...newState().flags, lastWin: won };
        let cur = startCursor(ch.start);
        let count = 0;
        for (;;) {
          visited.add(cur.scene);
          const r = advance(ch, cur);
          if (r.end) break;
          assert.ok((count += 1) < 2000, '끝나지 않는 장');
          cur = r.cursor;
          visited.add(cur.scene);
          if (r.step.t === 'choice') {
            const k = pick % r.step.options.length;
            const o = r.step.options[k];
            if (o.flag) flags[o.flag] = true;
            cur = takeOption(cur, r.path, k, o);
          }
          if (r.step.t === 'if') cur = takeBranch(cur, r.path, !!flags[r.step.flag]);
        }
      }
    }
    assert.deepEqual(Object.keys(ch.scenes).filter((s) => !visited.has(s)), [], '닿지 않는 장면');
  });
}
