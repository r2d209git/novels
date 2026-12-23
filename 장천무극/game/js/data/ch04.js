// 제4장 聖火西來
export default {
  id: 'ch04', no: 4, hanja: '聖火西來', title: '성화는 서쪽에서 오고',
  place: '하서의 길, 월아천', season: '1290년 늦봄',
  start: 'bandits',
  scenes: {
    bandits: { bg: 'steppe', weather: 'none', music: 'tension', next: 'desert', steps: [
      { t: 'narr', text: '마적은 열둘이었다. 말들이 반원을 그리며 다가왔다. 소백의 왼팔은 독에 굳어 목에 걸려 있었다. 남은 날은 스무여드레.' },
      { t: 'say', who: 'rebel', name: '마적 두목', text: '말과 짐을 두고 가라. 외팔이 꼬마랑 계집애 하나 죽여 봐야 화살만 아깝다.' },
      { t: 'say', who: 'sobaek', text: '말은 못 드립니다. 갈 길이 멀어서요. 짐도 못 드립니다. 이 아이가 먹을 거라서요.' },
      { t: 'narr', text: '두목의 어깨가 반 치 내려갔다. 활잡이들의 숨이 멈췄다. 끝의 젊은 놈은 고삐를 너무 세게 쥐었고, 말이 귀를 젖혔다.' },
      { t: 'narr', text: '따로따로가 아니었다. 하나의 그림처럼, 한꺼번에 보였다. 두 호흡.' },
      { t: 'choice', prompt: '화살이 떠나기 전에', options: [
        { text: '몸을 반 치만 기울이고 기다린다', heart: 'ji', steps: [
          { t: 'narr', text: '첫 화살이 귓가를 지났다. 두 번째는 갈기를 스쳤다. 올 곳을 알면, 반 치면 족했다.' },
        ] },
        { text: '늙은 말의 고삐를 당겨 앞을 막는다', heart: 'yong', steps: [
          { t: 'narr', text: '늙은 말이 앞발을 들었다. 화살은 이미 빈 하늘을 지나고 있었다.' },
        ] },
        { text: '소소의 머리부터 눌러 숙인다', heart: 'in', bond: { soso: 1 }, steps: [
          { t: 'narr', text: '화살 두 대가 숙인 머리 위를 지났다. 소백은 그 사이에도 두목을 보고 있었다.' },
        ] },
      ] },
      { t: 'narr', text: '두목이 말을 몰아 덮쳤다. 열을 다 쏟은 돌진. 소백은 그 손목을 잡아, 쏠리는 쪽으로 반 치를 보탰다. 두목이 풀밭에 떨어졌다.' },
      { t: 'say', who: 'sobaek', text: '저 끝의 젊은 분, 고삐를 너무 세게 쥐십니다. 말 입이 다 헐었을 겁니다. 가서 좀 풀어 주라고 하십시오.' },
      { t: 'say', who: 'rebel', name: '마적 두목', text: '……너는 무엇이냐.', mood: 'shock' },
      { t: 'say', who: 'sobaek', text: '지나가는 외팔이입니다. 서쪽으로.' },
      { t: 'skill', id: 'read' },
      { t: 'say', who: 'soso', text: '너 방금 뭐 한 거야? 다 알고 있었던 것 같았어. 저 사람들이 뭘 할지.', mood: 'shock' },
      { t: 'say', who: 'sobaek', text: '그냥 보였어. 전에는 안 보이던 게. 마음도 셋을 남겨 두면, 그 셋으로 주위가 보이나 봐.' },
      { t: 'narr', text: '밤, 소소가 굳은 왼손을 두 손으로 감싸 비볐다. 검푸른 줄이 팔꿈치를 넘은 것을, 소백은 말하지 않았다.' },
    ] },

    desert: { bg: 'desert', weather: 'sand', music: 'tension', next: 'aisha', steps: [
      { t: 'narr', text: '서른여섯째 날. 사막은 모래의 바다였다. 소소가 고삐를 끌고 걸었다. 소백은 말 위에서 몸을 가누지 못했다.' },
      { t: 'say', who: 'soso', text: '이틀 더 가야 사주면, 남는 게 이틀이야. 그 안에 명교를 찾고, 설득하고…… 진짜 돼?', mood: 'sad' },
      { t: 'say', who: 'sobaek', text: '……이틀이면 돼.', mood: 'soft' },
      { t: 'narr', text: '거짓말이었다. 왼쪽 눈썹이 올라갔을 것이다. 소소는 앞을 보느라 그 얼굴을 보지 못했다.' },
      { t: 'sfx', id: 'wind' },
      { t: 'narr', text: '사막 전체가 신음하듯 울었다. 서쪽 지평선이 사라졌다. 하늘까지 솟은 모래의 벽이 달려오고 있었다.' },
      { t: 'say', who: 'sobaek', text: '소소, 말에 타! 꽉 잡아. 바위 그늘까지만 달리면 돼!', mood: 'shock' },
      { t: 'mini', game: 'escape', level: 2 },
      { t: 'narr', text: '말을 눕히고 그 뒤에 엎드렸다. 수천 개의 바늘이 등을 때렸다. 품 안에서 소소가 떨었다. 그때, 가슴의 둑이 터졌다.' },
      { t: 'sfx', id: 'heartbeat' },
      { t: 'narr', text: '얼음 덩어리가 심장으로 밀려들었다. 그래서 놓았다. 소소를 안은 팔, 그 셋만 남기고. 버티지 않으니, 밀고 들어오지도 않았다.' },
      { t: 'narr', text: '저녁 해를 등지고 모래 언덕에 흰옷이 서 있었다. 불꽃이 사람 모양을 한 것 같았다. 그 사람이 모르는 말로 무어라 말했다.' },
    ] },

    aisha: { bg: 'firehall', weather: 'none', music: 'lamp', next: 'hasan', steps: [
      { t: 'say', who: 'aisha', name: '흰옷의 여인', text: '깼네. 월아천이야. 명교 분타. 아파? 좋아. 아프면 살아 있는 거야.' },
      { t: 'say', who: 'aisha', name: '흰옷의 여인', text: '흑사독. 사흘 남았네. 해독도 사흘 밤 걸려. 하루라도 늦으면 끝이야.' },
      { t: 'say', who: 'aisha', name: '흰옷의 여인', text: '폭풍 때 혈도 하나 뚫렸어. 그때 죽었어야 해. 근데 안 죽었어. 왜?' },
      { t: 'say', who: 'sobaek', text: '버티니까 더 밀고 들어오길래요. 놓았습니다. 다는 아니고, 조금 남기고.' },
      { t: 'say', who: 'aisha', name: '흰옷의 여인', text: '……이상한 사람. 독은 물이야. 막으면 차오르고, 차오르면 넘쳐. 흘려보내야 해. 머리보다 네 몸이 먼저 아는 거야.' },
      { t: 'say', who: 'soso', text: '소백아! 살았어? 진짜 살았어? 이 언니가 너 들쳐 업고 왔어. 혼자서!', mood: 'sad' },
      { t: 'say', who: 'aisha', text: '아이샤. 여기선 성녀(聖女)라고 불러. 성녀는 이름 없어. 그냥 성녀야.' },
      { t: 'say', who: 'aisha', text: '네 눈. 반쪽이지? 나도 반쪽이야. 엄마는 페르시아, 아버지는 한인. 그래서 알아봤어. 모래 언덕에서.', mood: 'soft' },
      { t: 'narr', text: '반쪽끼리는 알아본다. 모르는 말이었지만, 이제는 무슨 말이었는지 알 것 같았다. ‘너도구나.’' },
    ] },

    hasan: { bg: 'firehall', weather: 'none', music: 'tension', next: 'cure', steps: [
      { t: 'say', who: 'hasan', text: '하산(何山)이다. 열화존자라고도 부르지. 살아서 여기 온 건 운이 좋은 거다. 강남 손님이 와 있는 건 운이 나쁜 거고.' },
      { t: 'say', who: 'sobaek', text: '그 손님, 혹시 겨울에도 부채를 부치지 않습니까?' },
      { t: 'say', who: 'hasan', text: '하하. 그럼 이야기가 빠르겠군. 옥패를 내놓아라. 도룡도가 있는 곳이 새겨졌다는.', mood: 'laugh' },
      { t: 'narr', text: '장정들이 품과 보따리를 뒤졌다. 옥패는 없었다. 하산의 눈이 소소의 대나무 막대에 멎었다.' },
      { t: 'say', who: 'soso', text: '이거 제 밥줄이에요. 부러뜨리면 아저씨가 저 평생 먹여 살려야 돼요.', mood: 'laugh' },
      { t: 'say', who: 'hasan', text: '(통, 통, 통) ……속이 꽉 찼군. 사흘 뒤에 다시 묻겠다. 그리고 성녀를 너무 믿지 마라. 성녀는 명교의 것이다.' },
      { t: 'say', who: 'soso', text: '……죽는 줄 알았어. 개방 막대는 끝마디만 비어 있거든. 그 아저씨는 가운데만 두드렸잖아. 나 잘했지?', mood: 'laugh' },
      { t: 'say', who: 'sobaek', text: '소소. 너 진짜 무섭게 똑똑하다.', mood: 'soft' },
    ] },

    cure: { bg: 'firehall', weather: 'none', music: 'lamp', next: 'tower', steps: [
      { t: 'say', who: 'aisha', text: '너 지금 막고 있어. 힘 빼. 길 내 줘. 물은 아래로 가. 네가 막지 않으면 저절로 가.' },
      { t: 'narr', text: '일곱을 놓고 셋을 남겼다. 차가운 것이 어깨에서 팔로, 손끝으로 흘렀다. 똑. 검은 방울에 은그릇이 검게 물들었다.' },
      { t: 'skill', id: 'flow' },
      { t: 'say', who: 'aisha', text: '잠들면 안 돼. 오늘은 독이 마지막으로 버티는 밤이야. 말 좀 해. 아무거나. 네 얘기.' },
      { t: 'choice', prompt: '열에 들뜬 채, 무슨 이야기를 할까', options: [
        { text: '영감의 등불 이야기', heart: 'in', bond: { aisha: 2 }, steps: [
          { t: 'say', who: 'sobaek', text: '양양에 등불이 있었습니다. 죽은 사람들이 본다고, 하룻밤도 안 거르고 거셨습니다.', mood: 'soft' },
          { t: 'say', who: 'aisha', text: '……우리도 불을 지켜. 그 할아버지, 좋은 사제였네.', mood: 'soft' },
        ] },
        { text: '풀리지 않는 찻값 쪽지 이야기', heart: 'ji', bond: { aisha: 1 }, steps: [
          { t: 'say', who: 'sobaek', text: '글씨 끝을 튕기는 버릇 하나가, 양양에서 여기까지 저를 따라옵니다.' },
          { t: 'say', who: 'aisha', text: '그래서? 그다음은? ……왜? 계속해. 자지 마.' },
        ] },
        { text: '대답 못 한 질문 이야기', heart: 'yong', bond: { aisha: 1 }, steps: [
          { t: 'say', who: 'sobaek', text: '어느 편이냐고, 만나는 사람마다 묻습니다. 살아야 대답을 하지요.', mood: 'laugh' },
          { t: 'say', who: 'aisha', text: '나한텐 아무도 안 물어. 성녀는 편이 정해져 있대.', mood: 'sad' },
        ] },
      ] },
      { t: 'say', who: 'aisha', text: '……네 아버지. 이름 뭐야?' },
      { t: 'say', who: 'sobaek', text: '아르슬란이요. 바린부의.' },
      { t: 'say', who: 'aisha', text: '우리 엄마는 대도의 의관이었어. 겨울마다 늙은 몽골 장군이 침을 맞으러 왔어. 술에 취하면, 울었어.', mood: 'sad' },
      { t: 'title', text: '너는 반역자가 아니다', sub: '아르슬란, 내 아우야' },
      { t: 'say', who: 'aisha', text: '‘반역자가 아닌데, 내가…… 내가 너를…….’ 매번 거기서 말을 못 했어. 그 장군 이름, 보로칸이야.' },
      { t: 'narr', text: '아버지의 형이었다. 마흔째 날 밤, 날이 바뀌기 반 시진 전. 마지막 검은 방울이 떨어졌다. 똑. 손이 따뜻해졌다.' },
      { t: 'say', who: 'aisha', text: '끝났어. 근데 이제 너는 위험해. 오늘 밤 하산이 강남 손님을 만나. 와서 봐. 네가 보고, 네가 판단해.' },
    ] },

    tower: { bg: 'firehall', weather: 'embers', music: 'tension', next: 'spring', steps: [
      { t: 'narr', text: '탑 위 구멍으로 성화당이 내려다보였다. 꺼지지 않는 불 곁에 붉은 장포와 흰 얼굴의 서생. 고운이었다.' },
      { t: 'say', who: 'goun', text: '맹주의 친필 약조요. 도룡도를 얻으면, 그 안에 든 곽정의 병법을 명교와 나누겠다는.' },
      { t: 'say', who: 'hasan', text: '맹주는 누명 쓴 아이를 거두겠다 하셨다. 그럼 그 누명은, 누가 씌웠소?' },
      { t: 'say', who: 'goun', text: '존자께서는 농담을 좋아하시는군. 아, 그 아이 입은 막아서 넘겨주시오.' },
      { t: 'say', who: 'goun', text: '아미산에서 붙잡혔던 흑응원 놈도 입이 가벼워서, 내가 직접 닫아 주어야 했소.' },
      { t: 'say', who: 'aisha', text: '내일이 성화제야. 존자는 나더러 신도들한테 거사를 외치래. 나는 깃발이거든. 너는 오늘 밤에 나가. 나가는 길까지만, 같이 가.' },
    ] },

    spring: { bg: 'crescent', weather: 'stars', music: 'battle', next: 'parting', steps: [
      { t: 'say', who: 'hasan', text: '성녀. 한밤중에 손님을 어디로 모시느냐.' },
      { t: 'say', who: 'aisha', text: '샘 구경.' },
      { t: 'say', who: 'hasan', text: '성화당의 불꽃은 위에서 누가 내려다보면 흔들린다. 다 들었구나. 주워 온 아이 하나 태우는 데는, 한 손으로 족하다.' },
      { t: 'narr', text: '한밤의 사막이 한낮처럼 달아올랐다. 소백은 활을 내려놓았다. 하산의 숨을 보았다. 한 번에 열을 쏟을 사람이었다.' },
      { t: 'say', who: 'sobaek', text: '활은 멀리 있는 사람한테 쓰는 겁니다.' },
      { t: 'duel', foe: 'hasan', allies: ['aisha', 'soso'] },
      { t: 'narr', text: '불은 어깨에서 허리로, 발바닥으로 지나갔다. 젖은 모래가 쉬이익 끓었다. 하산의 몸이 샘을 거슬러 날아가 물에 떨어졌다.' },
      { t: 'sfx', id: 'splash' },
      { t: 'say', who: 'hasan', text: '……너는. 내 열화장을 땅에 버렸구나.', mood: 'shock' },
      { t: 'say', who: 'sobaek', text: '버린 게 아니라 흘려보냈습니다. 독을 빼던 방법입니다. 존자의 성녀한테 배웠습니다.' },
      { t: 'say', who: 'goun', text: '훌륭하오. 절임 항아리에 사람 머리를 처박던 점소이가, 넉 달 만에 열화존자를 샘물에 처박다니.', mood: 'laugh' },
      { t: 'say', who: 'sobaek', text: '고운 선생. 찻값 잔돈, 아직 안 받았습니다. 글씨가 좋아서 쪽지도 가지고 있습니다. 인의장 편액만큼.' },
      { t: 'narr', text: '고운의 웃음이 사라졌다. 부채가 펼쳐졌다. 부채살 사이에서 검은 침 셋. 하나는 소백에게, 둘은 아이샤에게.' },
      { t: 'narr', text: '하나를 잡고, 하나를 튕기고, 하나를 젖은 모래로 덮었다. 숨 한 번이었다. 그 숨 한 번이, 길었다.' },
      { t: 'say', who: 'sobaek', text: '이것도 잔돈으로 받겠습니다.' },
      { t: 'say', who: 'goun', text: '……넉 달 만에 이렇게 되다니. 잔돈은 넉넉히 준비해 두지요. 다음에 뵙겠소, 소 공자. 강남에서.' },
    ] },

    parting: { bg: 'crescent', weather: 'stars', music: 'lamp', next: 'shazhou', steps: [
      { t: 'narr', text: '하산은 젖은 봉투를 꺼냈다. 남궁벽의 친필 약조였다. 그런데 그 손님이 방금 성녀를 죽이려 했다. 하산은 봉투를 샘에 놓아 버렸다.' },
      { t: 'say', who: 'hasan', text: '……인의라. 가라. 오늘 밤 나는 샘에 빠졌을 뿐이다. 성녀, 너도 가겠느냐.' },
      { t: 'say', who: 'aisha', text: '안 가. 내가 가면 저 가난한 신도들은 누가 지켜? 내일 나는 말할 거야. 존자가 시키는 말 말고, 내 말로.' },
      { t: 'say', who: 'hasan', text: '……너는 언제 이렇게 컸느냐.', mood: 'soft' },
      { t: 'say', who: 'aisha', text: '존자가 안 볼 때.' },
      { t: 'narr', text: '아이샤가 소백에게 불꽃 새긴 은 패를 건넸다. 명교 사람에게 보이라는 성화패였다.' },
      { t: 'item', id: 'seonghwa' },
      { t: 'say', who: 'aisha', text: '이건 은침. 길은 쓰지 않으면 닫혀. 가끔 이걸로 열어 줘. 네 몸은 이제 길을 알아.' },
      { t: 'item', id: 'needles' },
      { t: 'say', who: 'aisha', text: '반쪽. 모래 언덕에서 나 무슨 말 했는지 알아?', mood: 'soft' },
      { t: 'choice', prompt: '모르는 말이었지만', options: [
        { text: '“……‘너도구나’?”', heart: 'in', bond: { aisha: 2 }, steps: [
          { t: 'say', who: 'aisha', text: '페르시아 말인데. 어떻게 알았어? ……바보.', mood: 'laugh' },
        ] },
        { text: '“반쪽은 반쪽을 알아본다면서요”', heart: 'ji', bond: { aisha: 1 }, steps: [
          { t: 'say', who: 'aisha', text: '응. ‘너도구나’라고 했어. 알면서 묻게 하네.', mood: 'laugh' },
        ] },
        { text: '“살아서 와서 듣겠습니다”', heart: 'yong', bond: { aisha: 1 }, steps: [
          { t: 'say', who: 'aisha', text: '……‘너도구나.’ 지금 들어. 사막에선 다음을 믿지 마.', mood: 'soft' },
        ] },
      ] },
      { t: 'say', who: 'aisha', text: '아이샤라고 불러 줘. 한 번만. 성녀 말고.', mood: 'soft' },
      { t: 'say', who: 'sobaek', text: '다시 만날 때까지 살아 계십시오, 아이샤.', mood: 'soft' },
      { t: 'say', who: 'aisha', text: '너나 살아. 두 번은 안 빼 줘. ……세 번은 생각해 볼게.', mood: 'laugh' },
    ] },

    shazhou: { bg: 'desert', weather: 'none', music: 'road', next: 'end', steps: [
      { t: 'narr', text: '사주 성 우물가. 소소가 막대 끝마디의 진흙을 풀어, 흠 하나 없는 옥패를 꺼내 놓았다.' },
      { t: 'say', who: 'soso', text: '너 진짜 진 할아버지 같아졌다. 좋은 건데, 좀 쓸쓸하다. 이젠 네가 혼자 서 있으면 난 갈대 뒤에서 보고만 있잖아.', mood: 'sad' },
      { t: 'choice', prompt: '일부러 활짝 웃는 얼굴에', options: [
        { text: '“국수는 매일 해 줄게. 약속”', heart: 'in', bond: { soso: 2 }, steps: [
          { t: 'say', who: 'soso', text: '약속! 그래야 너, 아직 소백이라는 거 알지.', mood: 'laugh' },
        ] },
        { text: '“옥패는 네가 지켰잖아”', heart: 'ji', bond: { soso: 2 }, steps: [
          { t: 'say', who: 'soso', text: '……그건 그래. 존자도 속였으니까 내가 존자 위네!', mood: 'laugh' },
        ] },
        { text: '“다음엔 같이 도망치자”', heart: 'yong', bond: { soso: 1 }, steps: [
          { t: 'say', who: 'soso', text: '좋아. 절임 항아리는 내가 고를게!', mood: 'laugh' },
        ] },
      ] },
      { t: 'say', who: 'sobaek', text: '대도로 가자. 아버지가 뭐라고 했는지 아는 사람이 거기 있어.' },
      { t: 'sfx', id: 'whoosh' },
      { t: 'narr', text: '눈처럼 흰 매가 우물가로 내리꽂혔다. 발목의 대롱에 종이 한 장. 몽골 글자 위에, 서툰 한자가 덧붙어 있었다.' },
      { t: 'title', text: '從兄', sub: '사촌에게' },
      { t: 'say', who: 'villager', name: '위구르 노상인', text: '……황금 씨족의 인장이다.', mood: 'shock' },
      { t: 'narr', text: '칸의 피. 흰 매가 날개를 펼쳐, 대도가 있는 동북쪽 하늘로 날아올랐다.' },
    ] },
  },
};
