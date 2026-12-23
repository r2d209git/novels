// 상대들. 문장은 원문에서 가져와 줄였다.
// goal: beat(쓰러뜨림) endure(버티기) scripted(필패) layers(열두 층을 받아 냄)
// grown: 다시 만날 때. 소요유 말고 배운 무공 하나마다 hpPerArt만큼 체력이 늘고, from개부터 phases가 바뀐다
// spar: 대련. 끝나도 아무도 쓰러지지 않는다
// phase.at: 남은 힘이 이 비율 이하이면 다음 국면. endure는 지난 시간의 비율.
export const FOES = {
  jinsam: {
    name: '진삼', title: '뒷마당의 외팔 영감', who: 'jinsam',
    hint: '번쩍이면 비키고, 틈이 열리면 쳐라. 그뿐이다.',
    goal: 'beat', spar: true, hp: 62,
    bg: 'innhill', weather: 'snow', music: 'battle', arts: [], ally: null,
    intro: '지팡이가 눈을 털고 일어섰다.', win: '지팡이가 눈밭에 꽂혔다. 영감의 입꼬리가 조금 올라갔다.', lose: '엉덩이가 눈에 푹 박혔다.',
    teach: ['dodge', 'strike'],
    phases: [
      { at: 1, moves: { cane: 1 }, gap: [0.5, 0.8], speed: 0.9 },
      { at: 0.55, moves: { cane: 3, caneSweep: 2 }, first: 'caneSweep', gap: [0.4, 0.7], speed: 1, line: '지팡이가 휘파람 소리를 냈다.' },
    ],
    grown: { from: 3, hpPerArt: 0.16, phases: [
      { at: 1, moves: { caneHard: 2, caneTwin: 2, caneWide: 1 }, first: 'caneTwin', gap: [0.6, 0.9], speed: 1 },
      { at: 0.5, moves: { caneTwin: 3, caneWide: 2, caneHard: 1, caneTrick: 2 }, first: 'caneTrick', gap: [0.4, 0.8], speed: 1.08, line: '지팡이가 휘파람 소리를 냈다.' },
    ] },
  },
  sohye: {
    name: '연소혜', title: '아미의 검', who: 'sohye',
    hint: '검은 두 번 잇달아 온다. 번쩍일 때마다 비켜라.',
    goal: 'beat', spar: true, hp: 80,
    bg: 'emei', weather: 'mist', music: 'tension', arts: ['soyo'], ally: null,
    intro: '겨눈 끝이 흔들리지 않는다.', win: '검끝이 잠깐 멈췄다. 옷자락만 흔들렸다.', lose: '검끝이 목 한 치 앞에서 멈췄다.',
    teach: ['dart'],
    phases: [
      { at: 1, moves: { plum1: 2, plum2: 2 }, first: 'plum1', gap: [0.7, 1.1], speed: 0.95 },
      { at: 0.5, moves: { plum2: 3, plum1: 1, plumSweep: 2 }, first: 'plumSweep', gap: [0.6, 1.0], speed: 1.02, line: '발끝이 구름을 갈랐다.' },
    ],
    grown: { from: 3, hpPerArt: 0.1, phases: [
      { at: 1, moves: { plum1: 1, plum2: 3, plumSweep: 1 }, first: 'plum2', gap: [0.6, 1.0], speed: 1 },
      { at: 0.55, moves: { plum3: 3, plumTrick: 2, plumSweep: 2, plum2: 1 }, first: 'plum3', gap: [0.5, 0.9], speed: 1.06, line: '검이 여러 갈래로 갈라졌다.' },
    ] },
  },
  orak1: {
    name: '검은 털옷', title: '이름을 대지 않는 사내', who: 'orak', 
    hint: '번쩍이는 순간에 비켜라. 이기려 들지 말고 버텨라.',
    goal: 'endure', time: 45, hp: 100,
    bg: 'innhill', weather: 'blizzard', music: 'battle', arts: ['soyo'], ally: 'soso',
    intro: '이길 수 없다. 버텨라.', win: '끝까지 서 있었다. 눈보라 속에서, 두 발로.', lose: '눈이 뺨에 닿았다.',
    teach: ['dodge', 'strike', 'regret'],
    phases: [
      { at: 0, moves: { thrust: 4 }, gap: [1.0, 1.5], speed: 0.88 },
      { at: 0.35, moves: { thrust: 3, sweep: 1, dart: 1 }, gap: [0.8, 1.3], speed: 0.94, line: '활 쏘는 아이냐.' },
      { at: 0.7, moves: { thrust: 2, dart: 2, feint: 1 }, gap: [0.7, 1.1], speed: 1, line: '귀찮게 구는구나.' },
    ],
  },
  assassin: {
    name: '흑응원 자객', title: '인의장의 밤', who: 'assassin', 
    hint: '비수는 셋이 잇달아 온다. 빛이 없는 몸짓은 속임이다.',
    goal: 'beat', hp: 82,
    bg: 'manornight', weather: 'mist', music: 'tension', arts: ['soyo'], ally: 'cheongwan',
    intro: '지붕 위에 그림자가 있다.', win: '그림자가 담 너머로 흩어졌다.', lose: '횃불이 가까워졌다.',
    teach: ['dart', 'feint'],
    phases: [
      { at: 1, moves: { thrust: 3, dart: 2 }, gap: [0.8, 1.3], speed: 0.95 },
      { at: 0.5, moves: { thrust: 2, dart: 2, feint: 2, sweep: 1 }, gap: [0.7, 1.2], speed: 1, enter: true, line: '지붕에서 하나가 더 뛰어내렸다.' },
    ],
  },
  orak2: {
    name: '오락', title: '흑응원 제칠응', who: 'orak', 
    hint: '일곱을 내고 셋을 남겨라. 열을 다 쏟는 순간을 기다려라.',
    goal: 'beat', hp: 122,
    bg: 'goldpeak', weather: 'none', music: 'battle', arts: ['soyo', 'hangryong'], ally: 'sohye',
    intro: '일곱을 내고 셋을 남겨라.', win: '남겨 둔 셋으로, 그의 뒷덜미를 잡았다.', lose: '더 물러날 곳이 없었다.',
    teach: ['hold'],
    phases: [
      { at: 1, moves: { claws: 3, thrust: 3 }, gap: [0.8, 1.3], speed: 0.95, line: '흑응원의 매는 사냥감이 지칠 때까지 기다리지.' },
      { at: 0.65, moves: { claws: 3, thrust: 2, feint: 2, sweep: 1 }, gap: [0.6, 1.1], speed: 1 },
      { at: 0.32, moves: { dive: 3, claws: 1 }, first: 'dive', gap: [0.9, 1.3], speed: 1, line: '더 물러날 곳이 없구나.' },
    ],
  },
  hasan: {
    name: '하산', title: '열화존자', who: 'hasan', 
    hint: '손바닥이 붉어지면 막지 말고 받아 흘려라.',
    goal: 'beat', hp: 90,
    bg: 'crescent', weather: 'embers', music: 'battle', arts: ['soyo', 'hangryong', 'read', 'flow'], ally: 'aisha',
    intro: '막으면 차오르고, 차오르면 넘친다.', win: '열화장이 젖은 모래 속으로 흘러 버렸다.', lose: '손바닥이 불덩이를 쥔 것 같았다.',
    teach: ['flow'],
    phases: [
      { at: 1, moves: { palm: 4, thrust: 2 }, first: 'palm', gap: [0.9, 1.3], speed: 0.95, line: '너 하나 태우는 데는 이 손으로 족하다.' },
      { at: 0.6, moves: { palm: 3, sweep: 2, thrust: 2 }, gap: [0.7, 1.1], speed: 1, line: '샘가의 모래가 일렁였다.' },
      { at: 0.3, moves: { palm: 4, sweep: 1, feint: 1 }, gap: [0.5, 0.9], speed: 1.06 },
    ],
  },
  sagara1: {
    name: '사가라', title: '원의 국사', who: 'sagara', 
    hint: '피할 곳이 없다. 셋을 지키며 흘려보내라.',
    goal: 'endure', time: 42, hp: 100,
    bg: 'archive', weather: 'none', music: 'tension', arts: ['soyo', 'hangryong', 'read', 'flow'], needs: ['flow'], ally: 'arana',
    intro: '피할 곳이 없다. 흘려보내며 버텨라.', win: '몸이 날았다. 그러나 셋은 아직 숨 속에 있었다.', lose: '흘려보내도, 흘려보내도 끝이 없었다.',
    teach: ['ocean'], hollowBody: true,
    phases: [
      { at: 0, moves: { sea1: 1 }, gap: [0.9, 1.3], speed: 0.95 },
      { at: 0.33, moves: { sea1: 1, sea2: 2 }, gap: [0.8, 1.2], speed: 1, line: '서고 전체가 그 손바닥이었다.' },
      { at: 0.7, moves: { sea2: 2, sea3: 2 }, gap: [0.7, 1.1], speed: 1.05, line: '바다를 흘려보내려면, 바다보다 넓어야 한다.' },
    ],
  },
  janggunbo: {
    name: '장군보', title: '무당산의 맨발', who: 'janggunbo', 
    hint: '받은 채 기다려라. 원이 닫힐 때 손을 떼라.',
    goal: 'beat', hp: 165, takes: 0.55, returnTakes: 1.25,
    bg: 'wudang', weather: 'mist', music: 'heaven', arts: ['soyo', 'hangryong', 'read', 'flow', 'circle'], needs: ['circle'], ally: 'soso',
    intro: '땅으로 보내지 마라. 돌려라.', win: '받은 힘이 한 바퀴 돌아, 왼손으로 나갔다.', lose: '끊겼구나! 다시.',
    teach: ['circle'], gather: true,
    phases: [
      { at: 1, moves: { fist: 1 }, gap: [0.7, 1.0], speed: 0.92, line: '처음엔 나한권이다.' },
      { at: 0.65, moves: { fist: 2, vajra: 3 }, first: 'vajra', gap: [0.6, 1.0], speed: 1, line: '흘리면, 갈라진다.' },
      { at: 0.3, moves: { vajra: 3, dart: 1, fist: 1 }, gap: [0.5, 0.9], speed: 1.08, line: '받은 것 안에 돌려줄 것이 있다!' },
    ],
  },
  namgung1: {
    name: '남궁벽', title: '인의검', who: 'namgung', 
    hint: '원은 받은 것을 돌려준다. 그러나 당기는 힘은.',
    goal: 'scripted', hp: 150, hpFloor: 12,
    bg: 'banquet', weather: 'none', music: 'battle', arts: ['soyo', 'hangryong', 'read', 'flow', 'circle'], needs: ['circle'], ally: null,
    intro: '등 뒤에 그 아이가 있다.', win: '', lose: '원의 한쪽이 바깥으로 일그러졌다.',
    teach: ['pull'],
    phases: [
      { at: 1, moves: { thrust: 3, sweep: 2, palm: 1 }, gap: [0.7, 1.1], speed: 1, line: '원을. 그 바보가 산에 틀어박혀 그린다던 그 원을.' },
      { at: 0.72, moves: { thrust: 2, sweep: 2, dart: 2 }, gap: [0.6, 1.0], speed: 1.05 },
      { at: 0.45, moves: { pull: 1 }, first: 'pull', gap: [0.7, 0.9], speed: 1, claw: true, line: '그가 검을 거두고 맨손을 들었다. 손가락이 갈고리처럼 굽었다.' },
    ],
    clawLimit: 3, clawAt: 60,
  },
  singjo: {
    name: '늙은 새', title: '폭포 아래', who: 'singjo', 
    hint: '날개가 닿을 때 받아라. 돌리지 않아도 된다.',
    goal: 'beat', hp: 125, takes: 0.4, returnTakes: 0.6,
    bg: 'cliff', weather: 'mist', music: 'heaven', arts: ['soyo', 'hangryong', 'read', 'flow', 'circle'], needs: ['circle'], ally: null,
    intro: '막지도, 흘리지도, 돌리지도 말고.', win: '손바닥 위에서 날개가 멈췄다. 폭포만 쏟아졌다.', lose: '물살이 몸을 밀어냈다.',
    teach: ['sky'], gather: true, waterfall: true, awaken: { art: 'sky', after: 3 },
    phases: [
      { at: 1, moves: { wing: 1 }, gap: [0.8, 1.2], speed: 0.95 },
      { at: 0.75, moves: { wing: 2, wings: 2 }, gap: [0.7, 1.1], speed: 1 },
      { at: 0.4, moves: { wing: 1, wings: 3, sweep: 1 }, gap: [0.6, 0.9], speed: 1.06 },
    ],
  },
  namgung2: {
    name: '남궁벽', title: '도룡도에게 다 준 사내', who: 'namgungblade', 
    hint: '칼은 앞만 본다. 비켜서 안으로 걸어 들어가라.',
    goal: 'beat', hp: 158,
    bg: 'bloodmoon', weather: 'none', music: 'battle', arts: ['soyo', 'hangryong', 'read', 'flow', 'circle', 'sky'], needs: ['sky'], ally: 'cheongwan',
    intro: '칼은 앞만 본다.', win: '하늘에 비가 내려도, 하늘은 젖지 않는다.', lose: '모래톱이 한 줄로 갈라졌다.',
    teach: ['blade'], gather: true,
    phases: [
      { at: 1, moves: { cleave: 3, thrust: 2 }, first: 'cleave', gap: [0.8, 1.2], speed: 0.96, line: '횃불의 불꽃이 칼날 쪽으로 빨려 들어갔다.' },
      { at: 0.7, moves: { cleave: 3, sweep: 2, feint: 1, thrust: 1 }, gap: [0.6, 1.0], speed: 1.03, line: '칼이 기뻐하며 그를 받아 마셨다.' },
      { at: 0.35, moves: { pull: 3, cleave: 1 }, first: 'pull', gap: [0.6, 0.9], speed: 1.05, claw: true, line: '검푸른 다섯 손가락이 뻗어 왔다.' },
    ],
  },
  hajokdo: {
    name: '하족도', title: '곤륜삼성', who: 'hajokdo', 
    hint: '박자를 들어라. 빛이 없는 음에는 칼이 없다.',
    goal: 'beat', hp: 128, takes: 0.9, beat: 0.6,
    bg: 'huashan', weather: 'snow', music: 'summit', arts: ['soyo', 'hangryong', 'read', 'flow', 'circle', 'sky'], needs: ['sky'], ally: 'cheongwan',
    intro: '음과 음 사이에는 반드시 틈이 있다.', win: '칼날의 그물이 하늘을 지나 땅으로 떨어졌다.', lose: '소리가 앞머리를 베었다.',
    teach: ['beat'], gather: true,
    phases: [
      { at: 1, moves: { note1: 3, note2: 1 }, first: 'note1', gap: [0.5, 1.0], speed: 1, line: '나는 금으로 검을 탄다.' },
      { at: 0.65, moves: { note1: 1, note2: 3, note3: 1, chord: 1 }, gap: [0.4, 0.8], speed: 1 },
      { at: 0.35, moves: { note3: 3, note2: 2, chord: 2 }, first: 'chord', gap: [0.3, 0.7], speed: 1, line: '일곱 줄이 한꺼번에 울렸다.' },
    ],
  },
  sagara2: {
    name: '사가라', title: '용상반야공 열두 층', who: 'sagara', 
    hint: '열두 층을 모두 받고, 셋을 남긴 한 푼만 돌려주어라.',
    goal: 'layers', hp: 100, layers: 12, hollowBody: true,
    bg: 'huashan', weather: 'none', music: 'summit', arts: ['soyo', 'hangryong', 'read', 'flow', 'circle', 'sky'], needs: ['sky', 'hangryong'], ally: 'soso',
    intro: '전부를 받고, 한 푼만 돌려준다.', win: '솟구쳤던 눈이 천천히, 하늘에서 내려앉았다.', lose: '하늘이 내려앉았다.',
    teach: ['layers', 'final'], gather: true,
    phases: [
      { at: 1, moves: { sea1: 1 }, gap: [0.9, 1.4], speed: 1, line: '힘을 가진 자가 고른다.' },
      { at: 0.67, moves: { sea1: 1, sea2: 1 }, gap: [0.8, 1.3], speed: 1.06, line: '받은 것은 어디에 있느냐.' },
      { at: 0.34, moves: { sea2: 1, sea3: 1 }, gap: [0.7, 1.1], speed: 1.12, line: '보아라.' },
    ],
  },
};

const variants = new Map();
/** 이 무공들로 만나는 상대. 다시 만난 상대는 자라 있다. → def */
export function foeFor(id, arts) {
  const def = FOES[id];
  if (!def?.grown) return def;
  const learned = arts.filter((art) => art !== 'soyo').length;
  if (learned === 0) return def;
  const key = `${id}/${learned}`;
  if (!variants.has(key)) {
    const { from, hpPerArt, phases } = def.grown;
    variants.set(key, { ...def, hp: def.hp * (1 + learned * hpPerArt), phases: learned >= from ? phases : def.phases });
  }
  return variants.get(key);
}
