import { FOES } from '../duel/index.js';
import { FOE_CHAPTER } from '../duel/techs.js';
import { MINIS } from '../mini/index.js';
import { runBattle } from './battle.js';
import { dojoPanel } from './panels.js';
import { newState } from './state.js';

const GAMES = [['escape', 1, '눈보라 숲'], ['escape', 2, '사막의 말'], ['archery', 1, '갈대밭'], ['archery', 2, '나담 과녁'],
  ['buh', 1, '몽골 씨름'], ['jade', 1, '옥패의 별자리'], ['dive', 1, '한수 강바닥'], ['dive', 2, '비우기'], ['evac', 1, '양주의 등불']];
const FRIENDLY_BOND = 5;

/** 이야기의 저장을 건드리지 않고 싸움을 고르고 치른다. 닫을 때까지 되풀이한다. */
export async function openDojo(app, home) {
  const duels = Object.entries(FOES).map(([foe, f]) => ({ step: { t: 'duel', foe, chapter: FOE_CHAPTER[foe], allies: f.ally ? [f.ally] : [] }, name: f.name, sub: f.title }));
  const games = GAMES.map(([game, level, sub]) => ({ step: { t: 'mini', game, level }, name: MINIS[game].name, sub }));
  for (;;) {
    const step = await dojoPanel(duels, games);
    if (!step) return;
    const foe = FOES[step.foe];
    if (foe) app.stage({ bg: foe.bg, weather: foe.weather ?? 'none', music: foe.music ?? 'battle' });
    const base = newState();
    const bond = Object.fromEntries(Object.keys(base.bond).map((id) => [id, FRIENDLY_BOND]));
    home.hidden = true;
    try {
      await runBattle(app, { ...base, bond, skills: foe?.arts ?? [] }, step);
    } finally {
      home.hidden = false;
      app.stage({ bg: 'innhill', weather: 'snow', music: 'lamp' });
    }
  }
}
