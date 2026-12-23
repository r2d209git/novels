# 장천무극 웹게임 — 설계 계약서

원작: `../chapters/01~10.md` (읽기 전용. 절대 수정 금지).
설정집: `장천무극_base/bible/*.md` (참고용. 원문과 다르면 **원문 우선**).

## 1. 게임 한 줄
세로 화면 한 손 조작. 원작 10장을 **이야기 장면(대사·선택) + 실시간 결투 + 장면별 놀이**로 플레이한다.
핵심 원리는 원작의 "**일곱을 내고 셋을 남겨라**". 기(氣) 10칸 중 셋을 남기는 자가 이긴다.
소백의 무공이 자라면 조작 자체가 바뀐다: 피하기 → 셋 남기기 → 흘리기 → 돌리기(圓) → 펼치기(長天).

## 2. 기술 규칙
- 빌드 없음. 순수 ES 모듈 + CSS. 의존성 0. 외부 요청은 Google Fonts 스타일시트뿐(실패해도 동작).
- `index.html`을 정적 서버로 열면 동작. 경로는 전부 상대 경로.
- 모바일 우선: 360×640 ~ 430×932 세로, 가로·데스크톱(1440×900)에서도 안 깨짐. 터치 대상 44px 이상, 본문 16px 이상, 최소 13px.
- 입력은 Pointer Events(마우스·터치 공용) + 키보드. `touch-action:none`은 놀이 영역에만. 멀티터치 시 primary만.
- `prefers-reduced-motion` / 옵션 `reducedMotion`이면 흔들림·번쩍임·눈보라 최소화.
- alert/confirm/prompt, 다운로드, 서비스워커, 외부 fetch 금지(샌드박스 프레임에서 돈다). localStorage는 try/catch.
- 사용자 문자열은 textContent. 파일 하나 800줄 이하, 함수는 짧게, 상태는 불변 갱신 선호(프레임 루프 내부 파티클은 예외).
- 캔버스는 devicePixelRatio(상한 2) 대응, 탭이 숨으면(`document.hidden`) 정지, dt는 상한 50ms.
- 순수 로직은 DOM 없는 파일로 분리하고 `node --test tests/`로 검증.

## 3. 미술 방향 (표지 `docs/cover-reference.svg`를 따른다)
납작한 그림자 실루엣 + 등불 하나의 빛. 밤 남색, 달빛, 붉은 끈, 등불 금색. 수묵 붓선.
CSS 변수(코어의 `css/base.css`가 정의, 모두 이것만 쓴다):
`--night:#05070f --deep:#0e1430 --dusk:#232b4a --mist:#8d97bd --moon:#cdd3ea --paper:#f4efe2 --gold:#d8c48f --lamp:#ffcf78 --blood:#a3201c --jade:#7fb8a4`
글꼴 변수: `--serif`(본문 명조) `--brush`(제목 붓글씨). 이모지 금지. 둥근 카드·그림자 떡칠 금지, 얇은 선과 여백.
인물 얼굴은 이목구비를 최소화(눈·눈썹 붓선 정도)하고 **옷·머리·소지품 실루엣과 역광**으로 구별한다. 어설픈 만화 얼굴 금지.

## 4. 파일 소유권 (남의 파일은 수정 금지. 문제 발견 시 최종 보고에 적기)
| 담당 | 파일 |
|---|---|
| lead | index.html, css/base.css, css/app.css, js/core/*, js/main.js, js/data/{characters,items,skills,index}.js, tests/core*.js, tests/data*.js |
| story-a | js/data/ch01.js ~ ch05.js |
| story-b | js/data/ch06.js ~ ch10.js |
| duel | js/duel/*, css/duel.css, tests/duel*.js |
| minis | js/mini/*, css/mini.css, tests/mini*.js |
| art | js/art/* , tests/art*.js, docs/art-preview.html |

## 5. 공용 ID
**인물(who)**: sobaek 소백, soso 당소소, cheongwan 육청완, sohye 연소혜, aisha 아이샤, arana 아라나, jinsam 진삼, bang 방 대낭, hwang 황 노인, goun 고운, orak 오락(검은 털옷), temur 테무르부카, namgung 남궁벽, jodaebung 조대붕, wangmaeng 왕맹, gwakyang 곽양, hasan 하산, borokhan 보로칸, batu 바투, sagara 사가라, janggunbo 장군보, yukcheonu 육천우, nojangno 노 장로, yanggwa 목소리(양과), yongnyeo 목소리(소용녀), hajokdo 하족도, musaek 무색선사, singjo 신조,
soldier 몽골 병사, rebel 의군, crowd 사람들(군중), assassin 흑응원 자객, villager 백성, disciple 아미 제자, elder 장로(양주 개방 눈먼 노파 포함), narrator(내부용)
표시 이름을 바꿔야 하면 step에 `name:'젊은 검객'`처럼 덮어쓴다.

**배경(bg)**: inn 등불 집 객청, innhill 언덕의 장대 등불과 무덤(눈·한수·양양 성벽), ruins 양양 폐허, snowroad 눈길, reeds 갈대밭, manor 인의장 외관(태호), banquet 인의장 연회 대청, manornight 인의장 밤 누각, emei 아미산 구름, goldpeak 금정, desert 사막, firehall 성화당, crescent 월아천(초승달 샘), daidu 대도 거리, steppe 나담 초원, archive 비서감 서고, wudang 무당산 오두막, hanriver 한수 밤 강가, underwater 강바닥, guiyun 귀운장·대청(불타는 버전은 weather:'embers'), tomb 종남산 고묘 돌문, cliff 고묘 바위산 꼭대기(天), yangzhou 양주 운하 골목, bloodmoon 양주 남문 밖 강가 붉은 달, bridge 이십사교, huashan 화산 정상, huashandawn 화산 새벽, black 어둠
**날씨(weather)**: none, snow, blizzard, rain, mist, sand, embers, petals, stars, leaves
**음악(music)**: lamp(고요·그리움), road(길), tension, battle, sorrow, heaven(깨달음), feast, steppe, summit, none
**효과음(sfx)**: tap, page, choice, whoosh, hit, heavy, perfect, block, hurt, bow, arrowhit, drum, gong, flute, bell, splash, heartbeat, lamp, seal, win, lose, wind, qi
**무공(skill)**: soyo 개방 소요권(1), hangryong 亢龍有悔(3), read 살로 읽기(4), flow 흘려보내기(4), circle 원(圓)(6), sky 장천무극(8)
**소지품(item)**: bow 어머니의 각궁, jade 옥패 靑荷, receipt 고운의 찻값 쪽지, map 아미산 지도, handkerchief 매화 손수건, seonghwa 성화패, needles 은침 아홉, tiger 호두패, arrow 명적, rubbing 南 수결 탁본, pebble 원을 그은 조약돌, dragonsaber 도룡도, coins 찻값 아홉 닢, decree 칸의 답 汝父不叛

## 6. 각본 데이터 형식
```js
// js/data/ch01.js
export default {
  id:'ch01', no:1, hanja:'雪夜殘燈', title:'눈 내리는 밤, 꺼지지 않는 등불',
  place:'양양 폐허', season:'1289년 겨울',
  start:'inn',
  scenes:{
    inn:{ bg:'inn', weather:'snow', music:'lamp', next:'rumor', steps:[
      {t:'narr', text:'…'},
      {t:'say', who:'soso', text:'…', mood:'laugh'},
      {t:'choice', prompt:'(선택) 질문', options:[
         {text:'선택지', heart:'in', bond:{soso:1}, flag:'gaveNoodle', steps:[…짧은 반응…], goto:'다른scene(선택)'},
      ]},
      {t:'if', flag:'gaveNoodle', then:[…steps], else:[…steps]},
      {t:'item', id:'jade'}, {t:'skill', id:'hangryong'},
      {t:'bg', id:'innhill', weather:'blizzard'}, {t:'music', id:'battle'}, {t:'sfx', id:'hit'},
      {t:'mini', game:'escape', level:1},
      {t:'duel', foe:'orak1', allies:['soso']},
      {t:'title', text:'汝父不叛', sub:'네 아비는 배반하지 않았다'},   // 화면 가득 글자
    ]},
  }
}
```
- `mood`: calm(기본) laugh sad angry shock soft. `next` 생략 또는 `'end'` = 장 끝.
- `heart`: 'in'(仁 어짊) | 'ji'(智 지혜) | 'yong'(勇 용기). 결말의 별호를 정한다. 모든 선택지는 heart를 가진다. 정답·오답은 없다.
- `bond`: soso cheongwan sohye aisha arana 만. ±1~2. 인연 = 믿음과 동료애. 연애 묘사는 원작의 담백한 선(손수건·약속·귀 끝이 붉어짐)까지만, 신체 묘사·성적 암시 금지.
- 분량: 장당 step 90~140개, 장면 5~9개, 선택 4~6회. 한 상자 최대 90자(모바일 3~4줄). 긴 글은 나눈다. 지문은 줄이고 대사 위주.
- **원문의 명대사와 문장을 최대한 살려 압축**한다. 장마다 원문 전체를 읽고 쓴다. 원작을 안 읽은 사람도 줄거리가 이어지게. 장 끝에는 원문의 갈고리.
- 문체: bible/06_style_guide.md를 따른다(인물별 말투, 외래어·현대어 금지). 한자는 첫 등장 때만 병기.
- 놀이·결투는 이야기에 묶는다: 직전에 상황을, 직후에 결과를. 승패 분기는 엔진이 처리(지면 다시 하기, 두 번 지면 '이야기로 넘기기'). 결과에 따른 대사는 `{t:'if', flag:'lastWin'}` 로 쓸 수 있다.
- 문자열만 담는 순수 데이터. 함수·import 금지.

### 장별 필수 놀이 (순서 자유, 이야기에 맞는 위치에)
| 장 | mini | duel | 얻는 것 |
|---|---|---|---|
| 1 | escape(1) 눈보라 도주 | orak1 버티기 | bow, jade, receipt, soyo |
| 2 | archery(1) 갈대밭: 의군 구하기 | assassin 인의장의 밤 자객·추격 | map |
| 3 | — | orak2 금정, 첫 승리 | hangryong, handkerchief |
| 4 | escape(2) 사막 탈출 | hasan 열화장 | read, flow, seonghwa, needles |
| 5 | archery(2) 나담 활쏘기(원문에 없으면 연습·시범으로), buh(1) 테무르부카 | sagara1 버티기 | arrow, tiger, rubbing |
| 6 | jade(1) 옥패 별자리, dive(1) 한수 잠수 | janggunbo 대련 | circle, pebble, dragonsaber |
| 7 | — | namgung1 (필패. 진행됨) | — |
| 8 | dive(2) '비우기' 호흡 수련 | singjo 폭포 아래 대련 | sky |
| 9 | evac(1) 등불로 피난 이끌기 | namgung2 | coins |
| 10 | — | hajokdo, sagara2 | decree |

## 7. 모듈 인터페이스
공통 `opts`: `{audio, reducedMotion, signal(AbortSignal)}`. `host`는 화면을 꽉 채운 빈 `position:relative` 요소. 모듈은 자기 DOM을 만들고 끝나면 리스너·RAF·DOM을 모두 정리한다. `signal` 중단 시 정리 후 `{result:'quit'}` 로 resolve. 일시정지 단추와 '나가기'는 **코어가 상단 오른쪽 56px 정사각에 겹쳐 그린다**(그 자리는 비워 둘 것). 코어는 `host.dispatchEvent(new Event('pause'|'resume'))` 를 보낸다.
```js
// js/duel/index.js
export const FOES // {orak1:{name,title,...},...}
export function startDuel(host, {foe, arts:['soyo','hangryong',…배운 무공], ally:'soso'|null, difficulty:'easy'|'normal'|'hard', bond:0~10, ...opts})
  // → Promise<{result:'win'|'lose'|'quit', stats:{perfect, reserve /*셋을 남긴 횟수*/, hitsTaken, time}}>
// js/mini/index.js
export const MINIS // {escape:{name:'…', how:['조작 설명 한 줄', …]}, …}
export function startMini(host, {game, level, difficulty, ...opts}) // → Promise<{result:'win'|'lose'|'quit', score /*0~100*/}>
// js/art/backdrop.js
export function createBackdrop(canvas, {bg, weather, reducedMotion}) // → {set({bg,weather}) 0.8초 교차, resize(), pause(), resume(), destroy()}
// js/art/portraits.js
export function portraitSVG(who, mood) // → '<svg …>' 문자열 (viewBox 0 0 400 520, 허리 위, 배경 투명). 모르는 who는 익명 실루엣
// js/art/fighters.js
export function drawFighter(ctx, who, pose, t, {x, y /*발 위치*/, scale /*1=키 180px*/, facing:1|-1, alpha})
  // t: 포즈 시작 후 초. pose: idle ready windup_thrust windup_sweep windup_palm windup_pull windup_dart strike dodge receive turn sky hurt down bow_draw bow_loose run ride wrestle swim
  // who: sobaek orak assassin hasan sagara janggunbo namgung namgungblade singjo hajokdo temur soldier soso rebel villager (그 외는 기본 실루엣)
// js/art/audio.js
export function createAudio() // → {unlock(), sfx(id), music(id), setVolume({music,sfx} 0~1), suspend(), resume()}  WebAudio 합성만. 실패해도 예외 없음
```
art 담당은 **맨 먼저** 위 네 파일의 최소 동작판을 몇 분 안에 저장하고, 그다음 품질을 올린다. duel·minis는 처음부터 이 import로 짠다.

## 8. 결투 설계 (duel 담당)
실시간 1:1. 화면 위 2/3 무대(좌 소백, 우 상대), 아래 1/3 조작(엄지). 화면은 단순하게, 상대의 **몸짓이 신호**다.
- 기 10칸을 둥근 획(원) 또는 열 개의 붓점으로 표시하고 **셋의 금**을 뚜렷이. 저절로 차오름.
- **치기**(누르고 있으면 기를 모으고 떼면 그만큼 냄). 낸 뒤 셋 미만이면 '회(悔)': 잠시 무방비·회복 정지. 정확히 셋 언저리를 남기면 '유회(有悔)': 큰 덤. 1·2장(hangryong 이전)에는 이 덤이 없고 몸으로 배우게.
- **비키기**(때맞춰 탭). 정확하면 틈이 열린다.
- **받기**(flow 이후 등장, 누르고 있기): flow=받은 힘을 땅으로 흘려 피해 감소+기 회복 / circle=받은 뒤 도는 원이 닫힐 때 떼면 되돌려 침 / sky=받을수록 원이 하늘로 넓어지고, 상대의 힘이 저절로 비어 간다. 이때 상대를 쓰러뜨리지 않고 '거둔다'.
- 공격 종류: thrust, sweep(비키기 어려움), palm(강함, 받을 값어치), dart(빠른 연속), pull(구음백골조: circle로 받으면 끊긴다, sky만 받음), feint(속임: 먼저 움직이면 손해).
- 상대: orak1(45초 버티기=승), assassin, orak2, hasan(열화장), sagara1(버티기), janggunbo(받기 연습·대련), namgung1(2단계: 처음엔 이기다가 구음백골조에 무너짐. result는 'lose'지만 연출로 마무리), singjo(날갯짓 받기), namgung2, hajokdo(금 소리 박자에 맞춘 공격), sagara2(용상반야공 12층: 층마다 강해지는 장력을 끝까지 받아내고 셋으로 되돌림).
- 동료(ally) 한 번 쓰는 도움: soso 국수(회복), cheongwan 셈(잠시 느려지고 다음 수가 글로 보임), sohye 검(큰 틈), aisha 은침(회(悔) 해제+회복), arana 매(상대 공격 끊기).
- 첫 등장 조작은 그 자리에서 짧게 가르친다(멈춘 화면 + 한 줄). 난이도 easy는 신호가 길고 피해가 적다. 보통 난이도로 처음 하는 사람이 1~3번 안에 이길 수 있어야 한다. 한 판 40~100초.
- 순수 엔진 `js/duel/engine.js`(`createDuel(cfg)`, `step(state, dtMs, input)` → 새 상태+이벤트)와 화면을 분리. 난수는 시드 주입. 봇으로 각 상대의 승률을 재는 테스트를 넣는다.
- 키보드: J/Space 치기, K 비키기, L 받기, I 동료.

## 9. 놀이 설계 (minis 담당) — 한 판 30~70초, 각각 손맛이 다르게
- escape: 달리는 소백. 위/아래 밀기 또는 좌·우 반쪽 탭으로 길을 바꾸며 자객의 비수·바위를 피하고 등불(또는 물)을 줍는다. 1=눈보라 숲, 2=사막 모래폭풍(말).
- archery: 당겨서(드래그) 겨누고 놓는다. 바람·거리. 1=갈대밭에서 의군을 쫓는 기병의 **말고삐·활시위·깃발**을 쏘아 떨어뜨림(사람을 죽이지 않는다), 2=나담 과녁(움직이는 과녁, 말 위의 박자).
- buh: 몽골 씨름. 살로 읽기. 상대 무게가 쏠리는 쪽을 느끼고 좌우로 받아 흘리다 틈에 당겨 넘긴다. 마지막에 상대의 머리를 받쳐 준다.
- jade: 옥패의 획과 물에 비친 북두칠성. 별을 순서대로 이어 물길 글자를 푼다(뒤집힌 상). 틀리면 물결이 인다. 3단계.
- dive: 숨의 원. 커졌다 작아지는 원에 맞춰 누르고 떼며 숨을 돌려 내려간다. 1=강바닥의 도룡도(칼의 유혹 '다 다오'에 셋을 남기고 손을 뗀다), 2=폭포·바위 위의 비우기(점점 아무것도 하지 않는 것이 답이 된다).
- evac: 양주 운하 골목을 내려다보는 그림. 등불을 탭해 켜고 끄며 사람들의 무리를 순찰을 피해 수문까지 이끈다. 3개 골목.
각 놀이는 시작 전 1줄 조작 안내(`MINIS.how`), 점수, 지는 조건을 가진다. easy에서는 매우 너그럽게.

## 10. 완료 보고
끝나면 자기 테스트를 돌리고, 브라우저(headless chromium)로 실제 화면을 캡처해 눈으로 확인한 뒤 `docs/report-<담당>.md`에 30줄 이내로: 만든 것, 검증 결과(실제 출력), 못 한 것, 남의 파일에서 발견한 문제.
git 커밋·게시·패키지 전역 설치는 하지 않는다. 임시 파일은 자기 세션 스크래치패드에.

## 11. 개발 도구
- `node tools/serve.mjs <포트>` 정적 서버(기본 127.0.0.1). 담당별 포트: lead 8080, duel 8081, minis 8082, art 8083. **자기가 띄운 프로세스만** 끈다(PID로).
- 화면 캡처: `import {launch, PHONE} from './tools/browser.mjs'` → playwright-core. 캡처는 스크래치패드에 저장하고 Read로 직접 본다.
- 단독 실행 페이지가 필요하면 `docs/<담당>-preview.html`.
