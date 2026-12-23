// 제5장 大都風雲
export default {
  id: 'ch05', no: 5, hanja: '大都風雲', title: '대도의 바람과 구름',
  place: '원나라의 서울, 대도', season: '1290년 여름',
  start: 'street',
  scenes: {
    street: { bg: 'daidu', weather: 'none', music: 'road', next: 'hunt', steps: [
      { t: 'narr', text: '흰 매가 전한 편지. ‘바린의 보로칸이 너를 부른다. 그분의 다리는 이번 겨울을 넘기지 못한다.’ 이름은 아라나.' },
      { t: 'narr', text: '유월 그믐, 대도. 칸의 도시. 몽골 옷을 입고 그 눈으로 걷자, 아무도 소백을 막지 않았다.' },
      { t: 'narr', text: '맞은편 한인 짐꾼이 황급히 길가로 비켜 고개를 숙였다. 황 노인을 닮은 사람이었다.' },
      { t: 'choice', prompt: '길 한복판에 선 소백은', options: [
        { text: '“영감님, 먼저 가십시오”', heart: 'in', steps: [
          { t: 'say', who: 'villager', name: '짐꾼', text: '……감사합니다, 나리.' },
          { t: 'narr', text: '남쪽 말로 건넸는데, 몽골인에게 하는 말로 돌아왔다.' },
        ] },
        { text: '가장자리로 걸어 나온다', heart: 'yong', steps: [
          { t: 'say', who: 'sobaek', text: '소소. 가장자리로 가자. 저기는 내 자리가 아니야.' },
        ] },
        { text: '보이지 않는 선을 가만히 본다', heart: 'ji', steps: [
          { t: 'narr', text: '몽골인, 색목인, 한인, 남인. 누가 시키지 않아도 차례로 비켜섰다. 선은 땅이 아니라 사람들 속에 그어져 있었다.' },
        ] },
      ] },
      { t: 'narr', text: '양양에서는 반쪽이라 멸시받고, 강남에서는 쫓겼다. 이곳에서는 아무도 막지 않았다. 그것이 가장 아팠다.' },
    ] },

    hunt: { bg: 'steppe', weather: 'none', music: 'steppe', next: 'valley', steps: [
      { t: 'narr', text: '서산 가는 길. 흰 매가 여우를 쫓아 내리꽂히더니, 소백의 왼팔에 내려앉았다. 원래 제자리인 것처럼.' },
      { t: 'say', who: 'arana', text: '하하하하! 찾았다! 차가안이 너를 찾아냈어! 정말 바린의 눈이네. 마른 풀 같은 색.', mood: 'laugh' },
      { t: 'say', who: 'sobaek', text: '아라나 님이십니까? 편지에 종형이라 쓰셨던데, 그건 사촌 형입니다. 저는 테무르부카보다 어리니 종제가 맞습니다.' },
      { t: 'say', who: 'arana', text: '님은 빼. 그럼 네가 형 해! 초원에서는 한 번 한 말은 안 물러. 그놈 얼굴 볼 만하겠다!', mood: 'laugh' },
      { t: 'say', who: 'soldier', name: '귀족 테무게', text: '아라나, 그 잡종은 뭐냐. 남인 거지 계집까지 달고.' },
      { t: 'say', who: 'arana', text: '바린의 아르슬란의 아들이야. 내 손님이고. 사과하든가, 할아버지한테 가서 네 입으로 다시 말하든가.', mood: 'angry' },
    ] },

    valley: { bg: 'steppe', weather: 'none', music: 'tension', next: 'train', steps: [
      { t: 'narr', text: '늑대 깃발의 골짜기. 이백 쌍의 마른 풀빛 눈이 소백을 보았다. 늙은이들이 “아르슬란” 하고 중얼거리고는, 고개를 돌렸다.' },
      { t: 'say', who: 'temur', text: '왔구나. 네 아비 때문에 바린은 십육 년 동안 고개를 들지 못했다. 반역자의 씨족이라고.', mood: 'angry' },
      { t: 'say', who: 'borokhan', name: '쉰 목소리', text: '……테무르부카. 들여보내라.' },
      { t: 'bg', id: 'ger', weather: 'none' },
      { t: 'narr', text: '게르 안, 다리가 썩어 가는 늙은 장수가 뼈만 남은 손을 뻗었다. 아주 어릴 적 활시위를 함께 당겨 주던, 아버지의 손과 똑같았다.' },
      { t: 'say', who: 'sobaek', text: '……큰아버지.', mood: 'soft' },
      { t: 'say', who: 'temur', text: '거기까지다. 바린이 아닌 자는 바린의 이야기를 들을 수 없다. 피로는 안 된다. 바린은 바린을 위해 싸우는 놈이다.' },
      { t: 'say', who: 'temur', text: '사흘 뒤 나담이다. 부흐에서 끝까지 이겨라. 마지막 판에서 너를 기다리는 건, 나다.' },
    ] },

    train: { bg: 'steppe', weather: 'none', music: 'steppe', next: 'naadam', steps: [
      { t: 'say', who: 'batu', text: '아르슬란 꼬마는 나한테 백 번 지고, 백한 번째에 이겼지. 이기면 울고 지면 웃는 놈이었다. 덤벼라.', mood: 'laugh' },
      { t: 'narr', text: '첫날, 소백은 서른 번 넘어졌다. 보였다. 그런데 보이는 순간, 이미 늦었다.' },
      { t: 'say', who: 'batu', text: '부흐는 눈으로 보면 안 된다. 닿은 데서 느끼는 거다. 눈은 늦다. 살은 빠르다.' },
      { t: 'narr', text: '둘째 날, 눈을 감았다. 쏠리는 힘을 막지 않고 반 걸음 따라갔다. 그 끝에서 셋을 디뎠다. 바투가, 처음으로 휘청했다.' },
      { t: 'say', who: 'arana', text: '바투 할아버지가 흔들렸어! 이제 활 쏴 보자. 바린의 이름을 달고 나가려면 말 위에서도 쏠 줄 알아야지!', mood: 'laugh' },
      { t: 'mini', game: 'archery', level: 2 },
      { t: 'bg', id: 'steppenight', weather: 'none' },
      { t: 'narr', text: '밤, 언덕 위. 아라나가 양고기와 마유주를 들고 왔다. 시큼하고 비리고, 이상하게 익숙한 맛이었다.' },
      { t: 'say', who: 'arana', text: '흑응원은 사가라 국사의 발톱이야. 다들 알면서 말 못 해. 나는 칸의 막냇동생의 손녀. 가지 끝의 끝이라 아무도 안 봐.' },
      { t: 'say', who: 'arana', text: '보로칸 아저씨가 너를 찾아 달랬어. 죽기 전에 할 말이 있다고. 근데 네 아버지가 정말 반역자였으면, 어떡해?', mood: 'sad' },
      { t: 'choice', prompt: '별 아래, 거침없는 물음이었다', options: [
        { text: '“무섭습니다. 그래도 들어야 합니다”', heart: 'yong', bond: { arana: 2 }, steps: [
          { t: 'say', who: 'sobaek', text: '무서워서 안 들으면, 저는 평생 반만 믿게 될 겁니다.' },
        ] },
        { text: '“그분을 울리는 이름이니까요”', heart: 'in', bond: { arana: 1 }, steps: [
          { t: 'say', who: 'sobaek', text: '큰아버지가 겨울마다 혼자 우셨다면서요. 이제 같이 들어 드리려고요.', mood: 'soft' },
        ] },
        { text: '“반만 아는 게 더 위험합니다”', heart: 'ji', bond: { arana: 1 }, steps: [
          { t: 'say', who: 'sobaek', text: '영감이 그러셨습니다. 반쪽짜리 이야기를 들으면 반쪽짜리 원한을 품게 된다고.' },
        ] },
      ] },
      { t: 'say', who: 'arana', text: '너 진짜 이상하다. 근데 좋아. 테무르부카 넘어뜨려. 그 고집불통, 사실은 자기도 알고 싶은 거야.', mood: 'laugh' },
    ] },

    naadam: { bg: 'steppe', weather: 'none', music: 'battle', next: 'ger', steps: [
      { t: 'narr', text: '나담의 날. 수만 명의 들판. 칸의 빈 휘장 곁에 붉은 가사의 라마가 앉아 있었다. 그 자리에서만 바람이 멎었다.' },
      { t: 'narr', text: '사가라(娑伽羅). 소백은 그를 읽으려 했다. 어깨도 숨도, 아무 말이 없었다. 반쯤 감긴 눈이 조금 열린 것 같았다.' },
      { t: 'say', who: 'crowd', text: '저게 아르슬란의 새끼냐? 반역자의 피는 땅에 잘 붙지!', mood: 'laugh' },
      { t: 'narr', text: '숨 세 번, 숨 다섯 번. 여섯째 판에서 소 한 마리만 한 체첸의 무게를 땅으로 흘렸다. 쿵. 휘파람이 함성으로 바뀌었다.' },
      { t: 'narr', text: '아홉 판을 이겼다. 해가 서산에 닿았다. 같은 늑대 깃발, 같은 풀빛 눈의 두 사람만 남았다.' },
      { t: 'say', who: 'temur', text: '다리가 떨리는구나. 나한테는 얼마나 걸릴 것 같으냐.' },
      { t: 'say', who: 'sobaek', text: '……모르겠습니다. 처음으로 모르겠어서요.' },
      { t: 'narr', text: '바위 같았다. 그런데 허리띠를 쥔 손이 떨렸다. 들것에 실려 나온 보로칸이, 두 아이를 보고 있었다.' },
      { t: 'narr', text: '이기고 싶고, 지고 싶은 것이다. 이겨야 아버지가 울지 않고, 져야 아버지가 말할 수 있으니까.' },
      { t: 'choice', prompt: '맞붙은 채, 그만 들을 수 있게', options: [
        { text: '“형님. 큰아버지가 보고 계십니다”', heart: 'in', steps: [
          { t: 'say', who: 'sobaek', text: '보여 드리십시오. 저 말고, 큰아버지께.', mood: 'soft' },
        ] },
        { text: '“둘 다 하려면 밤까지 서 있어야 합니다”', heart: 'ji', steps: [
          { t: 'say', who: 'sobaek', text: '큰아버지가 그때까지 앉아 계실 수 있겠습니까, 형님.' },
        ] },
        { text: '“이기고 싶으시면 이기십시오”', heart: 'yong', steps: [
          { t: 'say', who: 'sobaek', text: '바린의 장사가 어떻게 싸우는지, 다 쏟아 보십시오. 형님.' },
        ] },
      ] },
      { t: 'say', who: 'temur', text: '……이 건방진 놈.', mood: 'laugh' },
      { t: 'mini', game: 'buh', level: 1 },
      { t: 'narr', text: '바위가 스스로를 던졌다. 소백은 그가 가는 쪽으로 반 치를 보탰다. 등이 땅에 닿기 직전, 손바닥으로 그의 뒷머리를 받쳤다.' },
      { t: 'say', who: 'temur', text: '……하하. 나는 평생 이기면 웃고 지면 울었다. 그래야 아버지가 덜 우실 것 같아서. 오늘은, 지고 웃는다. 숙부처럼.', mood: 'laugh' },
      { t: 'say', who: 'arana', text: '바린! 바린!', mood: 'laugh' },
      { t: 'say', who: 'temur', text: '가자. 아버지가 기다리신다.', mood: 'soft' },
    ] },

    ger: { bg: 'ger', weather: 'none', music: 'sorrow', next: 'archive', steps: [
      { t: 'say', who: 'batu', text: '장로들도 인정했다. 적을 넘어뜨리는 자는 장사, 넘어뜨린 적의 머리를 받치는 자는 형제라고. 받아라. 바린의 명적이다.' },
      { t: 'item', id: 'arrow' },
      { t: 'say', who: 'borokhan', text: '……그해 정월, 사가라가 말했다. 성 안의 한인이 동문 빗장을 벗길 거라고. 바린이 맨 먼저 들어가면 칸의 의심이 풀린다고.' },
      { t: 'say', who: 'borokhan', text: '문이 열렸다. 횃불을 든, 흰 옷의 한인이었다. 그리고 거리 한복판에, 아르슬란이 맨손으로 서 있었다.' },
      { t: 'say', who: 'borokhan', text: '‘곽정 안다의 백성을 베려거든 나부터 베라.’ 바린이 멈췄다. 나도 멈췄다. 그사이 수백 명이 도망쳤다.', mood: 'sad' },
      { t: 'say', who: 'borokhan', text: '보름 뒤 명이 내려왔다. 문을 연 죄는 아르슬란에게 씌운다. 목은 바린이 직접 베라. 아니면 바린을 다 죽이겠다고.' },
      { t: 'sfx', id: 'heartbeat' },
      { t: 'title', text: '내가 베었다', sub: '내 손으로. 내 아우의 목을' },
      { t: 'narr', text: '테무르부카가 무너졌다. 십육 년 동안 바위인 척 버텨 온 등이 떨렸다. 보로칸은 저주를 기다리는 눈으로 소백을 보았다.' },
      { t: 'choice', prompt: '원망 대신, 소백이 물은 것은', options: [
        { text: '“아버지가 마지막에 뭐라고 하셨습니까?”', heart: 'in', steps: [
          { t: 'narr', text: '보로칸의 눈이 크게 떠졌다. 십육 년 동안 한 번도 상상하지 못한 물음이었다.' },
        ] },
        { text: '“문을 연 자를, 아버지는 보셨습니까?”', heart: 'ji', steps: [
          { t: 'say', who: 'borokhan', text: '……보았다. 그 녀석이 다 말하고 갔다. 마지막까지.', mood: 'sad' },
        ] },
        { text: '“끝까지 다 들려주십시오”', heart: 'yong', steps: [
          { t: 'narr', text: '목소리가 떨리지 않았다. 숨을 고르게 쉬었다. 들이쉬고, 내쉬고.' },
        ] },
      ] },
      { t: 'say', who: 'borokhan', text: '그 녀석이 웃으면서 그랬다. ‘형, 울지 마라. 나 하나로 바린이 사는 거면, 싸게 먹힌 거다.’', mood: 'sad' },
      { t: 'say', who: 'borokhan', text: '‘성문을 연 자의 얼굴을 보았다. 검집에 남(南) 자가 새겨져 있었다. 언젠가 내 아들이 묻거든, 전해라.’' },
      { t: 'say', who: 'borokhan', text: '나를 용서하지 마라. 원망해라. 그게 맞다.' },
      { t: 'say', who: 'sobaek', text: '아버지가 울지 말라고 하셨잖아요. 큰아버지는 아버지가 원하신 걸 하신 거예요. 그러니까…… 울지 마세요.', mood: 'soft' },
      { t: 'narr', text: '보로칸은 소백의 손을 붙잡고 울었다. 그날 밤 바린의 골짜기에서, 늙은이들은 처음으로 그 이름을 고개 돌리지 않고 불렀다.' },
    ] },

    archive: { bg: 'archive', weather: 'none', music: 'tension', next: 'dawn', steps: [
      { t: 'say', who: 'arana', text: '황성 비서감이야. 나라의 문서가 다 있어. 늙은 서기가 나한테 빚이 있거든. 초원에서는 빚이 재산이야.' },
      { t: 'narr', text: '양양이 무너진 해의 문서함. 순찰의 횃불이 발끝 한 치 앞에서 멈췄다가, 물러났다. 일곱 번째 함이었다.' },
      { t: 'narr', text: '‘양양 동문을 연 공. 성 안의 한인 한 명. 은 오천 냥과 강남 염전 세 곳. 대신 받은 자, 흑응원 사가라.’ 그 끝에 수결 하나. 南.' },
      { t: 'narr', text: '넉넉하고 둥근 획. 마지막에 살짝 튕겨 올라간 붓끝. 아버지를 반역자로 만든 손이, 인의(仁義)라는 글자를 썼다.' },
      { t: 'say', who: 'sobaek', text: '문서를 훔치면 바린이 죽습니다. 본만 뜨겠습니다. 객잔 대낭이 외상 장부를 늘 이렇게 떠 놓으셨거든요.' },
      { t: 'item', id: 'rubbing' },
      { t: 'narr', text: '나가려던 걸음이 멎었다. 없던 등불 하나가 통로에 놓여 있었다. 그 곁에 붉은 가사. 불꽃이 흔들리지 않았다.' },
      { t: 'say', who: 'sagara', text: '……찾았느냐. 남(南)의 수결을. 너는 남의 몸이 하는 말을 듣는구나. 그러나 나는 욕심을 버린 지 사십 년이다.' },
      { t: 'say', who: 'sobaek', text: '욕심을 버린 분이 왜 도룡도를 찾으십니까.' },
      { t: 'say', who: 'sagara', text: '제멋대로인 강호를 칸의 법 아래 묶을 고삐다. 옥패를 다오. 그러면 네 아비의 이름을 씻어 주마. 너는 더 이상 반쪽이 아니다.' },
      { t: 'choice', prompt: '그 말을 들으러 사막을 건너왔다', options: [
        { text: '“아버지 이름은 제가 씻겠습니다”', heart: 'yong', bond: { arana: 1 }, steps: [
          { t: 'say', who: 'sobaek', text: '빌린 손으로 씻은 이름은, 돌려 달라 하시면 또 더러워질 테니까요.' },
        ] },
        { text: '“그 대가로 더러워질 이름이 많습니다”', heart: 'in', bond: { arana: 1 }, steps: [
          { t: 'say', who: 'sobaek', text: '아버지는 거리의 사람들을 위해 섰습니다. 그걸 원하지 않으셨을 겁니다.' },
        ] },
        { text: '“고삐를 쥐는 건 칸이 아니시겠지요”', heart: 'ji', bond: { arana: 1 }, steps: [
          { t: 'say', who: 'sagara', text: '영리하구나. 아비보다.', mood: 'laugh' },
        ] },
      ] },
      { t: 'say', who: 'sagara', text: '어리석구나. 아비와 똑같이.' },
      { t: 'narr', text: '앉아 있었는데, 서 있었다. 손바닥 하나가 천천히 다가왔다. 통로 전체가 그 손바닥이었다. 용상반야공(龍象般若功).' },
      { t: 'duel', foe: 'sagara1', allies: ['arana'] },
      { t: 'narr', text: '흘려보내도 끝이 없었다. 강물이 아니라 바다였다. 마지막 물결에, 지켜 낸 셋마저 부서졌다. 소백은 서가를 부수며 날아가 피를 토했다.' },
      { t: 'say', who: 'sagara', text: '일곱은 흘려보냈구나. 그러나 바다를 흘려보내려면, 너 자신이 바다보다 넓어야 한다.' },
      { t: 'say', who: 'arana', text: '국사! 황금 씨족의 호두패야. 이 패를 든 사람에게 손대는 건, 칸에게 손대는 거야!', mood: 'angry' },
      { t: 'say', who: 'sagara', text: '……가거라. 어차피 옥패는 그 아이를 칼이 있는 곳으로 데려갈 것이다. 내가 먼저 가 있을 테니.', mood: 'laugh' },
    ] },

    dawn: { bg: 'steppenight', weather: 'none', music: 'sorrow', next: 'end', steps: [
      { t: 'say', who: 'soso', text: '누가 그랬어! 누가! 피를 이렇게 흘리면서 왜 웃어! 웃지 마!', mood: 'sad' },
      { t: 'say', who: 'temur', text: '아버지는 새벽에 가셨다. 숙부 이름을 부르고, ‘울지 말라더니……’ 하시며, 웃으셨다.', mood: 'soft' },
      { t: 'narr', text: '형의 아들과 아우의 아들이, 같은 색의 눈을 하고 오래 서 있었다.' },
      { t: 'say', who: 'temur', text: '해가 뜨면 흑응원이 온다. 남쪽으로 가라. 이건 내 명적이다. 가져가라. 다음에 만날 때 돌려줘.' },
      { t: 'say', who: 'arana', text: '이 호두패도 가져가. 역참에서 아무도 못 막아. 돌려받으러 갈 거야. 초원의 여자는 기다리지 않아. 찾아가지.', mood: 'soft' },
      { t: 'item', id: 'tiger' },
      { t: 'narr', text: '바투가 마두금을 켰다. 장례의 노래. 아주 어릴 적, 성벽 위에서 들었던 그 노래였다.' },
      { t: 'music', id: 'tension' },
      { t: 'narr', text: '대도의 하늘에서 검은 매 수십 마리가 일제히 날아올랐다. 모두 한 방향, 남쪽이었다. 소백이 가는 길이었다.' },
      { t: 'title', text: '내가 먼저 가 있을 테니', sub: '품속의 옥패가 차가웠다' },
    ] },
  },
};
