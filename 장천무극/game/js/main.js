import { h, wait } from './core/dom.js';
import { load, store, isBlocked } from './core/save.js';
import { newState, topHeart, closest } from './core/state.js';
import { playChapter } from './core/play.js';
import { chaptersPanel, codexPanel, confirmPanel, partingLine, portrait, settingsPanel } from './core/panels.js';
import { openDojo } from './core/dojo.js';
import { chapterInfo, loadChapter, nextChapter } from './data/index.js';
import { CHARACTERS } from './data/characters.js';
import { createBackdrop } from './art/backdrop.js';
import { createAudio } from './art/audio.js';

const root = document.getElementById('app');
const canvas = document.getElementById('backdrop');
const prefersCalm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const EPITHET = {
  in: ['仁心', '어진 마음의', '셋을 남겨 모두에게 걸어 둔 사람'],
  ji: ['明眼', '밝은 눈의', '몸짓 너머의 마음을 읽은 사람'],
  yong: ['赤手', '맨손의', '칼을 놓고 문 앞을 막아선 사람'],
};

function createApp() {
  const data = load();
  if (data.settings.calm === undefined) data.settings = { ...data.settings, calm: prefersCalm };
  const audio = createAudio();
  audio.setVolume(data.settings);
  const makeBackdrop = (stage) => createBackdrop(canvas, { bg: stage.bg, weather: stage.weather, reducedMotion: app.data.settings.calm });
  let held = false;
  let shown = { bg: 'innhill', weather: 'snow' };
  const app = {
    data, audio,
    backdrop: null,
    persist(patch) { app.data = { ...app.data, ...patch }; store(app.data); },
    holdBackdrop(on) {
      held = on;
      if (on) app.backdrop.pause(); else app.backdrop.resume();
    },
    saveCurrent(state) { app.persist({ current: state }); },
    stage({ bg, weather, music }) {
      if (bg !== shown.bg || weather !== shown.weather) app.backdrop.set({ bg, weather });
      shown = { bg, weather };
      audio.music(music);
    },
    changeSettings(patch) {
      app.persist({ settings: { ...app.data.settings, ...patch } });
      audio.setVolume(app.data.settings);
      document.documentElement.classList.toggle('calm', app.data.settings.calm);
      if ('calm' in patch) { app.backdrop.destroy(); app.backdrop = makeBackdrop(shown); if (held) app.backdrop.pause(); }
    },
  };
  app.backdrop = makeBackdrop(shown);
  document.documentElement.classList.toggle('calm', data.settings.calm);
  return app;
}

function titleScreen(app) {
  app.stage({ bg: 'innhill', weather: 'snow', music: 'lamp' });
  const { current, unlocked, finished } = app.data;
  return new Promise((resolve) => {
    const go = (value) => { root.firstElementChild.inert = true; app.audio.sfx('lamp'); resolve(value); };
    const item = (text, onclick, main) => h('button', { class: main ? 'start main' : 'start', onclick }, text);
    const fresh = async () => {
      if (current && !(await confirmPanel('처음부터 시작하면 이어 보던 자리가 사라집니다.', '처음부터'))) return;
      go({ state: newState() });
    };
    const pick = async () => {
      const id = await chaptersPanel(app);
      if (id && current && !(await confirmPanel('이 장부터 보면 이어 보던 자리가 사라집니다.', '이 장부터'))) return;
      if (id) go({ state: app.data.starts[id] ?? { ...newState(), chapter: id } });
    };
    root.replaceChildren(h('section', { class: 'title' },
      h('div', { class: 'title-name' }, h('h1', {}, '장천무극'), h('p', { lang: 'zh-Hant' }, '長天無極'), h('p', { class: 'since' }, '마지막 화산논검으로부터 삼십 년')),
      h('p', { class: 'verse', 'aria-hidden': 'true' }, '칼이 없어도 협은 있다'),
      h('nav', { 'aria-label': '시작' },
        current ? item(`이어서 보기 — 제${chapterInfo(current.chapter).no}장`, () => go({ state: current }), true) : null,
        item(current ? '처음부터' : '이야기를 시작한다', fresh, !current),
        item('연무장 — 바로 싸우기', () => openDojo(app, root.querySelector('.title'))),
        unlocked.length > 1 ? item('장 고르기', pick) : null,
        current || finished ? item('강호록', () => codexPanel(current ?? app.data.last ?? newState())) : null,
        item('설정', () => settingsPanel(app))),
      isBlocked() ? h('p', { class: 'warn' }, '이 창에서는 저장이 되지 않습니다.') : null));
  });
}

async function chapterCard(app, chapter) {
  app.audio.sfx('gong');
  const card = h('button', { class: 'chapter-card', 'aria-label': `제${chapter.no}장 ${chapter.title}` },
    h('small', {}, `제${chapter.no}장`), h('b', { lang: 'zh-Hant' }, chapter.hanja), h('span', {}, chapter.title), h('em', {}, `${chapter.place} · ${chapter.season}`));
  root.replaceChildren(card);
  card.focus({ preventScroll: true });
  await Promise.race([new Promise((r) => card.addEventListener('click', r, { once: true })), wait(4200)]);
}

async function chapterEnd(app, chapter, upcoming) {
  app.audio.sfx('bell');
  const info = chapterInfo(upcoming);
  return new Promise((resolve) => {
    root.replaceChildren(h('section', { class: 'chapter-end' },
      h('p', { class: 'stamp', lang: 'zh-Hant' }, chapter.hanja), h('p', {}, `제${chapter.no}장 끝`),
      h('button', { class: 'btn main', onclick: () => resolve(true) }, `제${info.no}장 — ${info.title}`),
      h('button', { class: 'btn', onclick: () => resolve(false) }, '오늘은 여기까지')));
    root.querySelector('.main').focus({ preventScroll: true });
  });
}

function ending(app, state) {
  app.stage({ bg: 'innhill', weather: 'stars', music: 'lamp' });
  const [hanja, prefix, meaning] = EPITHET[topHeart(state)];
  const friend = closest(state);
  const facts = [['셋을 남긴 횟수', state.tally.reserve], ['이긴 싸움', state.tally.wins], ['꼭 맞게 비킨 횟수', state.tally.perfect]];
  return new Promise((resolve) => {
    root.replaceChildren(h('section', { class: 'ending' },
      h('p', {}, '강호는 그를 이렇게 불렀다.'),
      h('h1', {}, `${prefix} 장천객`), h('p', { class: 'hanja', lang: 'zh-Hant' }, `${hanja} 長天客`), h('p', {}, meaning),
      h('div', { class: 'friend' }, portrait(friend, 'laugh'), h('blockquote', {}, partingLine(friend), h('cite', {}, CHARACTERS[friend].name))),
      h('dl', {}, facts.map(([k, v]) => h('div', {}, h('dt', {}, k), h('dd', {}, String(v))))),
      h('button', { class: 'btn main', onclick: () => resolve() }, '등불은 꺼지지 않았다')));
    root.querySelector('.ending').scrollTop = 0;
  });
}

/** 이야기를 이어 간다. 장이 끝날 때마다 다음 장의 시작점을 남긴다. */
async function journey(app, first) {
  let state = first;
  for (;;) {
    const chapter = await loadChapter(state.chapter);
    if (!state.cursor) {
      app.persist({ current: state, starts: { ...app.data.starts, [state.chapter]: state } });
      app.stage({ ...state.stage, music: 'none' });
      await chapterCard(app, chapter);
    }
    const out = await playChapter(app, chapter, state);
    if (out.end === 'title') return;
    const upcoming = nextChapter(chapter.id);
    if (!upcoming) {
      app.persist({ current: null, last: out.state, finished: true });
      await ending(app, out.state);
      return;
    }
    state = { ...out.state, chapter: upcoming };
    app.persist({ current: state, unlocked: [...new Set([...app.data.unlocked, upcoming])] });
    if (!(await chapterEnd(app, chapter, upcoming))) return;
  }
}

async function main() {
  const app = createApp();
  // 터치는 손을 뗄 때부터 '사용자 동작'으로 치는 브라우저가 있어 여러 번 연다
  for (const type of ['pointerdown', 'pointerup', 'click', 'keydown']) addEventListener(type, () => app.audio.unlock(), { capture: true, passive: true });
  addEventListener('resize', () => app.backdrop.resize());
  document.addEventListener('visibilitychange', () => (document.hidden ? app.audio.suspend() : app.audio.resume()));
  for (;;) {
    const { state } = await titleScreen(app);
    try {
      await journey(app, state);
    } catch (error) {
      console.error(error);
      rewind(app);
      await troubleScreen();
    }
  }
}

/** 저장된 자리가 지금 각본과 맞지 않으면 그 장의 첫머리로 되돌린다. */
function rewind(app) {
  const { current, starts } = app.data;
  if (current) app.persist({ current: starts[current.chapter] ?? { ...current, cursor: null } });
}

function troubleScreen() {
  return new Promise((resolve) => root.replaceChildren(h('section', { class: 'chapter-end' },
    h('p', {}, '길이 끊겼습니다. 이야기는 마지막 자리에 저장되어 있습니다.'),
    h('button', { class: 'btn main', onclick: () => resolve() }, '첫 화면으로'))));
}

main();
