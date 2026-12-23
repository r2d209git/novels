// 결투의 수치와 공격의 생김새. 시간은 모두 초.
export const GI_MAX = 10;
export const RESERVE = 3;
export const GRIP = 4; // 셋과 넷 사이: 유회(有悔)의 자리

export const DIFFICULTY = {
  easy:   { tempo: 0.82, power: 0.55, lead: 0.60, perfect: 0.26, grip: 0.62, fresh: 0.80, ring: 0.26, safe: 1.3, foeHp: 0.85, gap: 1.3 },
  normal: { tempo: 1.0,  power: 0.8,  lead: 0.46, perfect: 0.20, grip: 0.44, fresh: 0.60, ring: 0.18, safe: 1.05, foeHp: 1.0,  gap: 1.0 },
  hard:   { tempo: 1.14, power: 1.12, lead: 0.38, perfect: 0.15, grip: 0.30, fresh: 0.48, ring: 0.12, safe: 1, foeHp: 1.15, gap: 0.8 },
};

export const ME = {
  hp: 100,
  regen: 1.4,
  chargeRate: 9,
  minCharge: 1,
  strikeTime: 0.24,
  dodgeSafe: 0.34,       // 비키는 동안 닿지 않는 시간
  sweepSafe: 0.21,       // 쓸기는 더 짧다
  dodgeTime: 0.38,
  whiffTime: 0.34,       // 헛걸음 뒤의 빈틈
  regretTime: 1.5,
  hurtTime: 0.32,
  tangleTime: 0.6,
  wardTime: 1.5,         // 남긴 셋이 몸을 지키는 시간
  buffer: 0.16,
  ringTime: 0.85,        // 원이 한 바퀴 도는 시간
  guardDrain: 0.8,
};

export const FOE_TAKES = { idle: 0.5, windup: 0.8, recover: 1.05, open: 1.5, empty: 1 };

// type은 몸짓(포즈)과 받는 법을 정한다. hits: 맞는 순간들, hollow: 칼이 실리지 않은 소리
export const MOVES = {
  cane:   { type: 'thrust', label: '지팡이', hits: [0.85], power: 6, recover: 0.7 },
  caneSweep: { type: 'sweep', label: '지팡이 쓸기', hits: [0.95], power: 7, recover: 0.8 },
  caneHard: { type: 'thrust', label: '지팡이', hits: [0.8], power: 13, recover: 0.65 },
  caneTwin: { type: 'dart', label: '잇단 지팡이', hits: [0.75, 1.2], power: 10, recover: 0.65 },
  caneWide: { type: 'sweep', label: '지팡이 쓸기', hits: [0.95], power: 13, recover: 0.75 },
  caneTrick: { type: 'feint', label: '속임', hits: [1.2], fake: 0.5, power: 12, recover: 0.7 },
  plum1:  { type: 'thrust', label: '아미검', hits: [0.8], power: 10, recover: 0.6 },
  plum2:  { type: 'dart',   label: '잇단 검', hits: [0.8, 1.26], power: 9, recover: 0.65 },
  plum3:  { type: 'dart',   label: '갈라지는 검', hits: [0.8, 1.2, 1.6], power: 9, recover: 0.7 },
  plumTrick: { type: 'feint', label: '속임', hits: [1.25], fake: 0.55, power: 13, recover: 0.7 },
  plumSweep: { type: 'sweep', label: '구름 가르기', hits: [0.95], power: 11, recover: 0.75 },
  thrust: { type: 'thrust', label: '찌르기', hits: [0.85], power: 13, recover: 0.6 },
  sweep:  { type: 'sweep',  label: '쓸기',   hits: [1.0],  power: 14, recover: 0.75 },
  palm:   { type: 'palm',   label: '장력',   hits: [1.25], power: 22, recover: 1.0 },
  dart:   { type: 'dart',   label: '비수',   hits: [0.75, 1.19, 1.63], power: 8, recover: 0.65 },
  claws:  { type: 'dart',   label: '매 발톱', hits: [0.7, 1.12, 1.54], power: 8, recover: 0.4 },
  pull:   { type: 'pull',   label: '당기기', hits: [1.15], power: 17, recover: 0.9 },
  feint:  { type: 'feint',  label: '속임',   hits: [1.28], fake: 0.55, power: 14, recover: 0.7 },
  dive:   { type: 'palm',   label: '열을 다 쏟은 일격', hits: [1.7], power: 34, recover: 1.8, armor: true, allIn: true },
  cleave: { type: 'sweep',  label: '도룡도', hits: [1.45], power: 30, recover: 1.2, armor: true, blade: true, toll: 5 },
  fist:   { type: 'thrust', label: '나한권', hits: [1.05], power: 9, recover: 0.9 },
  vajra:  { type: 'palm',   label: '금강장', hits: [1.3], power: 22, recover: 1.25 },
  wing:   { type: 'palm',   label: '날갯짓', hits: [1.2], power: 20, recover: 0.95 },
  wings:  { type: 'palm',   label: '두 날개', hits: [1.1, 1.75], power: 14, recover: 1.0 },
  sea1:   { type: 'palm',   label: '용상반야공', hits: [1.35], power: 20, recover: 0.8, ocean: true, armor: true },
  sea2:   { type: 'palm',   label: '용상반야공', hits: [1.3, 1.95], power: 16, recover: 0.8, ocean: true, armor: true },
  sea3:   { type: 'palm',   label: '용상반야공', hits: [1.25, 1.85, 2.45], power: 14, recover: 0.9, ocean: true, armor: true },
  note1:  { type: 'dart',   label: '금 소리', hits: [1.2, 1.8, 2.4], power: 9, recover: 0.6 },
  note2:  { type: 'dart',   label: '금 소리', hits: [1.2, 1.8, 2.4, 3.0], hollow: [1, 2], power: 11, recover: 0.6 },
  note3:  { type: 'dart',   label: '금 소리', hits: [1.2, 1.65, 2.4, 2.85], power: 9, recover: 0.7 },
  chord:  { type: 'palm',   label: '일곱 줄', hits: [1.8], power: 22, recover: 1.1 },
};

export const ALLIES = {
  soso:      { name: '당소소', act: '국수', line: '식기 전에 먹어!' },
  cheongwan: { name: '육청완', act: '셈',   line: '다음 수가 보여요.' },
  sohye:     { name: '연소혜', act: '검',   line: '지금이오!' },
  aisha:     { name: '아이샤', act: '은침', line: '막지 마. 흘려보내.' },
  arana:     { name: '아라나', act: '매',   line: '차가안!' },
};
