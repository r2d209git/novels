// 놀이 여섯 가지의 문. 계약서 7절의 모양을 지킨다.
import { archeryGame } from './archery.js';
import { buhGame } from './buh.js';
import { pickDifficulty, pickLevel } from './common.js';
import { diveGame } from './dive.js';
import { escapeGame } from './escape.js';
import { evacGame } from './evac.js';
import { jadeGame } from './jade.js';
import { runStage } from './stage.js';

export const MINIS = {
  escape: { name: '도주', levels: 2, how: ['위아래로 밀어 길을 바꿉니다. 화면 왼쪽을 누르면 위, 오른쪽은 아래.', '붉은 줄이 비치면 뒤에서 비수가 날아옵니다.', '빛나는 것 셋을 주우면 숨 하나가 돌아옵니다.'] },
  archery: { name: '활', levels: 2, how: ['아래로 당겨 겨누고, 놓으면 날아갑니다.', '초록 꼬리만큼 바람에 밀립니다. 반대로 겨누십시오.', '사람은 쏘지 않습니다. 빛나는 것만 맞힙니다.'] },
  buh: { name: '부흐', levels: 1, how: ['상대가 쏠리는 쪽으로 손가락을 함께 기울입니다.', '「틈」이 보이면 아래로 당깁니다.', '바위처럼 멈추면 가만히 기다립니다.'] },
  jade: { name: '옥패', levels: 1, how: ['물에 비친 별은 위아래가 뒤집혀 있습니다.', '물속에서 반짝이는 차례대로 옥패의 별을 잇습니다.', '비치지 않는 별을 누르면 물결이 입니다.'] },
  dive: { name: '숨의 원', levels: 2, how: ['원이 커질 때 누르고, 작아질 때 뗍니다.', '무엇이 부르더라도 셋은 남기십시오.'] },
  evac: { name: '피난', levels: 1, how: ['등불을 누르면 켜지고, 사람들이 빛을 따라옵니다.', '불 꺼진 자리에 멈춘 사람은 순찰에게 보이지 않습니다.', '세 골목을 지나 수문까지 이끄십시오.'] },
};

/** 위쪽이 그림으로 찬 놀이는 글줄을 아래에 둔다. */
const LOW_LINES = new Set(['jade', 'evac']);
const GAMES = { escape: escapeGame, archery: archeryGame, buh: buhGame, jade: jadeGame, dive: diveGame, evac: evacGame };

/** @returns {Promise<{result:'win'|'lose'|'quit', score:number}>} */
export function startMini(host, { game, level = 1, difficulty = 'normal', seed, ...opts } = {}) {
  const info = Object.hasOwn(MINIS, game ?? '') ? MINIS[game] : null;
  if (!info) return Promise.reject(new Error(`모르는 놀이입니다: ${game}`));
  const cfg = {
    level: pickLevel(level, info.levels),
    difficulty: pickDifficulty(difficulty),
    seed: seed ?? Math.floor(Math.random() * 1e9),
  };
  return runStage(host, { name: info.name, isLineLow: LOW_LINES.has(game), create: (stage) => GAMES[game](stage, cfg) }, opts);
}
