// 사람 흉내. 눈으로 본 것(이벤트)에 늦게, 틀리기도 하며 반응한다. 시험과 '본보기'에 쓴다.
import { guardArt } from './engine.js';
import { DIFFICULTY, RESERVE } from './rules.js';

export const BOTS = {
  novice:  { react: 0.36, jitter: 0.10, miss: 0.24, slip: 0.22, bite: 0.35, greed: 0.22, patience: 6.0, tap: 0.06 },
  average: { react: 0.31, jitter: 0.07, miss: 0.12, slip: 0.13, bite: 0.18, greed: 0.10, patience: 6.8, tap: 0.08 },
  expert:  { react: 0.25, jitter: 0.03, miss: 0.02, slip: 0.05, bite: 0.03, greed: 0.0,  patience: 7.5, tap: 0.1 },
};

export function createBot(level = 'average', rand = Math.random) {
  const k = BOTS[level];
  let plan = [];       // {at, act}
  let dodgeNow = false, guard = false, strike = false, target = 0, allyNow = false, nerve = 0;
  const later = (at, act) => plan.push({ at, act });
  const gauss = () => (rand() + rand() + rand() - 1.5) * 1.15;

  function see(s, e) {
    const delay = Math.max(0.12, k.react + gauss() * k.jitter);
    if (e.type === 'glint') onGlint(s, e, delay);
    if (e.type === 'feint' && rand() < k.bite) later(e.t + 0.1, () => { dodgeNow = true; });
    if (e.type === 'receive' && e.art === 'circle') later(e.t + 0.85 + gauss() * (0.05 + k.slip * 0.4), () => { guard = false; });
    else if (e.type === 'receive') later(e.t + 0.3, () => { guard = false; });
    if (e.type === 'hurt' || e.type === 'evade') guard = false;
  }

  function onGlint(s, e, delay) {
    if (rand() < k.miss) return;
    const art = guardArt(s);
    const mustDodge = (e.move === 'pull' || e.blade) && art !== 'sky';
    const likes = e.ocean || e.move === 'palm' || e.move === 'pull' || (art === 'circle' && e.move === 'thrust') || (art === 'sky' && e.move !== 'sweep');
    const useGuard = art && !mustDodge && likes && s.me.gi >= RESERVE - 0.4;
    later(e.t + delay, () => { strike = false; if (useGuard) guard = true; else { guard = false; dodgeNow = true; } });
    if (useGuard) later(e.t + 1.6, () => { if (!s.me.ring) guard = false; });
  }

  function think(s) {
    const left = s.me.gi - s.me.charge;
    if (strike) {
      if (s.me.state !== 'charge' && s.me.state !== 'idle') { strike = false; return; }
      if (left <= Math.max(target, DIFFICULTY[s.difficulty].keep ? RESERVE + 0.02 : 0)) strike = false;
      return;
    }
    if (guard || s.me.state !== 'idle' || plan.length) return;
    const chance = s.foe.state === 'open' || s.foe.state === 'recover' || s.foe.state === 'empty';
    const enough = s.me.gi >= (chance ? 5 : k.patience + 2);
    if (!enough || s.t < nerve) return;
    nerve = s.t + 0.25;
    if (!chance && rand() < 0.6) return;
    strike = true;
    const hasReserve = s.arts.includes('hangryong');
    target = rand() < k.greed ? 1.5 : hasReserve ? 3.5 + gauss() * k.slip * 2 : 3.6 + gauss() * k.slip * 2;
  }

  return function act(s, events) {
    events.forEach((e) => see(s, e));
    const due = plan.filter((p) => p.at <= s.t);
    plan = plan.filter((p) => p.at > s.t);
    due.forEach((p) => p.act());
    think(s);
    allyNow = Boolean(s.ally && !s.ally.used && s.t > 5 && (s.me.hp < 50 || s.me.state === 'regret'));
    const input = { strike, guard, dodge: dodgeNow, ally: allyNow, ult: s.spirit >= 1 && rand() < 0.03, tap: Boolean(s.clash) && rand() < k.tap };
    dodgeNow = false;
    return input;
  };
}

// 아무 생각 없이 두드리는 손
export function createMasher(rand = Math.random) {
  let strike = false, guard = false;
  return () => {
    if (rand() < 0.09) strike = !strike;
    if (rand() < 0.04) guard = !guard;
    const dodge = rand() < 0.06;
    return { strike, guard, dodge, ally: rand() < 0.01, ult: rand() < 0.03, tap: dodge || rand() < 0.05 };
  };
}
export const createIdler = () => () => ({});
