# 놀이(minis) 보고

## 만든 것
- `js/mini/` 여섯 놀이, 아홉 단계: escape(1·2), archery(1·2), buh, jade, dive(1·2), evac. 놀이마다 화면(`<이름>.js`)과 순수 로직(`<이름>-logic.js`)을 나눴다. 공용은 `stage.js`(시간·입력·정리), `draw.js`, `figures.js`, `common.js`.
- `css/mini.css`, `tests/mini-*.test.js`, `docs/minis-preview.html`(놀이·단계·난이도 선택. `?auto&game=dive&level=2&difficulty=easy&seed=4`로 바로 시작).
- 배경은 놀이가 스스로 칠한다. 안내·결과·재도전은 코어 몫이라, 1.3초 이름 연출 뒤 바로 시작하고 끝나면 1.9초 뒤 resolve한다.
- 살린 원문: 연청보법 도주, 사람 말고 고삐·시위·깃발·횃불, "살은 빠르다"와 바위 같은 테무르부카·머리 받치기, 물에 비친 북두칠성→셋째 여울→거북바위, "다 다오"에 셋 남기기, 일곱을 놓고 비우기, 소금 창고 16·다리 밑 29·빈민가 52집.
- 키보드: 화살표/WASD와 Space로 전부 조작된다.

## 검증
- `node --test tests/mini-*.test.js`: pass 28, fail 0. 로직 파일 줄 커버리지 97~100%.
- 봇: 늦고 어긋나는 손으로 여러 씨앗을 돌려 보통·쉬움 승률 하한을 확인(도주·활·부흐·옥패·잠수). 피난은 난이도마다 앞을 내다보는 봇으로 한 판씩만 확인. 사람이 해 본 난이도 확인은 아니다.
- headless chromium에서 실제 PointerEvent로 아홉 단계를 끝까지 이김(보통, 시간 2.6배속). 쉬움·어려움은 단계마다 일부만. 오류 0, 끝난 뒤 남은 DOM 0.
- 정지·재개·중단(signal)·모르는 놀이 이름: 여섯 놀이 모두 정상, 중단 뒤 RAF 0.
- 390×844, 360×640, 844×390, 1440×900을 놀이별로 나눠 눈으로 확인(모든 조합은 아님). 프레임당 스크립트 1ms 이하(이 컴퓨터 기준, 실제 휴대전화는 미측정).

## 못 한 것·남은 확인
- **그림 확인 필요**: 이 보고 때 `js/art/fighters.js`는 최소판(타원)이었다. 도주 1(run·hurt, assassin), 부흐(temur·sobaek wrestle, receive, turn), 숨의 원(swim, idle, sky)은 art 완성 뒤 자세·간격·크기를 다시 봐야 한다. 맞출 곳은 `buh.js`의 drawPair·drawThrow, `escape.js`의 drawRunner, `dive.js`의 drawRings·drawPeak.
- 소리도 `audio.js` 최소판이라 귀로 듣지 못했다. 시끄러우면 `stage.sfx` 호출을 줄이면 된다.
- 쉬움 피난은 봇이 신중히 하면 70초를 조금 넘길 수 있다. Firefox·Safari는 보지 않았다.

## 남의 파일에 대해
- `index.html`의 `css/mini.css` 연결은 확인했다. 남의 파일에서 고쳐야 할 버그는 찾지 못했다.
- 각본과 맞춘 점: ch01 도주는 소백 혼자 객잔으로, ch02는 명적 직전까지, ch04는 바위 그늘까지. ch06은 놀이 안의 강바닥에서 이미 "다 다오"를 겪고 각본에서 다시 듣는다. 계약서대로라 두었으나 겹쳐 보이면 story-b가 줄이면 된다.
