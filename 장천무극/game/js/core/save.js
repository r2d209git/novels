import { CHAPTERS } from '../data/index.js';

const KEY = 'jangcheon.v1';
const EMPTY = { current: null, starts: {}, unlocked: ['ch01'], finished: false };
export const DEFAULT_SETTINGS = { music: 0.6, sfx: 0.8, speed: 'normal', difficulty: 'normal' };

let memory = null; // 저장소가 막힌 곳(사생활 보호 창 등)에서 쓰는 대체 기억
let blocked = false;

const isObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const isChapter = (id) => CHAPTERS.some((c) => c.id === id);
/** 저장된 놀이 상태가 쓸 수 있는 모양인지 본다. 아니면 그 자리만 버린다. */
const usable = (s) => (isObject(s) && isChapter(s.chapter) && isObject(s.stage) && isObject(s.flags)
  && isObject(s.heart) && isObject(s.bond) && isObject(s.tally)
  && [s.items, s.skills, s.met].every(Array.isArray) ? s : null);

function read() {
  try {
    const raw = localStorage.getItem(KEY);
    const data = raw ? JSON.parse(raw) : memory;
    return isObject(data) ? data : {};
  } catch {
    blocked = true;
    return memory ?? {};
  }
}

export function load() {
  const data = read();
  const unlocked = (Array.isArray(data.unlocked) ? data.unlocked : []).filter(isChapter);
  const starts = Object.entries(isObject(data.starts) ? data.starts : {}).filter(([id, s]) => usable(s)?.chapter === id);
  return {
    ...EMPTY, ...data,
    current: usable(data.current),
    last: usable(data.last),
    starts: Object.fromEntries(starts),
    unlocked: unlocked.length ? unlocked : EMPTY.unlocked,
    settings: { ...DEFAULT_SETTINGS, ...data.settings },
  };
}

export function store(data) {
  memory = data;
  try {
    localStorage.setItem(KEY, JSON.stringify(data));
  } catch {
    blocked = true;
  }
}

export const isBlocked = () => blocked;
