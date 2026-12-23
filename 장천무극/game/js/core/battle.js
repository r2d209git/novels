import { h, openPanel } from './dom.js';
import { portrait, confirmPanel, settingsPanel } from './panels.js';
import { CHARACTERS } from '../data/characters.js';
import { FOES, startDuel } from '../duel/index.js';
import { TECHS, techsFor } from '../duel/techs.js';
import { MINIS, startMini } from '../mini/index.js';

const LOSSES_BEFORE_SKIP = 2;
const FATED = new Set(['namgung1']); // 원작에서 지는 싸움. 져도 이야기는 흐른다.
const HELP = { soso: '국수 한 그릇', cheongwan: '셈', sohye: '아미의 검', aisha: '은침', arana: '흰 매' };

/** 놀이나 결투 하나를 끝까지 치른다. → {result:'win'|'lose'|'skip'|'leave', stats} */
export async function runBattle(app, state, step) {
  const spec = step.t === 'duel' ? duelSpec(state, step) : miniSpec(step);
  let losses = 0;
  let ally = spec.allies[0] ?? null;
  for (;;) {
    const ready = await introCard(spec, ally, losses);
    if (ready === 'leave') return { result: 'leave' };
    if (ready === 'skip') return { result: 'skip' };
    ally = ready.ally;
    const out = await playOnce(app, state, spec, ally);
    if (out.result === 'leave') return out;
    if (out.result === 'again') continue;
    if (out.result === 'win' || spec.fated) {
      await resultCard(app, spec, out);
      return { result: out.result, stats: out.stats };
    }
    losses += 1;
    app.audio.sfx('lose');
  }
}

function duelSpec(state, step) {
  const foe = FOES[step.foe];
  if (!foe) throw new Error(`없는 상대: ${step.foe}`);
  const chapter = step.chapter ?? Number(state.chapter?.slice(2)) ?? 1;
  const allies = (step.allies ?? []).filter((id) => id in HELP);
  return { kind: 'duel', foe: step.foe, name: foe.name, sub: foe.title, music: foe.music ?? 'battle', how: [foe.hint].filter(Boolean), allies, fated: FATED.has(step.foe), arts: state.skills, chapter, techs: techsFor(chapter, state.skills) };
}

function miniSpec(step) {
  const mini = MINIS[step.game];
  if (!mini) throw new Error(`없는 놀이: ${step.game}`);
  return { kind: 'mini', game: step.game, level: step.level ?? 1, name: mini.name, sub: '', music: null, how: mini.how, allies: [], fated: false };
}

function introCard(spec, chosen, losses) {
  return openPanel(spec.name, (close) => {
    let ally = chosen;
    const picks = spec.allies.map((id) => h('button', {
      class: 'ally', 'aria-pressed': String(id === ally),
      onclick: (e) => {
        ally = id;
        picks.forEach((p) => p.setAttribute('aria-pressed', String(p === e.currentTarget)));
      },
    }, portrait(id), h('b', {}, CHARACTERS[id].name), h('small', {}, HELP[id])));
    return h('div', { class: 'sheet intro' },
      losses ? h('p', { class: 'again' }, '숨을 고른다. 다시.') : null,
      h('h2', {}, spec.name), spec.sub ? h('p', { class: 'sub' }, spec.sub) : null,
      h('ul', { class: 'how' }, spec.how.map((line) => h('li', {}, line))),
      techList(spec),
      picks.length ? h('p', { class: 'sub' }, '곁에 설 사람') : null,
      picks.length ? h('div', { class: 'allies' }, picks) : null,
      h('div', { class: 'row' },
        losses >= LOSSES_BEFORE_SKIP ? h('button', { class: 'btn', onclick: () => close('skip') }, '이야기로 넘기기') : null,
        h('button', { class: 'btn main', 'data-focus': true, onclick: () => close({ ally }) }, losses ? '다시 하기' : '시작')),
      h('button', { class: 'quiet', onclick: () => close('leave') }, '첫 화면으로'));
  }, { dismissable: false });
}

/** 이 장에서 새로 쓰는 기술은 앞에 펼치고, 지난 기술은 접어 둔다 */
function techList({ techs = [], chapter }) {
  if (!techs.length) return null;
  const row = (id) => h('li', {}, h('b', {}, TECHS[id].name), h('span', {}, TECHS[id].how));
  const isNew = (id) => TECHS[id].ch === chapter;
  const fresh = techs.filter(isNew), old = techs.filter((id) => !isNew(id));
  return h('div', { class: 'techs' },
    fresh.length ? h('p', { class: 'sub' }, '새 기술') : null, fresh.length ? h('ul', {}, fresh.map(row)) : null,
    old.length ? h('details', {}, h('summary', {}, `익힌 기술 ${old.length}가지`), h('ul', {}, old.map(row))) : null);
}

async function playOnce(app, state, spec, ally) {
  const abort = new AbortController();
  let leaving = null;
  const host = h('div', { class: 'arena' });
  const pause = h('button', { class: 'pause', 'aria-label': '잠시 멈춤', onclick: () => pauseGame() }, h('i'), h('i'));
  const frame = h('div', { class: 'arena-frame' }, host, pause);
  document.getElementById('app').append(frame);
  if (spec.kind === 'mini') app.holdBackdrop(true);
  if (spec.music) app.audio.music(spec.music);

  let paused = false;
  async function pauseGame() {
    if (paused || abort.signal.aborted) return;
    paused = true;
    host.dispatchEvent(new Event('pause'));
    const pick = await pausePanel(app);
    paused = false;
    if (pick === 'again' || pick === 'leave') { leaving = pick; abort.abort(); return; }
    host.dispatchEvent(new Event('resume'));
  }
  const onKey = (e) => { if (e.key === 'Escape') pauseGame(); };
  const onHide = () => { if (document.hidden) pauseGame(); };
  document.addEventListener('keydown', onKey);
  document.addEventListener('visibilitychange', onHide);

  const { difficulty, calm } = app.data.settings;
  const opts = { difficulty, audio: app.audio, reducedMotion: calm, signal: abort.signal };
  try {
    const out = spec.kind === 'duel'
      ? await startDuel(host, { foe: spec.foe, arts: spec.arts, ally, bond: ally ? state.bond[ally] : 0, chapter: spec.chapter, ...opts })
      : await startMini(host, { game: spec.game, level: spec.level, ...opts });
    if (out.result === 'quit') return { result: leaving ?? 'again' };
    return out;
  } finally {
    document.removeEventListener('keydown', onKey);
    document.removeEventListener('visibilitychange', onHide);
    frame.remove();
    if (spec.kind === 'mini') app.holdBackdrop(false);
  }
}

async function pausePanel(app) {
  for (;;) {
    const pick = await openPanel('잠시 멈춤', (close) => h('div', { class: 'sheet small' },
      h('h2', {}, '잠시 멈춤'),
      h('button', { class: 'btn main', 'data-focus': true, onclick: () => close('resume') }, '이어서'),
      h('button', { class: 'btn', onclick: () => close('again') }, '처음부터 다시'),
      h('button', { class: 'btn', onclick: () => close('settings') }, '설정'),
      h('button', { class: 'btn', onclick: () => close('leave') }, '첫 화면으로')));
    if (pick === 'settings') { await settingsPanel(app, '싸움의 매서움과 흔들림은 다음 판부터 바뀝니다.'); continue; }
    if (pick === 'leave' && !(await confirmPanel('이 싸움을 두고 나갈까요? 이야기는 싸움 직전에 저장되어 있습니다.', '나간다'))) continue;
    return pick;
  }
}

function resultCard(app, spec, { result, stats, score }) {
  const won = result === 'win';
  app.audio.sfx(won ? 'win' : 'lose');
  const facts = spec.kind === 'duel'
    ? [['셋을 남긴 횟수', stats.reserve], ['꼭 맞게 비킨 횟수', stats.perfect], ['기술을 쓴 횟수', stats.techs], ['맞은 횟수', stats.hitsTaken]]
    : [['솜씨', Math.round(score)]];
  return openPanel('결과', (close) => h('div', { class: `sheet result ${won ? 'won' : 'lost'}` },
    h('p', { class: 'stamp', lang: 'zh-Hant' }, won ? '勝' : '敗'),
    h('h2', {}, spec.name),
    h('dl', {}, facts.map(([k, v]) => h('div', {}, h('dt', {}, k), h('dd', {}, String(v ?? 0))))),
    h('button', { class: 'btn main', 'data-focus': true, onclick: () => close() }, '이야기로')), { dismissable: false });
}
