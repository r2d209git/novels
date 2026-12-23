import { CREDIT, TRACKS } from '../art/audio-music.js';
import { h, openPanel } from './dom.js';
import { CHARACTERS, PARTING } from '../data/characters.js';
import { ITEMS } from '../data/items.js';
import { SKILLS } from '../data/skills.js';
import { CHAPTERS } from '../data/index.js';
import { portraitSVG } from '../art/portraits.js';
import { COMPANIONS, MAX_BOND } from './state.js';

const closeButton = (close, text = '닫기') => h('button', { class: 'btn', onclick: () => close() }, text);

/** 초상은 우리 코드가 만든 SVG라 마크업으로 넣어도 안전하다. */
export function portrait(who, mood = 'calm') {
  const box = h('div', { class: 'portrait', 'aria-hidden': 'true' });
  box.innerHTML = portraitSVG(who, mood);
  return box;
}

export function confirmPanel(question, yes, no = '아니오') {
  return openPanel(question, (close) => h('div', { class: 'sheet small' },
    h('p', { class: 'ask' }, question),
    h('div', { class: 'row' },
      h('button', { class: 'btn', onclick: () => close(false) }, no),
      h('button', { class: 'btn main', 'data-focus': true, onclick: () => close(true) }, yes))));
}

function choiceRow(label, options, current, onPick) {
  const buttons = options.map(([value, text]) => h('button', {
    class: 'seg', 'aria-pressed': String(value === current),
    onclick: (e) => {
      buttons.forEach((b) => b.setAttribute('aria-pressed', String(b === e.currentTarget)));
      onPick(value);
    },
  }, text));
  return h('div', { class: 'setting' }, h('span', {}, label), h('div', { class: 'segs', role: 'group', 'aria-label': label }, buttons));
}

function slider(label, id, value, onInput) {
  return h('div', { class: 'setting' }, h('label', { for: id }, label),
    h('input', { id, type: 'range', min: 0, max: 1, step: 0.05, value, oninput: (e) => onInput(Number(e.target.value)) }));
}

export function settingsPanel(app, note = '') {
  const change = (patch) => app.changeSettings(patch);
  const s = app.data.settings;
  return openPanel('설정', (close) => h('div', { class: 'sheet' },
    h('h2', {}, '설정'),
    slider('음악', 'set-music', s.music, (music) => change({ music })),
    slider('소리', 'set-sfx', s.sfx, (sfx) => { change({ sfx }); app.audio.sfx('tap'); }),
    choiceRow('글 빠르기', [['slow', '느리게'], ['normal', '보통'], ['instant', '한 번에']], s.speed, (speed) => change({ speed })),
    choiceRow('싸움', [['easy', '순하게'], ['normal', '보통'], ['hard', '매섭게']], s.difficulty, (difficulty) => change({ difficulty })),
    choiceRow('흔들림과 번쩍임', [[false, '그대로'], [true, '줄이기']], s.calm, (calm) => change({ calm })),
    note ? h('p', { class: 'hint' }, note) : null,
    h('p', { class: 'credit' }, '음악 ', h('a', { href: CREDIT.site, target: '_blank', rel: 'noopener' }, CREDIT.by), ' (', h('a', { href: CREDIT.licenseUrl, target: '_blank', rel: 'noopener' }, CREDIT.license), '), 길이를 다듬어 씀', h('br'), Object.values(TRACKS).join(' · ')),
    closeButton(close)));
}

function bondRow(state, id) {
  const c = CHARACTERS[id];
  const n = state.bond[id];
  return h('li', { class: 'bond' }, portrait(id),
    h('div', {}, h('h3', {}, c.name, ' ', h('small', {}, c.hanja ?? '')), h('p', {}, c.note),
      h('div', { class: 'pips', role: 'img', 'aria-label': `인연 ${n} / ${MAX_BOND}` },
        Array.from({ length: MAX_BOND }, (_, i) => h('i', { class: i < n ? 'on' : '' })))));
}

const noteRow = (entry) => h('li', { class: 'note' },
  h('h3', {}, entry.name, ' ', h('small', {}, entry.hanja ?? '')), h('p', {}, entry.note));

export function codexPanel(state) {
  const met = COMPANIONS.filter((c) => state.met.includes(c));
  const others = state.met.filter((id) => !COMPANIONS.includes(id) && CHARACTERS[id]?.note);
  const tabs = {
    인연: met.length ? met.map((id) => bondRow(state, id)) : [h('li', { class: 'empty' }, '아직 길 위에 혼자다.')],
    무공: state.skills.length ? state.skills.map((id) => noteRow(SKILLS[id])) : [h('li', { class: 'empty' }, '아직 배운 것이 없다. 국수는 잘 민다.')],
    소지품: state.items.length ? state.items.map((id) => noteRow(ITEMS[id])) : [h('li', { class: 'empty' }, '빈손이다.')],
    인물: others.map((id) => noteRow(CHARACTERS[id])),
  };
  return openPanel('강호록', (close) => {
    const list = h('ul', { class: 'codex-list', tabindex: '0' });
    const buttons = Object.keys(tabs).map((name) => h('button', { class: 'seg', onclick: () => pick(name) }, name));
    const pick = (name) => {
      buttons.forEach((b) => b.setAttribute('aria-pressed', String(b.textContent === name)));
      list.replaceChildren(...tabs[name]);
      list.scrollTop = 0;
    };
    pick('인연');
    return h('div', { class: 'sheet tall' }, h('h2', {}, '강호록'), h('div', { class: 'segs' }, buttons), list, closeButton(close));
  });
}

export function backlogPanel(log) {
  return openPanel('지난 이야기', (close) => {
    const list = h('ol', { class: 'log', tabindex: '0' }, log.map((l) => h('li', {}, l.name ? h('b', {}, l.name) : null, l.text)));
    requestAnimationFrame(() => { list.scrollTop = list.scrollHeight; });
    return h('div', { class: 'sheet tall' }, h('h2', {}, '지난 이야기'), list, closeButton(close));
  });
}

export function chaptersPanel(app) {
  return openPanel('장 고르기', (close) => h('div', { class: 'sheet tall' }, h('h2', {}, '열 장의 이야기'),
    h('ol', { class: 'chapters' }, CHAPTERS.map((c) => {
      const open = app.data.unlocked.includes(c.id);
      return h('li', {}, h('button', { disabled: !open, onclick: () => close(c.id) },
        h('b', {}, c.hanja), h('span', {}, open ? c.title : '아직 가지 않은 길')));
    })), closeButton(close)));
}

/** 연무장: 이야기와 상관없이 바로 싸우고 놀 수 있는 곳. → step 또는 undefined */
export function dojoPanel(duels, games) {
  const row = ({ step, name, sub }, close) => h('li', {}, h('button', { onclick: () => close(step) }, h('b', {}, name), h('span', {}, sub)));
  return openPanel('연무장', (close) => h('div', { class: 'sheet tall' }, h('h2', {}, '연무장'),
    h('div', { class: 'chapters dojo', tabindex: '0' },
      h('h3', {}, '결투'), h('ul', {}, duels.map((d) => row(d, close))),
      h('h3', {}, '놀이'), h('ul', {}, games.map((g) => row(g, close)))),
    closeButton(close)));
}

export function menuPanel() {
  const entry = (close, value, text, extra = {}) => h('button', { class: 'btn', onclick: () => close(value), ...extra }, text);
  return openPanel('메뉴', (close) => h('div', { class: 'sheet small' },
    entry(close, undefined, '이어서 보기', { 'data-focus': true }), entry(close, 'codex', '강호록'),
    entry(close, 'settings', '설정'), entry(close, 'title', '첫 화면으로')));
}

export const partingLine = (id) => PARTING[id];
