// 제1장 雪夜殘燈
export default {
  id: 'ch01', no: 1, hanja: '雪夜殘燈', title: '눈 내리는 밤, 꺼지지 않는 등불',
  place: '한수 강가, 양양 맞은편', season: '1289년 겨울',
  start: 'inn',
  scenes: {
    inn: { bg: 'inn', weather: 'none', music: 'lamp', next: 'rumor', steps: [
      { t: 'narr', text: '국수 한 그릇에 동전 여섯 닢. 그런데 이 손님이 탁자에 내려놓은 것은 다섯 닢이었다.' },
      { t: 'say', who: 'sobaek', text: '한 닢은 어디 갔습니까?', mood: 'laugh' },
      { t: 'say', who: 'villager', name: '털모자 장사꾼', text: '국수에 파가 없었다. 파 값을 뺐지.' },
      { t: 'narr', text: '빈 그릇 바닥에, 파 한 조각이 얌전히 붙어 있었다.' },
      { t: 'choice', prompt: '점소이 소백은', options: [
        { text: '제 동전 한 닢을 슬쩍 보탠다', heart: 'in', steps: [
          { t: 'say', who: 'sobaek', text: '제가 반 닢, 손님이 반 닢 보태신 걸로 치지요. 파 한 조각으로 얼굴 붉히면 국수가 체합니다.', mood: 'laugh' },
        ] },
        { text: '“한 조각만큼은 드셨군요” 셈을 따진다', heart: 'ji', steps: [
          { t: 'say', who: 'sobaek', text: '한 조각은 드셨으니 반 닢은 더 내셔야 공평한데, 반 닢짜리 동전은 세상에 없으니 어쩌지요?', mood: 'laugh' },
        ] },
        { text: '웃는 낯으로 손바닥을 쑥 내민다', heart: 'yong', steps: [
          { t: 'say', who: 'sobaek', text: '손님, 여기 파가 있습니다만. 이놈이 제 눈을 똑바로 보고 있습니다.', mood: 'laugh' },
        ] },
      ] },
      { t: 'say', who: 'villager', name: '털모자 장사꾼', text: '……됐다. 내가 낸다.' },
      { t: 'bg', id: 'hill', weather: 'snow' },
      { t: 'narr', text: '지원(至元) 26년 섣달. 송나라가 망한 지 십 년. 한수(漢水) 강가, 객잔 뒷마당에서 외팔의 노인이 기다리고 있었다.' },
      { t: 'say', who: 'sobaek', text: '오늘은 살살 해 주십시오, 사부님.', mood: 'laugh' },
      { t: 'say', who: 'jinsam', text: '나 같은 거지가 무슨 사부냐. 눈에 무게를 싣지 마라. 디딘 발이 빠지기 전에 다음 발이 나간다. 맞지 마라. 그게 전부다.' },
      { t: 'skill', id: 'soyo' },
      { t: 'duel', foe: 'jinsam' },
      { t: 'say', who: 'jinsam', text: '이기는 데 쓰는 거 아니다. 도망가는 데 쓰는 거다. ……들어가 봐라. 국수 붇는다.' },
      { t: 'bg', id: 'inn', weather: 'none' },
      { t: 'narr', text: '사람들은 이 객잔을 ‘등불 집’이라 불렀다. 밤마다 노인이 언덕 장대에 거는 등불이, 강 건너 무너진 양양성(襄陽城)을 향했다.' },
      { t: 'say', who: 'bang', text: '소백아! 또 동전 메워 줬지? 그 버릇 못 고치면 너 장가도 못 간다.' },
      { t: 'narr', text: '만두를 훔쳐 물고 장작더미에서 솟아오른 것은 개방(丐幇)의 거지 아이, 당소소였다. 방 대낭이 덜어 둔 국수를 말없이 밀었다.' },
      { t: 'say', who: 'bang', text: '먹고 가라. 외상이다. 네가 개방 방주 되면 갚아.' },
      { t: 'say', who: 'soso', text: '그럼 영영 못 갚겠네. 개방에 방주가 없어진 지가 언젠데.', mood: 'sad' },
      { t: 'say', who: 'sobaek', text: '방주는 없어도 거지는 있잖아. 거지가 있는 한 개방은 안 망해.', mood: 'soft' },
    ] },

    rumor: { bg: 'inn', weather: 'none', music: 'tension', next: 'horse', steps: [
      { t: 'narr', text: '그날 밤 객청에는 쇠 냄새가 짙었다. 채찍 감은 쌍둥이, 철발우 든 두타, 엄동에 부채 부치는 서생. 문간엔 검은 털옷.' },
      { t: 'say', who: 'rebel', name: '마대곤', text: '점소이. 이 근방에 팔 하나 없는 늙은 거지가 산다더구나. 양양성에서 군졸 노릇을 했다는.' },
      { t: 'narr', text: '소백의 손이 아주 잠깐 멈췄다. 팔 년간 그를 키운 뒷마당의 영감. 진삼(陳三)이었다.' },
      { t: 'say', who: 'goun', name: '서생', text: '하하. 다 같은 걸 찾으러 온 분들 아니오? 북협 곽정(郭靖)이 양양성과 함께 남긴 칼, 도룡도(屠龍刀). 얻는 자는 천하를 호령한다지요.' },
      { t: 'narr', text: '서생의 눈이 뒷마당 창으로 갔다. 눈발 너머, 등불이 흔들리고 있었다. 문간의 검은 털옷은 어느새 없었다. 술잔만 남아 있었다.' },
      { t: 'say', who: 'sobaek', text: '소소. 영감한테 가서 전해 줘. 등불 걸고 바로 헛간에 들어가 계시라고.' },
      { t: 'say', who: 'soso', text: '알았어. 이거 다 먹지 마. 국물 남겨 놔. 국물이 제일 맛있는 거니까!' },
      { t: 'say', who: 'bang', text: '……소백아. 무슨 일이 나도, 너는 나서지 마라.', mood: 'sad' },
    ] },

    horse: { bg: 'inn', weather: 'none', music: 'tension', next: 'hill', steps: [
      { t: 'sfx', id: 'heavy' },
      { t: 'say', who: 'soldier', name: '십호장', text: '수상한 무리가 모인다는 고발이 들어왔다! 모두 통행 패를 내놓아라!', mood: 'angry' },
      { t: 'say', who: 'hwang', text: '패…… 패를 강에 빠뜨려서……. 나리, 이 늙은이는 장작 장수입니다요…….', mood: 'shock' },
      { t: 'narr', text: '병사가 황 노인의 뒷덜미를 잡아 끌었다. 짚신 한 짝이 벗겨져 굴렀다. 강호인들은 탁자 밑에서 채찍만 만지작거렸다.' },
      { t: 'say', who: 'sobaek', text: '멘두, 십호장 나리. 이 눈 속에 먼 길 오셨습니다. 말들은 안녕하십니까?' },
      { t: 'narr', text: '흠 하나 없는 몽골 말이었다. 화롯불을 받은 소백의 눈이 마른 풀빛으로 빛났다. 객청이 얼어붙었다.' },
      { t: 'choice', prompt: '노인을 어떻게 구할까', options: [
        { text: '초원의 인심에 기댄다', heart: 'in', steps: [
          { t: 'say', who: 'sobaek', text: '겨울밤 게르의 문을 두드린 나그네는 원수라도 내쫓지 않는다지요. 이 밤에 일흔 노인을 끌고 가시렵니까?' },
        ] },
        { text: '말이 앞발을 들고 있던 것을 짚는다', heart: 'ji', steps: [
          { t: 'say', who: 'sobaek', text: '이마에 흰 별 박힌 밤색 말, 왼쪽 앞발을 들고 있더군요. 눈이 발굽에 얼어붙은 겁니다. 사흘 안에 갈라집니다.' },
        ] },
        { text: '제 목을 함께 건다', heart: 'yong', steps: [
          { t: 'say', who: 'sobaek', text: '이 노인이 나리의 말 발굽을 고칠 겁니다. 못 고치면 저까지 끌고 가십시오.' },
        ] },
      ] },
      { t: 'say', who: 'soldier', name: '십호장', text: '하하하! 좋다. 늙은이가 내 말 발굽을 고치면 놓아주지. 못 고치면 둘 다 끌고 간다.', mood: 'laugh' },
      { t: 'narr', text: '소백은 짚신을 주워 노인의 발에 신겨 주었다. 반 시진 뒤, 뜨거운 소금물에 발굽의 얼음이 녹아 떨어졌다.' },
      { t: 'say', who: 'soldier', name: '십호장', text: '피가 섞인 놈은 초원에서도 성 안에서도 반쪽짜리다. 하지만 오늘 너는, 반쪽짜리치고는 쓸 만했다.' },
      { t: 'say', who: 'soldier', name: '십호장', text: '새벽에 백 명을 데리고 다시 온다. 투서가 들어왔다. 한인의 글씨였다. 아주 잘 쓴 글씨.' },
      { t: 'say', who: 'rebel', name: '마대곤', text: '오랑캐 잡종이었군. 어쩐지 눈깔이 누렇더라니.' },
      { t: 'choice', prompt: '웃는 것 말고 할 수 있는 게 있을까', options: [
        { text: '“반쪽은 오랑캐, 반쪽은 점소이입니다”', heart: 'in', steps: [
          { t: 'say', who: 'sobaek', text: '예. 술 더 올릴까요?', mood: 'laugh' },
        ] },
        { text: '“채찍은 노인 앞에서 뽑으셨어야지요”', heart: 'yong', steps: [
          { t: 'say', who: 'sobaek', text: '몽골 병사 여섯은 무섭고, 점소이 하나는 만만하십니까?' },
        ] },
      ] },
      { t: 'say', who: 'soso', text: '야! 누가 잡종이래! 소백이가 황 할아버지 구할 때 너희는 뭐 했어!', mood: 'angry' },
      { t: 'say', who: 'soso', text: '……소백아. 진 할아버지가 부르셔. 등불 아래로. 할아버지가, 칼을 갈고 계셨어.', mood: 'sad' },
    ] },

    hill: { bg: 'hill', weather: 'snow', music: 'lamp', next: 'kitchen', steps: [
      { t: 'say', who: 'jinsam', text: '왔느냐. 너, 이 등불을 왜 거는지 아느냐? 죽은 사람들이 본다.' },
      { t: 'say', who: 'jinsam', text: '성이 무너지던 밤에도 눈이 왔다. 곽대협께서 그러셨지. 마지막 한 사람이 남을 때까지 등불을 끄지 마라.' },
      { t: 'say', who: 'jinsam', text: '새벽녘에…… 성문이 열렸다. 부서진 게 아니다. 안에서 누군가 빗장을 벗겼다. 몽골 천호장이었다고들 하더구나.' },
      { t: 'say', who: 'jinsam', text: '……너는 팔 년 동안 네 아비 이야기를 물은 적이 없다. 왜냐?' },
      { t: 'say', who: 'sobaek', text: '영감이 제 눈을 볼 때마다, 아주 잠깐 아픈 얼굴을 하셨거든요.', mood: 'sad' },
      { t: 'say', who: 'jinsam', text: '네 어미 이름은 소청하(蕭靑荷)다. 양양의 여협이었지. 아비 이야기는…… 반쪽만 들으면 반쪽짜리 원한을 품게 된다.' },
      { t: 'say', who: 'jinsam', text: '이 옥패를 가지고 아미산의 곽양(郭襄) 낭자를 찾아가라. 곽대협의 둘째 따님이시다. 그분이 다 해 주실 거다.' },
      { t: 'item', id: 'jade' },
      { t: 'say', who: 'jinsam', text: '가는 길에 태호 인의장의 남궁벽 대협께 이 서신을 드려라. 길동무를 붙여 주실 거다. 그분 귀는 천하에 닿는다더구나.' },
      { t: 'say', who: 'sobaek', text: '영감, 같이 도망가요. 지금. 소소 데리고, 강을 건너서…….', mood: 'shock' },
      { t: 'say', who: 'jinsam', text: '등 뒤에서 죽는 건 양양성에서 한 번이면 족하다. 얘야, 내가 가르친 건 결국 안 맞고 도망가는 법이다. 그게 무공이다.' },
      { t: 'say', who: 'jinsam', text: '너는 내가 가르친 놈 중에 제일 잘한다. 하나뿐이라 제일이지. 하하.', mood: 'laugh' },
      { t: 'sfx', id: 'whoosh' },
      { t: 'narr', text: '등불이 꺼졌다. 바람은 불지 않았다. 날아온 무언가가 심지를 잘라 낸 것이었다.' },
      { t: 'title', text: '뛰어라, 소백아' },
      { t: 'mini', game: 'escape', level: 1 },
    ] },

    kitchen: { bg: 'inn', weather: 'none', music: 'battle', next: 'snowfield', steps: [
      { t: 'say', who: 'soso', text: '진 할아버지는? 가라고 했다고, 그걸 듣고 그냥 왔어?!', mood: 'shock' },
      { t: 'say', who: 'sobaek', text: '그걸 듣고 너 데리러 왔어.' },
      { t: 'say', who: 'rebel', name: '마대곤', text: '여기 있었구나, 잡종. 영감을 잡는 것보다 영감이 아끼는 걸 잡는 게 빠르겠지!' },
      { t: 'narr', text: '채찍이 날았다. 소백은 소금물 솥을 뿌렸다. 밀가루 자루가 터져 주방이 하얘졌다. 숨 열 번도 지나지 않았다.' },
      { t: 'say', who: 'sobaek', text: '반쪽 오랑캐 점소이가 올리는 안주입니다. 방 대낭 절임은 이 근방에서 제일 짭니다.', mood: 'laugh' },
      { t: 'narr', text: '마대곤의 머리가 절임 배추 항아리에 처박혔다. 소백은 다락에서 천에 싼 활을 낚아챘다. 어머니가 남긴 몽골 각궁이었다.' },
      { t: 'item', id: 'bow' },
      { t: 'say', who: 'sobaek', text: '소소. 강 아래 마을로 먼저 가. 나도 금방 갈게.' },
      { t: 'say', who: 'soso', text: '거짓말. 너 거짓말할 때 왼쪽 눈썹이 올라가. 나도 갈 거야. 개방 거지는 의리 없으면 굶어 죽어.', mood: 'sad' },
      { t: 'choice', prompt: '눈물을 꽉 문 얼굴 앞에서', options: [
        { text: '“내 뒤에만 있어”', heart: 'in', bond: { soso: 1 }, steps: [
          { t: 'say', who: 'soso', text: '응. 네 뒤는 내가 봐 줄게.' },
        ] },
        { text: '“같이 가자. 영감 구하러”', heart: 'yong', bond: { soso: 2 }, steps: [
          { t: 'say', who: 'soso', text: '당연하지! 할아버지가 나한테 만두를 몇 개나 사 줬는데!', mood: 'angry' },
        ] },
      ] },
    ] },

    snowfield: { bg: 'hill', weather: 'blizzard', music: 'battle', next: 'lastlamp', steps: [
      { t: 'narr', text: '꺼진 등불 아래, 쇠갈고리를 낀 자객들이 영감을 에워싸고 있었다. 그 뒤에 검은 털옷이 팔짱을 끼고 서 있었다.' },
      { t: 'say', who: 'orak', name: '검은 털옷', text: '진삼. 곽정의 친위대, 양양 동문 백부장. 도룡도는 어디 있느냐.' },
      { t: 'say', who: 'jinsam', text: '모른다. 흑응원(黑鷹院) 매새끼들은 십육 년 전이나 지금이나 남의 뒤만 노리는구나.', mood: 'angry' },
      { t: 'narr', text: '비수 세 자루가 영감의 목을 향해 날았다. 소백의 손이 먼저 움직였다. 숨 한 번 사이에, 시위가 세 번 울었다.' },
      { t: 'sfx', id: 'bow' },
      { t: 'narr', text: '둘은 튕겨 냈다. 마지막 하나가 영감의 어깨에 박혔다. 영감의 군도가 검은 털옷의 왼쪽 귀를 갈랐다.' },
      { t: 'say', who: 'orak', name: '검은 털옷', text: '……몽골 활을 쓰는 남인 아이라. 재미있구나. 이리 오너라.' },
      { t: 'narr', text: '이길 수 있는 상대가 아니었다. 안 맞고, 넘어지고, 일어난다. 배운 것은 그것뿐이었다.' },
      { t: 'duel', foe: 'orak1', allies: ['soso'] },
      { t: 'sfx', id: 'drum' },
      { t: 'narr', text: '강 쪽에서 몽골군의 뿔나팔이 길게 울었다. 검은 털옷이 혀를 찼다.' },
      { t: 'say', who: 'orak', name: '검은 털옷', text: '다시 보자, 활 쏘는 아이야.' },
    ] },

    lastlamp: { bg: 'hill', weather: 'snow', music: 'sorrow', next: 'dawn', steps: [
      { t: 'say', who: 'sobaek', text: '영감! 정신 차려요. 소소야, 천! 천 가져와!', mood: 'shock' },
      { t: 'say', who: 'jinsam', text: '독이다. 얘야, 시간이 없다. 들어라.', mood: 'soft' },
      { t: 'say', who: 'sobaek', text: '싫어요! 나머지는 내일 하세요. 내일, 모레, 글피, 다 들을게요. 그러니까…….', mood: 'sad' },
      { t: 'say', who: 'jinsam', text: '성문을 열었다고 목이 베인 천호장. 그 이름이…… 아르슬란이었다. 네 아비다.' },
      { t: 'say', who: 'jinsam', text: '네 어미는 죽는 날까지 아니라고 했다. 나는 반만 믿었다. 그래서 네 눈을 볼 때마다 아팠다.', mood: 'sad' },
      { t: 'say', who: 'jinsam', text: '오늘 너를 봤다. 몽골 말로 남인 늙은이를 구하고, 몽골 활로 늙은 거지를 구하는 놈을.' },
      { t: 'say', who: 'jinsam', text: '그런 놈의 아비가 성문을 열었겠느냐. 네 아비는 반역자가 아니다. 나는 십육 년 걸려서 겨우 믿었다. 너는 그렇게 오래 걸리지 마라.', mood: 'soft' },
      { t: 'say', who: 'jinsam', text: '……등불. 꺼졌잖느냐. 다시 걸어라.' },
      { t: 'narr', text: '언 손으로 장대를 기어올랐다. 부싯돌이 자꾸 엇나갔다. 여섯 번째에 불이 붙었다. 바람을 등지게, 배운 대로 걸었다.' },
      { t: 'sfx', id: 'lamp' },
      { t: 'say', who: 'jinsam', text: '……됐다. 대협…… 보이십니까. 등불…… 안 꺼졌습니다…….', mood: 'soft' },
      { t: 'narr', text: '눈송이 하나가 영감의 손바닥에 내려앉았다. 녹지 않았다.' },
      { t: 'say', who: 'soldier', name: '십호장', text: '흑응원이군……. 점소이. 하나만 묻자. 네 아비가 몽골인이냐.' },
      { t: 'say', who: 'sobaek', text: '아르슬란. 제 아버지는, 반역자가 아닙니다.' },
      { t: 'say', who: 'soldier', name: '십호장', text: '……그 이름, 어디서도 입에 올리지 마라. 해 뜨기 전에 사라져라. 내 말 발굽 값이다.' },
    ] },

    dawn: { bg: 'innhill', weather: 'none', music: 'sorrow', next: 'road', steps: [
      { t: 'narr', text: '언 땅을 깨어 영감을 묻었다. 소소가 맨손으로, 나중에는 깨진 국그릇으로 흙을 퍼냈다. 무덤 앞에 영감의 군도를 꽂았다.' },
      { t: 'say', who: 'sobaek', text: '영감. 저 열두 살 때 물으셨지요. 나라가 없어지면 협(俠)은 어디로 가야 하느냐고. 저 그때 대답 못 했는데.' },
      { t: 'choice', prompt: '무덤 앞에서 소백은', options: [
        { text: '등불을 올려다본다', heart: 'in', steps: [
          { t: 'say', who: 'sobaek', text: '등불 거는 거. 그게 답이었던 거죠? 나라가 없어져도 등불은 걸 수 있으니까.', mood: 'soft' },
        ] },
        { text: '“나는 칼은 안 쓸래”', heart: 'yong', steps: [
          { t: 'say', who: 'sobaek', text: '칼 때문에 영감이 죽었어. 나는 칼 말고 다른 걸로 할 거야. 뭘로 할지는…… 찾아봐야지.' },
        ] },
        { text: '“아직 모르겠어요” 솔직히 말한다', heart: 'ji', steps: [
          { t: 'say', who: 'sobaek', text: '지금도 모르겠어요. 근데 영감은 알았던 것 같아요. 찾으면, 와서 말씀드릴게요.', mood: 'soft' },
        ] },
      ] },
      { t: 'bg', id: 'inn', weather: 'none' },
      { t: 'narr', text: '엉망이 된 객청. 서생의 빈자리에 종이 한 장이 있었다. ‘찻값. 잔돈은 점소이에게. 고운.’ 지독하게 아름다운 글씨였다.' },
      { t: 'item', id: 'receipt' },
      { t: 'narr', text: '‘한인의 글씨였다. 아주 잘 쓴 글씨.’ 소백은 종이를 접어 옥패 옆에 넣었다.' },
      { t: 'say', who: 'bang', text: '……바보 같은 놈. 나서지 말랬지.', mood: 'sad' },
      { t: 'say', who: 'sobaek', text: '안 나섰어요. 도망쳤어요. 영감이 시킨 대로.', mood: 'laugh' },
      { t: 'say', who: 'bang', text: '거짓말. 왼쪽 눈썹 올라갔다.', mood: 'soft' },
      { t: 'narr', text: '소백은 웃다가, 방 대낭의 어깨에 얼굴을 묻었다. 그리고 그제야 울었다.' },
    ] },

    road: { bg: 'snowroad', weather: 'none', music: 'road', next: 'end', steps: [
      { t: 'say', who: 'soso', text: '너 혼자 보내면 사흘 안에 굶어 죽어. 만두 서른 개, 사흘이면 다 먹을걸.', mood: 'laugh' },
      { t: 'say', who: 'sobaek', text: '열흘은 버텨. 네가 같이 먹으니까 사흘인 거지. ……가자.', mood: 'laugh' },
      { t: 'narr', text: '오 리쯤 갔을 때 소백은 돌아보았다. 영감의 무덤 앞에, 늑대 꼬리 모자를 쓴 사내가 말을 타고 서 있었다.' },
      { t: 'music', id: 'tension' },
      { t: 'narr', text: '사내는 열 걸음 앞까지 다가와 말을 세웠다. 아침 햇살 아래, 그 눈이 소백과 같은 마른 풀빛이었다.' },
      { t: 'say', who: 'temur', name: '말 탄 사내', text: '네가 아르슬란의 아들이냐. 그렇다면 하나만 묻자.', mood: 'angry' },
      { t: 'title', text: '너는, 어느 편이냐?' },
      { t: 'sfx', id: 'wind' },
      { t: 'narr', text: '언덕 위의 등불이 마침내 기름을 다하고 꺼졌다. 사내의 손이 화살통으로 올라갔다. 소백의 입에서는 아무 소리도 나오지 않았다.' },
    ] },
  },
};
