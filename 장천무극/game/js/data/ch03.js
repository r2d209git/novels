// 제3장 峨嵋雲深
export default {
  id: 'ch03', no: 3, hanja: '峨嵋雲深', title: '아미산 구름 깊은 곳',
  place: '삼협에서 아미산으로', season: '1290년 봄',
  start: 'gorge',
  scenes: {
    gorge: { bg: 'hanriver', weather: 'stars', music: 'road', next: 'gate', steps: [
      { t: 'narr', text: '‘몽골 혼혈 살인범 소백. 은자 이백 냥.’ 장강 나루마다 그림이 붙었다. 귀퉁이에 붉은 도장, 인의(仁義).' },
      { t: 'say', who: 'soso', text: '이 얼굴 맞지? ……네가 더 잘생겼네. 근데 이백 냥이면 만두가 몇 개야. 만 개? 이만 개?', mood: 'laugh' },
      { t: 'say', who: 'sobaek', text: '너 나 팔 거야?' },
      { t: 'say', who: 'soso', text: '농담이야, 농담! ……근데 누각에 있던 부채 든 사람, 진짜 객잔의 고운이야?' },
      { t: 'say', who: 'sobaek', text: '찻값 쪽지랑 인의장 편액, 붓을 떼는 버릇이 똑같아. 근데 버릇 하나로 의심하면, 눈 색깔로 나를 모는 사람들이랑 같아져.' },
      { t: 'say', who: 'soso', text: '……너 진짜 답답하다. 근데 그래서 좋아.', mood: 'soft' },
      { t: 'narr', text: '소소는 벌써 강 쪽을 보고 있었다. 협곡 위 가느다란 별 띠를, 소리 없는 날개 하나가 가로질렀다.' },
    ] },

    gate: { bg: 'emei', weather: 'mist', music: 'tension', next: 'pine', steps: [
      { t: 'say', who: 'sohye', name: '산문의 소녀', text: '멈추시오. 이곳은 아미의 산문이오. 남자의 출입을 금하오. 돌아가시오.' },
      { t: 'say', who: 'sobaek', text: '양양에서 온 소백이라고 합니다. 곽양 사태를 뵈러 왔습니다.' },
      { t: 'say', who: 'sohye', name: '산문의 소녀', text: '……그 눈. 당신, 몽골 피가 섞였소?', mood: 'shock' },
      { t: 'say', who: 'sobaek', text: '반쯤 섞였습니다. 정확히는 반.', mood: 'laugh' },
      { t: 'narr', text: '차앙. 검끝이 소백의 목에서 한 자 앞에 멈췄다. 빗방울 맺힌 겨울 매화 같은 얼굴이었다.' },
      { t: 'say', who: 'sohye', name: '산문의 소녀', text: '사부님의 부모님은 몽골의 칼에 돌아가셨소. 몽골 피를 가진 자가 설 자리는 없소.', mood: 'angry' },
      { t: 'say', who: 'soso', text: '소백이 반은 양양 사람이거든! 나 얘 친구야!', mood: 'angry' },
      { t: 'say', who: 'sobaek', text: '칼을 든 사람들이 몽골인이었던 건 맞습니다. 그럼 그 칼을 막아선 몽골인은, 없었을까요?' },
      { t: 'say', who: 'sohye', name: '산문의 소녀', text: '……말로는 증명할 수 없소. 검집째로 상대하겠소. 내 검을 지나 저 계단 첫 칸을 밟으면, 사부님께 전하겠소.' },
      { t: 'duel', foe: 'sohye', allies: ['soso'] },
      { t: 'narr', text: '소녀가 검을 뽑았다. 세 갈래로 갈라졌다. 소백이 갈 수 있는 모든 곳에 검이 먼저 와 있었다. 도망가는 걸로는 안 된다.' },
      { t: 'choice', prompt: '도망칠 곳이 아니라 지나가야 할 곳', options: [
        { text: '검을 향해 반 걸음 걸어 들어간다', heart: 'yong', bond: { sohye: 1 }, steps: [
          { t: 'narr', text: '사람을 찌를 생각은 없던 손목이, 스스로 다가오는 몸 앞에서 멈칫했다.' },
        ] },
        { text: '검이 비켜 가는 한 치를 읽는다', heart: 'ji', bond: { sohye: 1 }, steps: [
          { t: 'narr', text: '세 갈래 모두 급소에서 한 치씩 비켜 있었다. 소백은 그 한 치 속으로 들어갔다.' },
        ] },
        { text: '이 사람은 베지 않는다고 믿는다', heart: 'in', bond: { sohye: 2 }, steps: [
          { t: 'narr', text: '소백은 두 손을 비운 채 걸었다. 검끝이 망설였다. 머리카락 한 올만큼.' },
        ] },
      ] },
      { t: 'narr', text: '탁. 그의 발이 돌계단 첫 칸을 밟았다. 옷깃이 찢어지고, 붉은 줄 끝에 피가 한 방울 맺혔다.' },
      { t: 'narr', text: '소녀의 검이 천천히 내려갔다. 그때 구름 저편에서, 저녁 종소리처럼 쓸쓸한 목소리가 들려왔다.' },
      { t: 'say', who: 'gwakyang', text: '소혜야, 들여보내거라. 칼을 막아선 몽골인. ……있었다. 내가 아는 사람이 하나 있었다.' },
    ] },

    pine: { bg: 'emei', weather: 'mist', music: 'sorrow', next: 'peak', steps: [
      { t: 'narr', text: '구백아흔아홉 계단 위, 구름의 바다. 늙은 소나무 아래 회색 가사의 비구니가 앉아 있었다. 곽대협의 딸, 곽양이었다.' },
      { t: 'say', who: 'gwakyang', text: '……청하 언니를 닮았구나. 눈은 그 사람을 닮았고, 웃는 입매는 언니야. 곤란할 때일수록 더 웃었지.', mood: 'soft' },
      { t: 'say', who: 'sobaek', text: '진삼 영감은 팔 년 동안 양양성 쪽으로 등불을 거셨습니다. 죽은 사람들이 본다고요.' },
      { t: 'say', who: 'gwakyang', text: '진 백부장은 알고 있었구나. 나라가 없어도 등불은 걸 수 있다는 것을. 나보다 훨씬 먼저.', mood: 'sad' },
      { t: 'say', who: 'gwakyang', text: '네 아비 아르슬란은 아버지께 사로잡힌 천호장이었다. 아버지는 결박을 풀고 말씀하셨지. 배고프지 않나, 양고기나 먹세.' },
      { t: 'say', who: 'gwakyang', text: '그 사람은 성에 남아 활을 가르쳤다. 청하 언니에게 세 번 지고는, 엉덩방아를 찧은 채 이렇게 말하더구나.' },
      { t: 'say', who: 'gwakyang', text: '‘초원에서는, 세 번 진 사람은, 이긴 사람한테, 말을 바친다. 나는 말이 없다. 그러니까, 나를 바친다.’', mood: 'laugh' },
      { t: 'say', who: 'gwakyang', text: '성문이 열리던 밤, 그 사람은 맨손으로 옛 부하들 앞을 막아섰다. 동문 거리 한복판에서.' },
      { t: 'title', text: '나부터 베라', sub: '곽정 안다(의형제)의 백성을 베려거든' },
      { t: 'say', who: 'gwakyang', text: '그런 사람이 성문을 열었을 리가 없다. 진짜로 연 자는…… 모른다. 동문을 지키던 이들은 거의 다 죽었으니까.' },
      { t: 'say', who: 'gwakyang', text: '이 옥패 뒷면은 어머니의 진법 문자다. 나는 읽지 못한다. 태호 귀운장의 육천우 어른이라면…….' },
      { t: 'say', who: 'sobaek', text: '그분의 손녀를 압니다. 저를 인의장에서 빼내 준 육청완 낭자입니다. 그리고 유품이 있느냐고 물은 사람은, 남궁벽 맹주였습니다.' },
    ] },

    peak: { bg: 'goldpeak', weather: 'stars', music: 'heaven', next: 'noodle', steps: [
      { t: 'say', who: 'sobaek', text: '칼은 안 쓰기로 했습니다. 칼 때문에 영감이 죽었으니까요. 칼 말고 다른 걸로, 사람을 지키고 싶습니다.' },
      { t: 'say', who: 'gwakyang', text: '아버지께서도 그러셨다. 손바닥을 펴라. 밀어 보아라. 네가 낼 수 있는 힘을 다해서.' },
      { t: 'narr', text: '온 힘을 다해 밀었다. 힘이 전부 허공으로 쏟아졌다. 구름 바다가 확 밀려왔다. 곽양이 뒷덜미를 잡아 주었다.' },
      { t: 'title', text: '일곱을 내고 셋을 남겨라', sub: '항룡유회(亢龍有悔). 높이 오른 용은 뉘우침이 있다. 그 남긴 셋이 진짜 힘이다' },
      { t: 'skill', id: 'hangryong' },
      { t: 'say', who: 'gwakyang', text: '사람도, 나라도 그렇다. 이기려는 싸움은 힘을 다 쓰지만, 지키려는 싸움은 늘 셋을 남긴다.' },
      { t: 'narr', text: '곽양이 천을 풀어 검을 세 치 뽑았다. 의천검(倚天劍). 날려 간 머리카락이 소리 없이 갈라졌다. 사라진 도룡도의 짝이었다.' },
      { t: 'say', who: 'gwakyang', text: '언젠가 칼이 너를 찾을 것이다. 칼을 손에 쥐더라도 네 전부를 주지 마라. 그 셋이 너를 사람으로 남게 해 줄 것이다.' },
    ] },

    noodle: { bg: 'emei', weather: 'mist', music: 'lamp', next: 'raid', steps: [
      { t: 'say', who: 'sohye', text: '부엌은 아미의 것이오. ……칼은 안 쓴다더니, 그 칼질은 무엇이오.' },
      { t: 'choice', prompt: '국수를 썰던 소백은', options: [
        { text: '“부엌칼은 사람을 먹이는 칼입니다”', heart: 'in', bond: { sohye: 2 }, steps: [
          { t: 'say', who: 'sobaek', text: '칼에는 두 종류가 있답니다. 베는 칼과 먹이는 칼. 저는 먹이는 쪽만 하기로 했습니다.', mood: 'laugh' },
        ] },
        { text: '“사흘 내리 좁쌀죽이셨지요?”', heart: 'ji', bond: { sohye: 1 }, steps: [
          { t: 'say', who: 'sobaek', text: '한창 클 아이들이 매일 죽만 먹으면 키가 안 큽니다. 낭자도 그렇고요.', mood: 'laugh' },
        ] },
        { text: '“막으시려면 다 드시고 막으십시오”', heart: 'yong', bond: { sohye: 1 }, steps: [
          { t: 'say', who: 'sohye', text: '그런 억지가 어디 있소.' },
        ] },
      ] },
      { t: 'say', who: 'gwakyang', text: '……양양의 맛이구나.', mood: 'soft' },
      { t: 'narr', text: '가장 먼저 빈 것은 소혜의 그릇이었다. “……맛있소.” 아무도 듣지 못할 만큼 작은 소리였다. 소백은 못 들은 척했다.' },
      { t: 'narr', text: '새벽마다 소백은 소나무를 밀었다. 일곱을 내고, 셋을 남기고. 닷새째, 솔잎 몇 개가 떨어졌다. 분명히, 흔들렸다.' },
      { t: 'say', who: 'sohye', text: '발이 틀렸소. 그 셋은 뒷발에 남겨 두는 것이오. ……무공이 아니오. 발 디디는 법이오.' },
      { t: 'say', who: 'sohye', text: '내 부모님은 조어성에서 몽골군에게 돌아가셨소. 그런데 몽골 피를 가진 당신이, 몽골을 미워하는 나를 믿었소. 왜 그랬소.', mood: 'sad' },
      { t: 'say', who: 'sobaek', text: '미워하면서도 베지 않는 사람. 그런 사람은 믿어도 된다고 생각했습니다.', mood: 'soft' },
      { t: 'say', who: 'sohye', text: '……사부님은 당신을 소 공자라 부르라 하셨지만, 부를 만하다고 생각할 때 부르겠소. 국수는, 내일도 하시오.' },
      { t: 'music', id: 'tension' },
      { t: 'narr', text: '밤하늘을 커다란 날개가 가로질렀다. 매 한 마리가 암자 위를 천천히 돌고 있었다. 검은 매의 집, 흑응원.' },
    ] },

    raid: { bg: 'emei', weather: 'none', music: 'battle', next: 'edge', steps: [
      { t: 'say', who: 'gwakyang', text: '아이들은 소소와 함께 뒤쪽 동굴에 숨겨라. 소혜와 소백은 입구를 지켜라. 손님은 내가 맞으마. 일곱을 내고 셋을 남겨라.' },
      { t: 'say', who: 'soso', text: '……안 죽으면 국수 해 줘.', mood: 'sad' },
      { t: 'say', who: 'sobaek', text: '매일. 애들한테 노래 불러 줘. 무서워하지 않게.', mood: 'soft' },
      { t: 'sfx', id: 'heavy' },
      { t: 'narr', text: '절벽을 타고 갈고리 장갑들이 쏟아져 내렸다. 소백은 맨손으로 동굴을 막아섰다. 일곱으로 밀고 셋으로 버텼다. 자객이 날아갔다.' },
      { t: 'say', who: 'orak', text: '점소이가 제법 곽정 흉내를 내는군. 흑응원 제칠응, 오락(烏洛)이다. 귀 하나의 빚을 받으러 왔다.', mood: 'laugh' },
      { t: 'say', who: 'orak', text: '품에 든 것을 내놓아라. 힘을 남겼다 되돌리는 수는, 상대가 다 쓸 때나 통한다. 매는 사냥감이 지칠 때까지 기다리지.' },
      { t: 'narr', text: '오락이 그를 금정 쪽으로 몰았다. 소백은 깨닫지 못한 척했다. ‘그래. 그쪽으로 몰아.’' },
    ] },

    edge: { bg: 'goldpeak', weather: 'stars', music: 'battle', next: 'needle', steps: [
      { t: 'say', who: 'sobaek', text: '사냥감은 지쳤고, 물러날 곳도 없습니다. 그럼 이제는…… 다 쓰시겠네요.', mood: 'laugh' },
      { t: 'duel', foe: 'orak2', allies: ['sohye'] },
      { t: 'narr', text: '열을 다 쏟은 일격이 심장으로 내리꽂혔다. 소백은 내민 손바닥을, 한 치 뒤로 뺐다. 오락의 몸이 바위 끝을 넘어갔다.' },
      { t: 'narr', text: '구름이 입을 벌렸다. 그 순간 소백이 몸을 던져 그의 뒷덜미를 잡았다. 남겨 둔 셋으로.' },
      { t: 'say', who: 'orak', text: '……왜 붙잡느냐. 놓으면 끝인데. 네 사부의 원수를.', mood: 'shock' },
      { t: 'choice', prompt: '피가 손목을 타고 흘렀다', options: [
        { text: '“사람을 떨어뜨리는 것도 비슷해서요”', heart: 'in', steps: [
          { t: 'say', who: 'sobaek', text: '사람 베는 칼은 안 쓰기로 했거든요. 떨어뜨리는 것도, 비슷한 것 같아서요.', mood: 'soft' },
        ] },
        { text: '“저도 여기서 떨어질 뻔했거든요”', heart: 'ji', steps: [
          { t: 'say', who: 'sobaek', text: '그때 누가 잡아 줬습니다. 그래서 저도 잡는 법을 압니다.' },
        ] },
        { text: '“영감이라면 놓았을지도 모릅니다”', heart: 'yong', steps: [
          { t: 'say', who: 'sobaek', text: '저도 놓고 싶습니다. 그래서 안 놓는 겁니다!', mood: 'angry' },
        ] },
      ] },
      { t: 'say', who: 'orak', text: '……이상한 아이로구나. 귀 하나와 목숨 하나. 오늘 일은 빚으로 해 두지.' },
      { t: 'narr', text: '그때 암자 쪽에서, 쓰러졌던 자객이 몸을 일으켰다. 검게 번들거리는 비수가 소혜의 등을 향했다.' },
      { t: 'say', who: 'sobaek', text: '낭자!', mood: 'shock' },
      { t: 'sfx', id: 'hurt' },
      { t: 'narr', text: '양양에서는 마지막 하나를 못 막았다. 이번에는 몸이 먼저 갔다. 비수가 소백의 왼쪽 어깨에 박혔다.' },
      { t: 'say', who: 'sohye', text: '……소 공자!', mood: 'shock' },
      { t: 'say', who: 'sobaek', text: '……부를 만하다고 생각할 때, 부른다면서요.', mood: 'laugh' },
      { t: 'say', who: 'sohye', text: '닥치시오!', mood: 'sad' },
    ] },

    needle: { bg: 'emei', weather: 'mist', music: 'sorrow', next: 'captive', steps: [
      { t: 'say', who: 'soso', text: '사흘 만에 눈을 떠?! 국수 매일 해 준다고 했어. 거짓말이면 정강이 백 번!', mood: 'sad' },
      { t: 'say', who: 'gwakyang', text: '흑사독(黑砂毒)이다. 혈도를 막아 두었으나 사십 일뿐이다. 서역의 독은 서역의 의술로 푼다. 감숙의 명교(明敎)로 가거라.' },
      { t: 'say', who: 'gwakyang', text: '혹시 길이 막히거든 무당산에 가 보아라. 소림에서 쫓겨난 바보가 하나 산다. 요즘 둥근 것을 생각한다더구나.', mood: 'soft' },
      { t: 'narr', text: '떠나기 전날 밤, 소혜가 다섯 걸음 떨어져 손수건을 내밀었다. 수놓은 매화의 꽃잎 하나가 비뚤었다.' },
      { t: 'item', id: 'handkerchief' },
      { t: 'choice', prompt: '“왜 막아섰소.” 소혜가 물었다', options: [
        { text: '“이번에는 막고 싶었나 봅니다”', heart: 'in', bond: { sohye: 2 }, steps: [
          { t: 'say', who: 'sobaek', text: '영감이 그 비수에 돌아가셨습니다. 그날 저는 마지막 하나를 못 막았거든요.', mood: 'sad' },
        ] },
        { text: '“생각할 틈이 없었습니다”', heart: 'yong', bond: { sohye: 1 }, steps: [
          { t: 'say', who: 'sobaek', text: '그냥 몸이 갔습니다. 다음에도 아마 그럴 겁니다.' },
        ] },
      ] },
      { t: 'say', who: 'sohye', text: '……살아서 돌아오시오. 그때 산문에서 다시 겨룹시다. 급소에서 비키지 않겠소. 소 공자.', mood: 'soft' },
    ] },

    captive: { bg: 'black', weather: 'none', music: 'tension', next: 'end', steps: [
      { t: 'say', who: 'assassin', name: '붙잡힌 자객', text: '품에 옥패가 있구나. 하나 알려 주지. 그것이 도룡도의 열쇠다. 국사께서 그리 말씀하셨다.' },
      { t: 'say', who: 'assassin', name: '붙잡힌 자객', text: '사가라 국사. 흑응원의 진짜 주인이지. 옥패가 네게 있다고 일러 준 자가 있다. 강남에서 온 자다. 그자는…….' },
      { t: 'sfx', id: 'whoosh' },
      { t: 'narr', text: '등잔불이 꺼졌다. 다시 불을 켰을 때, 사내의 목에는 검은 침이 박혀 있었다. 말하려던 입이 반쯤 열린 채였다.' },
      { t: 'narr', text: '적은 이미 옥패를 알고 있었다. 그것을 알려 준 사람은 강남에 있었다.' },
      { t: 'title', text: '사십 일', sub: '서쪽, 사막으로' },
    ] },
  },
};
