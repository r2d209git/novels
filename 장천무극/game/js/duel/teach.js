// 처음 만나는 조작을 그 자리에서 가르친다: 세상이 멈추고 한 줄, 그리고 눌러야 다시 흐른다.
import { canUlt, ultOf } from './techs.js';

const SOON = 0.36; // 금빛이 켜진 뒤, 눌러도 늦지 않은 때
const untilHit = (s) => (s.foe.state === 'windup' ? s.foe.move.hits[s.foe.done] - s.foe.st : Infinity);
const coming = (s, within, test = () => true) => untilHit(s) <= within && test(s.foe.move) && ['idle', 'charge', 'guard'].includes(s.me.state);
const saw = (events, type) => events.some((e) => e.type === type);

// need: 눌러야 할 단추 / 'let:단추'는 떼야 할 단추 / null은 아무 곳이나
const LESSONS = {
  dodge:   { need: 'dodge', text: '고리가 좁혀 오다 금빛이 되면, 비키기! 금빛일 때 누르면 늦지 않는다.', when: (s) => coming(s, SOON) },
  strike:  { need: 'strike', text: '틈이 열렸다. 치기를 누르고 있다가 떼라. 누르는 만큼 기를 낸다.', when: (s) => s.foe.state === 'open' && s.me.state === 'idle' && s.me.gi > 5 },
  regret:  { need: null, text: '기를 다 쏟으면 몸이 빈다. 숨이 돌아올 때까지 아무것도 할 수 없다.', when: (s, ev) => saw(ev, 'regret') },
  dart:    { need: 'dodge', text: '잇달아 온다. 고리가 금빛이 될 때마다 비켜라.', when: (s) => coming(s, SOON, (m) => m.type === 'dart') },
  feint:   { need: null, text: '속임이다. 몸짓은 보지 말고 고리를 보아라. 금빛이 진짜다.', when: (s, ev) => saw(ev, 'feint') },
  hold:    { need: 'strike', text: '치기를 누르고 있어라. 달빛 일곱이 손바닥에 모인다.', when: (s) => s.t > 0.2 && s.foe.state === 'idle' && s.me.state === 'idle' && s.me.gi > 9 },
  reserve: { need: 'let:strike', text: '금빛 셋만 남았다. 지금 손을 떼라. 일곱을 내고 셋을 남긴다.', when: (s) => s.me.state === 'charge' && s.me.gi - s.me.charge < 3.75 && s.me.gi - s.me.charge >= 3 },
  flow:    { need: 'guard', text: '장력이다. 흘리기를 눌러 받아라. 힘은 발바닥을 지나 땅으로 간다.', when: (s) => coming(s, 0.25, (m) => m.type === 'palm') },
  ocean:   { need: 'guard', text: '비켜도 닿는 손바닥이다. 흘리기를 눌러 받아라.', when: (s) => coming(s, 0.25, (m) => m.ocean) },
  circle:  { need: 'guard', text: '돌리기를 누른 채로 있어라. 받은 힘이 몸을 한 바퀴 돈다.', when: (s) => coming(s, 0.25) },
  closing: { need: 'let:guard', text: '원이 닫혔다. 떼라! 받은 힘이 돌아간다.', when: (s) => s.me.ring && s.me.ring.p >= 0.96 },
  pull:    { need: 'dodge', text: '당기는 힘은 원으로 받을 수 없다. 비켜라!', when: (s) => coming(s, SOON, (m) => m.type === 'pull') },
  wing:    { need: 'guard', text: '날개가 온다. 비키지 말고 받아라.', when: (s) => coming(s, 0.25) },
  sky:     { need: null, text: '하늘이 열렸다. 이제 받은 것은 어디로도 가지 않는다. 기가 셋은 있어야 하늘이 버틴다.', when: (s, ev) => saw(ev, 'awaken') },
  blade:   { need: 'dodge', text: '칼은 앞만 본다. 떨어지는 칼 안쪽으로 비켜 들어가라!', when: (s) => coming(s, SOON, (m) => m.blade) },
  beat:    { need: null, text: '박자를 들어라. 번쩍이는 음에만 칼이 있다. 빛 없는 음은 그냥 소리다.', when: (s, ev) => saw(ev, 'windup') },
  layers:  { need: 'guard', text: '열두 층이다. 펼치기를 눌러 받아라. 받을 때마다 하늘이 넓어진다.', when: (s) => coming(s, 0.25, (m) => m.ocean) },
  final:   { need: null, text: '그가 비었다. 셋을 남기고, 한 푼만 돌려주어라.', when: (s, ev) => saw(ev, 'empty') },
};
// 새 기술: 배운 장의 싸움에서 때가 왔을 때 한 번씩 알려 준다
const TECH_LESSONS = {
  combo: { need: 'strike', text: '틈이 열렸다. 치기를 짧게, 빠르게 세 번 두드려라!', when: (s) => s.t > 7 && s.foe.state === 'open' && s.me.state === 'idle' && s.me.gi > 6 },
  dash: { need: 'strike', text: '비켜 냈다. 지금 바로 치기! 옆을 파고든다.', when: (s) => s.me.chance?.kind === 'evade' },
  sand: { need: 'strike', text: '흘렸다. 지금 바로 치기! 그 힘까지 얹어 돌려준다.', when: (s) => s.me.chance?.kind === 'flow' },
  inside: { need: 'strike', text: '칼 안쪽이다. 지금 바로 치기!', when: (s) => s.me.chance?.kind === 'blade' },
  clash: { need: null, text: '맞붙었다. 아무 단추나 빠르게 두드려 밀어내라!', when: (s, ev) => saw(ev, 'clash') },
  ult: { need: 'ult', text: '기세가 가득 찼다. 가운데 단추를 눌러 큰 기술을 써라!', when: (s) => canUlt(s) && s.foe.state !== 'windup' },
};
Object.assign(LESSONS, TECH_LESSONS);
/** 상대가 가르치는 것 + 지금 쓸 수 있는 새 기술 */
export const lessonsFor = (def, s) => [...(def.teach ?? []), ...s.techs.filter((id) => TECH_LESSONS[id]), ...(ultOf(s.techs) ? ['ult'] : [])];
const FOLLOW = { hold: 'reserve', circle: 'closing', sky: 'wing' };
const learned = new Set();
export const forgetLessons = () => learned.clear();

export function createTeacher(ids, enabled = true) {
  const queue = enabled ? ids.flatMap((id) => (FOLLOW[id] ? [id, FOLLOW[id]] : [id])).filter((id) => !learned.has(id)) : [];
  let active = null;
  let age = 0;
  return {
    get active() { return active; },
    // 새로 가르칠 것이 있으면 그 수업을 돌려준다
    look(s, events) {
      if (active || s.over) return null;
      const i = queue.findIndex((id) => LESSONS[id].when(s, events));
      if (i < 0) return null;
      const [id] = queue.splice(i, 1);
      learned.add(id);
      active = { id, ...LESSONS[id] };
      age = 0;
      return active;
    },
    // 배운 대로 했는가
    answer(dt, input, tapped) {
      age += dt;
      const { need } = active;
      const done = need === null ? age > 0.5 && (tapped || Object.values(input.pressed).some(Boolean))
        : need.startsWith('let:') ? !input[need.slice(4)]
          : input.pressed[need];
      if (done) active = null;
      return done;
    },
    dismiss() { active = null; },
  };
}
export const buttonOf = (lesson) => lesson.need?.replace('let:', '') ?? null;
