// 제2장 仁義之莊
export default {
  id: 'ch02', no: 2, hanja: '仁義之莊', title: '인의라는 이름의 장원',
  place: '장강에서 태호로', season: '1290년 정월',
  start: 'arrow',
  scenes: {
    arrow: { bg: 'snowroad', weather: 'none', music: 'tension', next: 'boat', steps: [
      { t: 'say', who: 'temur', name: '말 탄 사내', text: '다시 묻는다. 너는 어느 편이냐?' },
      { t: 'choice', prompt: '너는 어느 편이냐', options: [
        { text: '“……모르겠습니다.”', heart: 'ji', steps: [
          { t: 'say', who: 'temur', name: '말 탄 사내', text: '모른다고? 정직하기는 하구나. 아르슬란의 아들이.' },
        ] },
        { text: '“어젯밤까지는 객잔 편이었습니다”', heart: 'in', steps: [
          { t: 'say', who: 'sobaek', text: '국수 먹으러 오는 손님 편이요. 그런데 객잔이 없어졌네요.', mood: 'laugh' },
        ] },
        { text: '“이름도 안 대는 분 편은 아닙니다”', heart: 'yong', steps: [
          { t: 'say', who: 'temur', name: '말 탄 사내', text: '혀는 살아 있구나. 그 혀가 언제까지 붙어 있을지.' },
        ] },
      ] },
      { t: 'say', who: 'temur', name: '말 탄 사내', text: '제 편을 모르는 놈은 아무 편도 못 된다. 바람에 굴러다니는 마른 풀이지.', mood: 'angry' },
      { t: 'sfx', id: 'arrowhit' },
      { t: 'narr', text: '활도 없이 손목만 튕겨 던진 화살이, 소백의 발치 눈 속에 한 자나 박혔다. 회색 늑대 털 깃이 부르르 떨렸다.' },
      { t: 'say', who: 'temur', text: '바린부의 화살이다. 네 아비 이름이 더럽혀진 거라면, 그걸 들고 대도로 와서 다시 말해 봐라. 나는 테무르부카다.' },
      { t: 'say', who: 'temur', text: '아르슬란의 형, 보로칸의 아들.' },
      { t: 'say', who: 'soso', text: '그러니까 네 사촌이네? 처음 만나서 하는 말이 저거야? 너희 집안 무섭다.', mood: 'shock' },
      { t: 'say', who: 'sobaek', text: '내가 키운 집안 아니야. 가자, 남쪽으로. 영감이 인의장 들러서 아미산 먼저 가라고 했어.' },
    ] },

    boat: { bg: 'hanriver', weather: 'stars', music: 'road', next: 'reeds', steps: [
      { t: 'narr', text: '소금 배를 얻어 탔다. 소백은 노를 젓고, 소소는 선주 곁에서 맛있게 먹는 일을 맡았다. 강물은 동으로, 장강으로 흘렀다.' },
      { t: 'narr', text: '밤이면 소백은 옥패를 꺼냈다. 앞면에는 어머니의 이름, 청하(靑荷). 뒷면에는 물결처럼 얽힌, 알 수 없는 선들.' },
      { t: 'say', who: 'soso', text: '……소백아. 그 사촌 말이 신경 쓰여? 바람에 굴러다니는 마른 풀이라는 거.' },
      { t: 'say', who: 'sobaek', text: '마른 풀도 나쁘지 않아. 어디든 굴러가잖아. 뿌리 박힌 나무는 거기서만 살아야 하고.' },
      { t: 'say', who: 'soso', text: '그래도 마른 풀은, 불붙으면 금방 타 버려.', mood: 'sad' },
      { t: 'say', who: 'sobaek', text: '……너 가끔 무섭게 똑똑한 소리 한다.', mood: 'soft' },
      { t: 'say', who: 'soso', text: '개방 거지는 다 도사야. 굶으면 생각이 많아지거든. 오늘은 생선국 두 그릇 먹었으니까 바보고. 잔다!', mood: 'laugh' },
    ] },

    reeds: { bg: 'reeds', weather: 'none', music: 'tension', next: 'shrine', steps: [
      { t: 'narr', text: '보름째, 장강 기슭. 피난민 백여 명이 제방을 달리고 있었다. 그 뒤로 몽골 기병 오십 기가 사냥하듯 천천히 몰아왔다.' },
      { t: 'narr', text: '허리 굽은 노인이 지팡이를 짚고 비틀거렸다. ‘황 노인 같다.’ 그런 생각이 들었다.' },
      { t: 'say', who: 'soso', text: '너 지금 왼쪽 눈썹 올라가 있어. ‘안 갈 거야’ 하고 거짓말하려는 얼굴.' },
      { t: 'say', who: 'sobaek', text: '선주님, 저희는 여기서 내립니다. 생선국 정말 맛있었어요!', mood: 'laugh' },
      { t: 'narr', text: '갈대밭에는 진(陣)이 쳐져 있었다. 길 잃은 기병들이 같은 자리를 맴돌았다. 그때 백호장이 외쳤다. “갈대를 태워라!”' },
      { t: 'narr', text: '사람은 쏘지 않는다. 고삐와 시위와 깃발이면 된다. 소백은 어머니의 활을 들었다.' },
      { t: 'mini', game: 'archery', level: 1 },
      { t: 'narr', text: '마지막으로 테무르부카의 화살을 걸었다. 촉 뒤에 구멍 셋 뚫린 뼈가 달린, 우는 화살. 명적(鳴鏑)이었다.' },
      { t: 'sfx', id: 'bow' },
      { t: 'say', who: 'sobaek', text: '후퇴하라! 강 쪽에 매복이다! 바린의 명적이다, 강을 등지고 후퇴하라!', mood: 'angry' },
      { t: 'narr', text: '몽골 말이었다. 하늘에서 화살이 울었다. 불씨가 진흙에 떨어지고, 말발굽이 돌아섰다. 마른 풀이 오십 기를 돌려세웠다.' },
      { t: 'say', who: 'soso', text: '너 방금 몽골 말로 뭐라고 했어?' },
      { t: 'say', who: 'sobaek', text: '강에 무서운 거 있으니까 집에 가라고.', mood: 'laugh' },
      { t: 'narr', text: '차가운 손가락 하나가 소백의 목 옆 혈도에 얹혔다.' },
      { t: 'say', who: 'cheongwan', name: '낮은 목소리', text: '움직이지 마세요. 당신은 누구죠? 왜 몽골 말을 그렇게 잘하죠? 그 명적은 어디서 났나요?' },
      { t: 'say', who: 'sobaek', text: '점소이였고, 어머니께 배웠고, 처음 만난 사촌이 던져 줬습니다. 저는 거짓말하면 왼쪽 눈썹이 올라간답니다.' },
      { t: 'say', who: 'soso', text: '맞아요! 지금은 안 올라갔어요!', mood: 'laugh' },
    ] },

    shrine: { bg: 'reeds', weather: 'stars', music: 'lamp', next: 'gate', steps: [
      { t: 'say', who: 'cheongwan', text: '육청완(陸淸婉)이라고 해요. 할아버지는 태호 귀운장의 육천우 어른이시고, 저는 강북 의군의 군사예요. 목덜미는 미안했어요.' },
      { t: 'say', who: 'jodaebung', text: '덕분에 살았네, 친구! 하하! ……자네, 눈이 좀 특이하군.' },
      { t: 'narr', text: '버려진 사당에 백여 명이 숨었다. 불은 피울 수 없었다. 볼이 홀쭉한 아이 셋이 어미 품에 웅크리고 있었다.' },
      { t: 'narr', text: '소백은 품에서 녹인 만두 열 개를, 아이들과 어미의 손에 다 쥐여 주었다.' },
      { t: 'say', who: 'soso', text: '그거 우리 마지막 식량이잖아!', mood: 'shock' },
      { t: 'say', who: 'sobaek', text: '내일 또 구하면 되지. 쟤들은 오늘 못 먹으면 내일이 없어.', mood: 'soft' },
      { t: 'narr', text: '계단에서 금(琴) 소리가 났다. 바람 소리만큼 작게. 소백은 세 걸음 떨어져 앉아, 소리가 끝날 때까지 기다렸다.' },
      { t: 'say', who: 'cheongwan', text: '정말로 아무렇지 않아요? 사람들이 당신 눈을 보고 얼굴을 바꾸는 거?' },
      { t: 'say', who: 'sobaek', text: '익숙한 거지요. 익숙한 것과 괜찮은 것은 다르다는 걸 압니다. 그래도 익숙해지면 웃을 수는 있습니다.' },
      { t: 'say', who: 'cheongwan', text: '조 두령은 열다섯에 양양에서 가족을 다 잃었어요. 그분이 당신 눈에서 본 건 당신이 아니라 그날이에요.' },
      { t: 'say', who: 'cheongwan', text: '당신은 몽골 말로 몽골 병사들을 속였어요. 그들도 고향에 아이가 있겠죠. 당신은, 어느 편이에요?' },
      { t: 'choice', prompt: '또 그 질문이었다', options: [
        { text: '“저 아이들 편입니다. 오늘은요”', heart: 'in', bond: { cheongwan: 2 }, steps: [
          { t: 'say', who: 'sobaek', text: '내일 몽골 병사의 아이가 굶고 있으면, 그때는 그 아이 편일지도 모르고요.' },
        ] },
        { text: '“보름을 굴려도 답이 안 나옵니다”', heart: 'ji', bond: { cheongwan: 1 }, steps: [
          { t: 'say', who: 'sobaek', text: '다만 만두를 쥐고 자는 저 얼굴들을 보면, 편보다 먼저 떠오르는 게 있습니다.' },
        ] },
        { text: '“쫓기는 쪽 편입니다. 누구든”', heart: 'yong', bond: { cheongwan: 1 }, steps: [
          { t: 'say', who: 'sobaek', text: '쫓기던 사람이 쫓는 사람이 되면, 그날은 또 바꿔 서야겠지요.' },
        ] },
      ] },
      { t: 'say', who: 'cheongwan', text: '그건 편이 아니에요, 소백. 그건 그냥…… 사람이에요.', mood: 'laugh' },
      { t: 'say', who: 'sobaek', text: '그럼 사람 편 하겠습니다. 그런 편이 없으면, 만들면 되지요.', mood: 'laugh' },
      { t: 'say', who: 'cheongwan', text: '……이상한 사람이네요. 인의장에 가신다고요? 저희도 그리로 가요. 그 서신, 도착할 때까지 아무에게도 보이지 마세요. 저한테도요.' },
    ] },

    gate: { bg: 'manor', weather: 'none', music: 'road', next: 'tea', steps: [
      { t: 'narr', text: '열흘 뒤, 태호. 해도 지기 전에 횃불을 환히 밝힌 장원이 있었다. 편액에 금빛 두 글자. 인의(仁義).' },
      { t: 'narr', text: '넉넉하고 따뜻한 글씨였다. 그런데 획 끝이 살짝 뒤로 튕겨 올라가는 버릇이, 어딘가 낯익었다.' },
      { t: 'say', who: 'namgung', text: '먼 길 오느라 고생 많았네. 이제 안심하게. 여기서는 아무도 자네들을 쫓지 못하네.', mood: 'soft' },
      { t: 'narr', text: '의군의 맹주, 인의검 남궁벽(南宮璧). 흰 장포에 검은 칼집. 우는 아낙이 옷자락을 붙들어도 뿌리치지 않았다. 그가 진삼의 서신을 펼쳤다.' },
      { t: 'say', who: 'namgung', text: '……내가 늦었구나. 서신에 이리 적혀 있네. ‘제자라고 할 것은 없으나, 내 목숨보다 귀한 아이’라고.', mood: 'sad' },
      { t: 'narr', text: '소백은 고개를 숙였다. 팔 년 동안 그 비슷한 말도 한 적 없는 영감이었다. 눈앞이 흐려졌다.' },
      { t: 'say', who: 'namgung', text: '인의장은 진 형의 집이나 다름없네. 그러니 자네의 집이기도 하지.', mood: 'soft' },
      { t: 'narr', text: '뒤돌아보니 육청완이 횃불 아래 서서 편액을 올려다보고 있었다. 아무 표정도 없이.' },
    ] },

    tea: { bg: 'manornight', weather: 'none', music: 'lamp', next: 'banquet', steps: [
      { t: 'say', who: 'namgung', text: '벽라춘(碧螺春)일세. 나도 그날 밤 양양 동문에 있었네. 진 형이 팔을 잃는 것을 내 눈으로 봤지.' },
      { t: 'narr', text: '영감은 그 밤을 이야기하면서, 남궁벽이라는 이름을 한 번도 입에 올리지 않았다.' },
      { t: 'say', who: 'sobaek', text: '성문은 안에서 열렸다고 들었습니다. 그리고 제 아버지는, 반역자가 아니라고 들었습니다.' },
      { t: 'say', who: 'namgung', text: '……그렇게 믿는 게 좋겠지. 자네는 아들이니까. 한데 진 형이 다른 것은 남기지 않으셨나? 어머님의 유품 같은 것.', mood: 'soft' },
      { t: 'choice', prompt: '품속의 옥패가 차갑게 가슴을 눌렀다', options: [
        { text: '“만두 서른 개요”', heart: 'ji', steps: [
          { t: 'say', who: 'sobaek', text: '객잔 대낭이 싸 주셨는데, 오는 길에 다 나눠 먹었습니다. 하나도 안 남았어요.', mood: 'laugh' },
        ] },
        { text: '“등불 거는 법을 남기셨습니다”', heart: 'in', steps: [
          { t: 'say', who: 'sobaek', text: '바람을 등지게 걸어야 밤새 안 꺼진답니다. 저한테는 그게 제일 큰 유품입니다.', mood: 'soft' },
        ] },
        { text: '“왜 물으십니까?”', heart: 'yong', steps: [
          { t: 'say', who: 'sobaek', text: '혹시 찾으시는 거라도 있으신지요. 점소이는 손님 찾는 물건을 잘 찾습니다.' },
        ] },
      ] },
      { t: 'say', who: 'namgung', text: '하하하! 진 형이 왜 자네를 목숨보다 귀하다 했는지 알겠군!', mood: 'laugh' },
      { t: 'narr', text: '그 온화한 눈 깊은 곳에서 무언가가 움직였다. 갈대 사이로 사냥감을 찾던 기병의 눈과, 아주 조금 닮아 있었다.' },
      { t: 'narr', text: '객사로 돌아오니 등불이 꺼져 있었다. 누군가 보따리를 뒤지고 있었다. 복면 위의 두 눈이 소백의 품을 보았다.' },
      { t: 'duel', foe: 'assassin', allies: ['soso'] },
      { t: 'narr', text: '그림자는 지붕을 넘어 사라졌다. 이렇게 밝은 장원에서, 호각 한 번 울리지 않았다. 화살통에서 화살 한 대가 비어 있었다.' },
      { t: 'say', who: 'soso', text: '큰 집은 도둑도 크네.', mood: 'sad' },
    ] },

    banquet: { bg: 'banquet', weather: 'none', music: 'feast', next: 'murder', steps: [
      { t: 'say', who: 'namgung', text: '나라는 잃었소. 그러나 백성은 남았소! 진삼 형의 넋을 위하여! 이 젊은이가 진 형의 제자요!' },
      { t: 'say', who: 'wangmaeng', text: '잠깐. 네 어미 이름이 뭐냐. ……소청하? 아르슬란, 양양 성문을 연 그 몽골 놈한테 시집간!', mood: 'angry' },
      { t: 'music', id: 'tension' },
      { t: 'narr', text: '철장(鐵掌) 왕맹의 쇳덩이 같은 손이 멱살을 잡아 올렸다. 충혈된 눈. 그 분노 아래에 오래 묵은 슬픔이 고여 있었다.' },
      { t: 'choice', prompt: '피할 수 있는 손이었다', options: [
        { text: '피하지 않고 그 눈을 마주 본다', heart: 'in', steps: [
          { t: 'narr', text: '‘이 사람이 본 건 내가 아니라 그날이다.’ 소백은 매달린 채 가만히 있었다.' },
        ] },
        { text: '대나무 막대를 뽑은 소소를 말린다', heart: 'ji', bond: { soso: 1 }, steps: [
          { t: 'say', who: 'sobaek', text: '소소, 내려놔. 이분은 지금 나한테 화난 게 아니야.', mood: 'soft' },
        ] },
        { text: '매달린 채 또렷이 이름을 댄다', heart: 'yong', steps: [
          { t: 'say', who: 'sobaek', text: '예. 소청하의 아들, 소백입니다. 숨긴 적 없습니다.' },
        ] },
      ] },
      { t: 'say', who: 'namgung', text: '그만두게, 왕 형. 아비가 성문을 열었다 해도, 그것이 어찌 두 살배기의 죄겠는가. 그렇지 않은가, 소백?', mood: 'soft' },
      { t: 'narr', text: '감싸 주는 눈이었다. 멱살잡이보다 그 눈이 더 아팠다. 다정한 말 속에, 아버지의 죄가 사실로 못 박혀 있었다.' },
      { t: 'say', who: 'sobaek', text: '……제 아버지는, 성문을 열지 않았습니다.' },
      { t: 'narr', text: '아무도 믿지 않았다. 맹주만 슬프게 고개를 저었다. 그럴수록 그의 인의는 더욱 빛났다.' },
    ] },

    murder: { bg: 'manornight', weather: 'mist', music: 'lamp', next: 'escape', steps: [
      { t: 'say', who: 'soso', text: '자. 네 몫 고기 챙겨 왔어. 근데 그 맹주 아저씨, 감싸 주는데 왜 기분이 나쁘지?' },
      { t: 'say', who: 'soso', text: '꼭 만두를 주면서 ‘너 이거 훔친 거지만 내가 봐줄게’ 하는 것 같았어. 난 안 훔쳤는데.', mood: 'sad' },
      { t: 'sfx', id: 'bell' },
      { t: 'music', id: 'tension' },
      { t: 'say', who: 'crowd', text: '왕 두령이 죽었다! 몽골 화살이다! ……저놈이다. 아르슬란의 씨!', mood: 'shock' },
      { t: 'narr', text: '왕맹의 목에 꽂힌 것은, 그날 밤 방에서 사라진 소백의 화살이었다. 횃불과 칼이 둥글게 조여 왔다.' },
      { t: 'say', who: 'soso', text: '아니야! 우리 둘이서 호숫가에서 고기 먹고 있었다고!', mood: 'angry' },
      { t: 'say', who: 'namgung', text: '베지 않네. 창고에 가두게. 사흘 동안 내가 직접 조사하겠네.', mood: 'sad' },
      { t: 'say', who: 'crowd', text: '역시 맹주님이시다…….' },
      { t: 'bg', id: 'black', weather: 'none' },
      { t: 'narr', text: '창고의 높은 창에서 명주실에 매달린 종이가 내려왔다. ‘축시 이각에 쇠사슬을 풉니다. 제 금 소리만 따라오세요.’' },
    ] },

    escape: { bg: 'manornight', weather: 'mist', music: 'tension', next: 'end', steps: [
      { t: 'narr', text: '사람들이 매일 드나드는 뒤뜰 전체에, 아무도 모르게 진이 쳐져 있었다.' },
      { t: 'narr', text: '왼쪽으로 열 걸음, 오른쪽으로 일곱, 다시 왼쪽으로 열셋. 없던 길이 나타났다. 금 소리 끝, 호숫가에 청완이 서 있었다.' },
      { t: 'say', who: 'cheongwan', text: '왕 두령의 목에 손가락 자국이 다섯 개 있었어요. 화살은 죽은 뒤에 꽂은 거예요. 당신이 아니라는 걸, 믿는 게 아니라 알아요.' },
      { t: 'narr', text: '안개가 갈라졌다. 방을 뒤지던 그 복면이었다. 이번에는 매 발톱처럼 휜 쇠갈고리를 끼고. 양양의 언덕에서 보았던 그 장갑이었다.' },
      { t: 'say', who: 'assassin', text: '품속의 것을 내놓아라.' },
      { t: 'duel', foe: 'assassin', allies: ['soso', 'cheongwan'] },
      { t: 'narr', text: '자객이 검은 물로 몸을 던졌다. 멀리서 횃불이 움직이기 시작했다.' },
      { t: 'say', who: 'cheongwan', text: '……인의장의 등불은 너무 밝아요. 그림자가 짙을 만큼. 아미산까지 가는 길이에요. 벗어나지 마세요.' },
      { t: 'item', id: 'map' },
      { t: 'choice', prompt: '청완은 남겠다고 했다', options: [
        { text: '“사람 편이 하나 생겼습니다. 낭자 덕분에”', heart: 'in', bond: { cheongwan: 2 }, steps: [
          { t: 'narr', text: '고요한 눈이 아주 잠깐 흔들렸다. 맑은 물에 돌멩이 하나가 떨어진 것처럼.' },
        ] },
        { text: '“혼자 남아 무엇을 보시려고요?”', heart: 'ji', bond: { cheongwan: 1 }, steps: [
          { t: 'say', who: 'cheongwan', text: '이 등불이 무엇을 비추고, 무엇을 감추는지요.' },
        ] },
        { text: '“꼭 갚으러 오겠습니다”', heart: 'yong', bond: { cheongwan: 1 }, steps: [
          { t: 'say', who: 'cheongwan', text: '갚지 않아도 돼요. 살아서 오세요.', mood: 'soft' },
        ] },
      ] },
      { t: 'narr', text: '쪽배가 안개 속으로 미끄러졌다. 누각 위에 흰 장포가 서 있었다. 쫓으라 소리치지도 않고, 그저 내려다보고 있었다.' },
      { t: 'sfx', id: 'whoosh' },
      { t: 'narr', text: '그 곁의 가는 그림자가 무언가를 촤르륵 펼쳤다. 부채였다. 이 엄동설한에.' },
      { t: 'narr', text: '‘찻값. 잔돈은 점소이에게.’ 그 글씨 끝에도, 편액과 똑같이 튕겨 올라간 획이 있었다.' },
      { t: 'narr', text: '쫓지 않는 사냥꾼은 둘 중 하나다. 사냥감을 놓쳤거나, 어디로 달아나는지 보고 싶거나.' },
      { t: 'title', text: '너무 밝았다', sub: '그림자가 짙을 만큼' },
    ] },
  },
};
