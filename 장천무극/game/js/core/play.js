import { h, wait, openPanel, guarded } from './dom.js';
import { advance, startCursor, takeOption, takeBranch } from './reader.js';
import { addItem, addSkill, applyChoice, meet, recordBattle, setStage } from './state.js';
import { portrait, backlogPanel, codexPanel, menuPanel, settingsPanel } from './panels.js';
import { runBattle } from './battle.js';
import { CHARACTERS } from '../data/characters.js';
import { ITEMS } from '../data/items.js';
import { SKILLS } from '../data/skills.js';

const LETTER_MS = { slow: 48, normal: 24, instant: 0 };
const FAST_MS = 70;
const LOG_LIMIT = 200;

/** 한 장을 끝까지 보여 준다. → {end:'chapter', state} 또는 {end:'title'} */
export async function playChapter(app, chapter, initial) {
  const view = createView(app, chapter);
  const life = new AbortController();
  let state = initial;
  let leave = false;
  let fast = false;
  let holding = null; // 겹창이 열려 있는 동안 이야기를 붙잡아 두는 약속
  const log = [];

  const tapWaiters = new Set();
  const tap = () => { for (const f of [...tapWaiters]) f(); };
  const nextTap = () => new Promise((resolve) => {
    const done = () => { tapWaiters.delete(done); resolve(); };
    tapWaiters.add(done);
    if (life.signal.aborted) done();
  });
  const quit = () => { leave = true; life.abort(); tap(); view.cancelChoice(); };
  const setFast = (on) => { fast = on; view.fast.setAttribute('aria-pressed', String(on)); if (on) tap(); };

  view.stage.addEventListener('click', () => (fast ? setFast(false) : tap()), { signal: life.signal });
  document.addEventListener('keydown', (e) => {
    if (e.repeat || document.querySelector('.arena-frame')) return;
    if (e.key === 'Escape') { openMenu(); return; }
    if (e.target.closest?.('button')) return;
    if (e.key === ' ' || e.key === 'Enter' || e.key === 'ArrowRight') { e.preventDefault(); tap(); }
  }, { signal: life.signal });
  view.fast.addEventListener('click', () => setFast(!fast));
  view.back.addEventListener('click', () => { setFast(false); hold(() => backlogPanel(log)); });
  view.menu.addEventListener('click', openMenu);

  async function hold(show) {
    if (holding) return;
    holding = show();
    try { await holding; } finally { holding = null; view.focus(); }
  }

  function openMenu() {
    setFast(false);
    return hold(runMenu);
  }

  async function runMenu() {
    const pick = await menuPanel();
    if (pick === 'codex') await codexPanel(state);
    if (pick === 'settings') await settingsPanel(app);
    if (pick === 'title') quit();
  }

  async function speak({ who, name, text, mood }) {
    const label = who ? (name ?? CHARACTERS[who]?.name ?? '') : '';
    log.push({ name: label, text });
    if (log.length > LOG_LIMIT) log.shift();
    view.speaker(who, label, mood);
    const letters = [...text];
    const pace = fast ? 0 : LETTER_MS[app.data.settings.speed];
    if (pace > 0) {
      let hurried = false;
      const hurry = () => { hurried = true; };
      tapWaiters.add(hurry);
      view.beginText(text);
      for (let i = 1; i <= letters.length && !hurried && !life.signal.aborted; i += 1) {
        view.reveal(letters.slice(0, i).join(''), letters.slice(i).join(''));
        await wait(/[.…?!,]/.test(letters[i - 1]) ? pace * 4 : pace);
      }
      tapWaiters.delete(hurry);
    }
    view.finishText(text);
    if (fast) await Promise.race([wait(FAST_MS), nextTap()]);
    else await nextTap();
    if (!fast) app.audio.sfx('page');
  }

  async function gain(kind, entry) {
    app.audio.sfx(kind === '무공' ? 'qi' : 'seal');
    log.push({ name: '', text: `${kind}: ${entry.name}` });
    await openPanel(entry.name, (close) => h('button', { class: 'gain', 'data-focus': true, onclick: guarded(() => close()) },
      h('small', {}, kind === '무공' ? '무공을 깨우치다' : '품에 넣다'), h('b', {}, entry.name),
      entry.hanja ? h('span', { lang: 'zh-Hant' }, entry.hanja) : null, h('p', {}, entry.note)));
  }

  function restage(patch) {
    state = setStage(state, patch);
    app.stage(state.stage);
  }

  const handlers = {
    narr: (step) => speak(step),
    say: (step) => { state = meet(state, step.who); return speak(step); },
    bg: (step) => { restage({ bg: step.id, weather: step.weather ?? 'none' }); view.speaker(null); return wait(fast ? 0 : 500, life.signal); },
    music: (step) => restage({ music: step.id }),
    sfx: (step) => { if (!fast) app.audio.sfx(step.id); },
    item: (step) => { state = addItem(state, step.id); return gain('소지품', ITEMS[step.id]); },
    skill: (step) => { state = addSkill(state, step.id); return gain('무공', SKILLS[step.id]); },
    title: async (step) => {
      log.push({ name: '', text: [step.text, step.sub].filter(Boolean).join(' — ') });
      await view.bigTitle(step, fast ? wait(500) : Promise.race([nextTap(), wait(5200, life.signal)]));
    },
    if: (step, r) => { state = { ...state, cursor: takeBranch(state.cursor, r.path, Boolean(state.flags[step.flag])) }; },
    choice: async (step, r) => {
      setFast(false);
      const i = await view.choose(step);
      if (i === null) return;
      const option = step.options[i];
      app.audio.sfx('choice');
      log.push({ name: '선택', text: option.text });
      const before = state.bond;
      state = applyChoice(state, option);
      state = { ...state, cursor: takeOption(state.cursor, r.path, i, option) };
      view.bondNotice(before, state.bond);
    },
    duel: (step) => fight(step),
    mini: (step) => fight(step),
  };

  async function fight(step) {
    setFast(false);
    view.hide(true);
    const { result, stats } = await runBattle(app, state, step);
    view.hide(false);
    app.stage(state.stage);
    if (result === 'leave') { quit(); return; }
    state = recordBattle(state, result, stats);
  }

  try {
    if (!state.cursor) state = { ...state, cursor: startCursor(chapter.start) };
    app.stage(state.stage);
    enterScene(state.cursor.scene, isSceneStart(state.cursor));
    while (!leave) {
      if (holding) { await holding; continue; }
      const before = state.cursor;
      const r = advance(chapter, before);
      if (r.end) return { end: 'chapter', state: { ...state, cursor: null } };
      if (r.entered) enterScene(r.cursor.scene, true);
      // 저장은 이 step을 보여 주기 직전의 자리로. 다시 열면 같은 대사부터 이어진다.
      app.saveCurrent({ ...state, cursor: r.entered ? startCursor(r.cursor.scene) : before });
      state = { ...state, cursor: r.cursor };
      const handler = handlers[r.step.t];
      if (!handler) throw new Error(`${chapter.id}: 모르는 step '${r.step.t}'`);
      await handler(r.step, r);
    }
    return { end: 'title' };
  } finally {
    life.abort();
    view.root.remove();
  }

  function enterScene(id, fresh) {
    if (!fresh) return;
    const scene = chapter.scenes[id];
    if (!scene) return;
    view.speaker(null);
    restage({ bg: scene.bg ?? state.stage.bg, weather: scene.weather ?? 'none', music: scene.music ?? state.stage.music });
  }
}

const isSceneStart = (cursor) => cursor.frames.length === 1 && cursor.frames[0].i === 0 && cursor.frames[0].path.length === 1;

function createView(app, chapter) {
  const small = (text) => h('button', { class: 'tool' }, text);
  const back = small('지난 글');
  const fast = small('빨리');
  const menu = small('메뉴');
  const actor = h('div', { class: 'actor' });
  const nameEl = h('p', { class: 'name' });
  const shown = h('span');
  const rest = h('span', { class: 'rest' });
  const textEl = h('p', { class: 'text', 'aria-hidden': 'true' }, shown, rest);
  const live = h('p', { class: 'visually-hidden', 'aria-live': 'polite' });
  const box = h('div', { class: 'box' }, nameEl, textEl);
  const choices = h('div', { class: 'choices', role: 'group' });
  const notice = h('p', { class: 'notice', role: 'status' });
  const stage = h('div', { class: 'stage', tabindex: '-1' }, actor, box);
  const root = h('section', { class: 'play', 'aria-label': `제${chapter.no}장 ${chapter.title}` },
    stage, h('header', { class: 'bar' }, h('span', { class: 'where' }, `제${chapter.no}장 `, h('b', {}, chapter.hanja)), back, fast, menu), choices, notice, live);
  document.getElementById('app').replaceChildren(root);

  let current = '';
  let cancel = null;

  function speaker(who, label = '', mood = 'calm') {
    const key = who ? `${who}/${mood}` : '';
    box.classList.toggle('narr', !who);
    nameEl.textContent = label;
    nameEl.style.color = who ? `var(--${CHARACTERS[who]?.tone ?? 'moon'})` : '';
    if (key === current) return;
    const samePerson = current.split('/')[0] === who;
    current = key;
    actor.replaceChildren();
    actor.classList.toggle('left', who === 'sobaek');
    if (!who) return;
    const figure = portrait(who, mood);
    if (samePerson) figure.classList.add('still');
    actor.append(figure);
  }

  return {
    root, stage, back, fast, menu, speaker,
    focus: () => (choices.querySelector('.prompt') ?? stage).focus({ preventScroll: true }),
    hide: (on) => { root.classList.toggle('hidden', on); root.inert = on; },
    beginText: () => box.classList.remove('done'),
    reveal: (a, b) => { shown.textContent = a; rest.textContent = b; },
    finishText: (text) => {
      shown.textContent = text; rest.textContent = '';
      live.textContent = `${nameEl.textContent} ${text}`;
      box.classList.add('done');
    },
    async bigTitle({ text, sub }, until) {
      const el = h('div', { class: 'big-title' }, h('b', {}, text), sub ? h('span', {}, sub) : null);
      stage.append(el);
      box.classList.add('gone');
      actor.replaceChildren();
      current = '';
      await until;
      el.remove();
      box.classList.remove('gone');
    },
    cancelChoice: () => cancel?.(),
    choose: (step) => new Promise((resolve) => {
      const finish = (i) => { cancel = null; choices.replaceChildren(); root.classList.remove('choosing'); stage.focus({ preventScroll: true }); resolve(i); };
      cancel = () => finish(null);
      root.classList.add('choosing');
      const list = step.options.map((o, i) => h('button', { class: 'option', onclick: guarded(() => finish(i)) }, o.text));
      const prompt = h('p', { class: 'prompt', tabindex: '-1' }, step.prompt ?? '어떻게 할까');
      choices.setAttribute('aria-label', prompt.textContent);
      choices.replaceChildren(prompt, ...list);
      prompt.focus({ preventScroll: true });
    }),
    bondNotice(before, after) {
      const up = Object.keys(after).filter((k) => after[k] > before[k]).map((k) => CHARACTERS[k].name);
      if (!up.length) return;
      notice.textContent = `${up.join(', ')} — 인연이 깊어졌다`;
      notice.classList.remove('show');
      void notice.offsetWidth; // 같은 알림이 이어져도 움직임을 다시 시작하게 한다
      notice.classList.add('show');
    },
  };
}
