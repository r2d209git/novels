// 기술: 장을 지날수록 는다. 단추는 그대로이고 때와 자리가 기술을 바꾼다. 큰 기술(ult)은 기세가 차면 한 번 터진다.
import { ME, RESERVE, GI_MAX } from './rules.js';
import { foeHurt, openFoe } from './foe.js';

// ch: 배우는 장, needs: 있어야 할 무공. ult의 hits는 닿는 순간들(초), each는 한 번의 힘, open은 끝난 뒤 열리는 틈
export const TECHS = {
  combo:  { ch: 1, name: '잇단 주먹', how: '틈이 열리면 치기를 짧게 세 번. 마지막은 정강이 걷어차기.' },
  flour:  { ch: 1, name: '밀가루 자루', how: '눈앞이 하얘진 상대에게 긴 틈이 열린다.', ult: { hits: [0.55], each: 9, time: 1.1, open: 2.6 } },
  dash:   { ch: 2, name: '파고들기', how: '비켜 낸 바로 뒤에 치기. 옆을 스쳐 지나가며 벤다.' },
  arrows: { ch: 2, name: '각궁 속사', how: '숨 한 번 사이에 화살 세 대.', ult: { hits: [0.5, 0.72, 0.94], each: 7, time: 1.35, open: 1 } },
  clash:  { ch: 3, name: '힘겨루기', how: '맞붙으면 아무 단추나 빠르게 두드려 밀어낸다.' },
  seven:  { ch: 3, name: '일곱의 손바닥', how: '일곱을 한꺼번에 내고, 셋은 그대로 남는다.', needs: 'hangryong', ult: { hits: [0.75], each: 27, time: 1.35, open: 1.2 } },
  sand:   { ch: 4, name: '흘려 치기', how: '받아 흘린 바로 뒤에 치기. 그 힘까지 얹힌다.', needs: 'flow' },
  throw:  { ch: 5, name: '부흐 메치기', how: '잇단 주먹의 세 번째가 메치기로 바뀐다.' },
  sky5:   { ch: 5, name: '천창 메치기', how: '하늘이 보이도록 높이 메친다.', ult: { hits: [0.95], each: 30, time: 1.5, open: 1.8 } },
  wheel:  { ch: 6, name: '열 바퀴의 원', how: '한 바퀴가 돌면 열 바퀴가 돈다.', needs: 'circle', ult: { hits: [0.45, 0.6, 0.75, 0.9, 1.05, 1.25], each: 6, time: 1.6, open: 1.3 } },
  step:   { ch: 7, name: '사부의 걸음', how: '꼭 맞게 비키면 숨이 돌아와 몸이 조금 낫는다.' },
  bowl:   { ch: 8, name: '하늘의 그릇', how: '상대의 힘을 통째로 담는다. 몸도 낫는다.', needs: 'sky', ult: { hits: [0.6, 0.9, 1.2], each: 11, time: 1.6, open: 1.4, heal: 18 } },
  inside: { ch: 9, name: '칼 안으로', how: '도룡도를 비킨 뒤의 파고들기는 두 배로 깊다.' },
  five:   { ch: 10, name: '다섯의 화산', how: '함께 온 사람들이 차례로 몸을 날린다.', ult: { hits: [0.4, 0.65, 0.9, 1.15, 1.45], each: 8, time: 1.8, open: 1.6, heal: 10 } },
};
export const FOE_CHAPTER = { jinsam: 1, orak1: 1, assassin: 2, sohye: 3, orak2: 3, hasan: 4, sagara1: 5, janggunbo: 6, namgung1: 7, singjo: 8, namgung2: 9, hajokdo: 10, sagara2: 10 };
export const FRIENDS = ['soso', 'cheongwan', 'sohye', 'aisha', 'arana'];

/** 이 장, 이 무공으로 쓸 수 있는 기술의 id들 */
export const techsFor = (chapter, arts) => Object.keys(TECHS).filter((id) => TECHS[id].ch <= chapter && (!TECHS[id].needs || arts.includes(TECHS[id].needs)));
/** 지금 단추에 걸린 절기: 가장 나중에 배운 것 */
export const ultOf = (techs) => techs.filter((id) => TECHS[id].ult).at(-1) ?? null;

const COMBO_GAP = 1;      // 이 안에 이어 쳐야 잇단 주먹
const LIGHT = 2.2;        // 짧게 친 주먹
const CHANCE_TIME = 0.85; // 비키거나 흘린 뒤 이어 칠 수 있는 시간
const COMBO_FORCE = [1.3, 1.9, 4];
const SPIRIT = { perfect: 0.15, evade: 0.1, receive: 0.11, strike: 0.05, reserve: 0.09, tech: 0.1, clash: 0.2 };
const knows = (cx, id) => cx.s.techs.includes(id);

export function raise(cx, why) {
  const { s } = cx;
  if (s.spirit >= 1 || !ultOf(s.techs)) return;
  s.spirit = Math.min(1, s.spirit + SPIRIT[why]);
  if (s.spirit === 1) cx.emit('spirit');
}
export function giveChance(cx, kind) {
  const need = kind === 'flow' ? 'sand' : 'dash';
  if (knows(cx, need)) cx.s.me.chance = { kind, left: CHANCE_TIME };
}
export function stepChance(cx, dt) {
  const { me } = cx.s;
  if (me.chance) { me.chance = me.chance.left > dt ? { ...me.chance, left: me.chance.left - dt } : null; }
}

/** 이 한 번의 치기가 어떤 기술이 되는가. → {id, force} */
export function techOf(cx, spent, stance) {
  const { s } = cx;
  const { me } = s;
  const isOpen = stance === 'open' || stance === 'recover';
  const light = spent <= LIGHT;
  const linked = s.t - me.lastHit < COMBO_GAP;
  me.combo = light && isOpen && !s.foe.floored && knows(cx, 'combo') ? (linked ? me.combo + 1 : 1) : 0;
  me.lastHit = s.t;
  if (me.chance) {
    const { kind } = me.chance;
    me.chance = null;
    if (kind === 'flow') return { id: 'sand', force: 1.6 };
    return kind === 'blade' && knows(cx, 'inside') ? { id: 'inside', force: 2.4 } : { id: 'dash', force: 1.45 };
  }
  if (!me.combo) return { id: null, force: 1 };
  const force = COMBO_FORCE[me.combo - 1];
  if (me.combo < 3) return { id: null, force };
  me.combo = 0;
  return knows(cx, 'throw') ? { id: 'throw', force: force * 1.5 } : { id: 'kick', force };
}
export function finishTech(cx, id) {
  if (!id) return;
  raise(cx, 'tech');
  cx.emit('tech', { id });
  // 마무리가 여는 틈은 상대가 다시 일어설 때까지 한 번뿐이다. 아니면 영영 못 일어난다
  if ((id !== 'throw' && id !== 'kick') || cx.s.foe.floored) return;
  cx.s.foe.floored = true;
  openFoe(cx, id === 'throw' ? 1.6 : 1, id);
}

// ---- 절기
export const canUlt = (s) => s.spirit >= 1 && !s.act && !s.clash && s.foe.state !== 'empty' && !['regret', 'tangle'].includes(s.me.state);
export function startUlt(cx) {
  const { s } = cx;
  if (!canUlt(s)) return;
  const id = ultOf(s.techs);
  s.spirit = 0;
  s.stats.ults += 1;
  s.act = { id, t: 0, done: 0 };
  Object.assign(s.me, { state: 'idle', st: 0, charge: 0, ring: null, queued: false, buffer: 0, chance: null });
  cx.emit('ult', { id, name: TECHS[id].name, time: TECHS[id].ult.time });
}
export function stepUlt(cx, dt) {
  const { s, def } = cx;
  const { act, me } = s;
  const { ult } = TECHS[act.id];
  act.t += dt;
  while (act.done < ult.hits.length && act.t >= ult.hits[act.done]) {
    const dealt = foeHurt(cx, ult.each * (def.hollowBody ? 0.3 : 0.35 + 0.65 * (def.takes ?? 1)), 'ult');
    if (def.goal === 'endure') s.timeLeft = Math.max(0, s.timeLeft - 3 / ult.hits.length);
    act.done += 1;
    cx.emit('ultHit', { id: act.id, index: act.done - 1, last: act.done === ult.hits.length, dealt });
  }
  if (act.t < ult.time) return;
  s.act = null;
  me.hp = Math.min(ME.hp, me.hp + (ult.heal ?? 0) + (def.goal === 'layers' ? 15 : 0));
  me.gi = def.goal === 'layers' ? GI_MAX : Math.max(me.gi, RESERVE + 3);
  openFoe(cx, ult.open, 'ult');
}

// ---- 힘겨루기
const PUSH = 0.075, CLASH_TIME = 4;
const canClash = (cx) => knows(cx, 'clash') && cx.def.goal === 'beat' && !cx.def.hollowBody && !cx.def.beat && !cx.def.waterfall;
export function startClash(cx) {
  if (!canClash(cx)) return;
  const { s } = cx;
  s.clash = { p: 0.45, t: 0 };
  Object.assign(s.me, { state: 'idle', st: 0, charge: 0, ring: null, queued: false, buffer: 0 });
  Object.assign(s.foe, { state: 'clash', st: 0, move: null });
  cx.emit('clash');
}
export function stepClash(cx, dt, tapped) {
  const { s } = cx;
  const c = s.clash;
  c.t += dt;
  c.p = Math.min(1, c.p - cx.diff.press * dt + (tapped ? PUSH : 0));
  if (tapped) cx.emit('push', { p: c.p });
  if (c.p > 0 && c.p < 1 && c.t < CLASH_TIME) return;
  const won = c.p >= 0.5;
  s.clash = null;
  cx.emit('clashEnd', { won });
  if (won) { raise(cx, 'clash'); openFoe(cx, 2, 'clash'); foeHurt(cx, 7, 'clash'); return; }
  s.me.hp = Math.max(1, s.me.hp - 9 * cx.diff.power);
  s.me.state = 'hurt'; s.me.st = 0;
  Object.assign(s.foe, { state: 'idle', st: 0, wait: 0.9 });
}
