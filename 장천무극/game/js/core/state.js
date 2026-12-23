// 놀이 상태. 모두 순수 함수이며 새 객체를 돌려준다.
export const COMPANIONS = ['soso', 'cheongwan', 'sohye', 'aisha', 'arana'];
export const HEARTS = ['in', 'ji', 'yong'];
export const MAX_BOND = 10;

const START_BOND = 1;
const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));

export function newState() {
  return {
    version: 1,
    chapter: 'ch01',
    cursor: null,
    stage: { bg: 'black', weather: 'none', music: 'none' },
    flags: {},
    heart: { in: 0, ji: 0, yong: 0 },
    bond: Object.fromEntries(COMPANIONS.map((c) => [c, c === 'soso' ? START_BOND + 1 : 0])),
    met: ['sobaek'],
    items: [],
    skills: [],
    tally: { perfect: 0, reserve: 0, hitsTaken: 0, wins: 0, skipped: 0 },
  };
}

const addOnce = (list, id) => (list.includes(id) ? list : [...list, id]);

export const addItem = (s, id) => ({ ...s, items: addOnce(s.items, id) });
export const addSkill = (s, id) => ({ ...s, skills: addOnce(s.skills, id) });
export const setFlag = (s, id, value = true) => ({ ...s, flags: { ...s.flags, [id]: value } });
export const setStage = (s, patch) => ({ ...s, stage: { ...s.stage, ...patch } });
export const meet = (s, who) => (s.met.includes(who) ? s : { ...s, met: [...s.met, who] });

export function applyChoice(s, option) {
  const heart = option.heart in s.heart
    ? { ...s.heart, [option.heart]: s.heart[option.heart] + 1 } : s.heart;
  const bond = { ...s.bond };
  for (const [who, n] of Object.entries(option.bond ?? {})) {
    if (who in bond) bond[who] = clamp(bond[who] + n, 0, MAX_BOND);
  }
  const flags = option.flag ? { ...s.flags, [option.flag]: true } : s.flags;
  return { ...s, heart, bond, flags };
}

export function recordBattle(s, result, stats = {}) {
  const t = s.tally;
  return setFlag({
    ...s,
    tally: {
      ...t,
      perfect: t.perfect + (stats.perfect ?? 0),
      reserve: t.reserve + (stats.reserve ?? 0),
      hitsTaken: t.hitsTaken + (stats.hitsTaken ?? 0),
      wins: t.wins + (result === 'win' ? 1 : 0),
      skipped: t.skipped + (result === 'skip' ? 1 : 0),
    },
  }, 'lastWin', result === 'win');
}

export function topHeart(s) {
  return HEARTS.reduce((best, h) => (s.heart[h] > s.heart[best] ? h : best), 'in');
}

export function closest(s) {
  return COMPANIONS.reduce((best, c) => (s.bond[c] > s.bond[best] ? c : best), 'soso');
}
