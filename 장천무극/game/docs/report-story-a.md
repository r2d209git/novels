# story-a 보고 — 1~5장 각본

## 만든 것
`js/data/ch01.js` ~ `ch05.js`. 장마다 원문 전체를 읽고 썼다.

## 검증 (실제 출력)
```
ch01 장면9 step131 대사80 선택5 최장70 | item:jade skill:soyo mini:escape1 item:bow duel:orak1 item:receipt
ch02 장면9 step113 대사63 선택5 최장72 | mini:archery1 duel:assassin item:map
ch03 장면9 step111 대사67 선택4 최장72 | skill:hangryong duel:orak2 item:handkerchief
ch04 장면9 step123 대사72 선택4 최장72 | skill:read mini:escape2 skill:flow duel:hasan item:seonghwa item:needles
ch05 장면8 step109 대사61 선택5 최장71 | mini:archery2 mini:buh1 item:arrow item:rubbing duel:sagara1 item:tiger
모두 통과
```
- 자체 검사: import, 키·ID, 한 상자 90자, heart·bond, 장면 도달, 장별 필수 놀이·획득물 1회, 금지어.
- `node --test tests/data.test.js`: ch01~05의 10개 시험(각본 검사, 끝까지 걸어 보기) 모두 통과.

## 원작과 다르게 한 곳
- 2장: 흑응원 자객 결투를 호숫가 탈출 직전에 넣었다(원문에 없음, 계약의 필수 결투).
- 5장: 활쏘기는 원문에 없어 나담 전 연습으로 넣었다. 테무게와 체첸의 판은 줄였다.
- 5장: 테무르부카가 준 명적은 대사로만 나온다. `item:arrow`는 장로가 줄 때 한 번 준다.
- 4장: 마적 두목은 전용 인물이 없어 `soldier` 그림에 이름만 바꿔 썼다.

## 못 한 것
- 화면에서 읽어 보지 못했다. 작성 시점에 `js/duel/index.js`, `js/mini/index.js`가 아직 없어 게임이 뜨지 않는다. 줄바꿈과 놀이 앞뒤 흐름은 통합 뒤 확인이 필요하다.
- 선택 flag는 쓰지 않았다. 선택은 heart·bond와 바로 뒤 반응에만 영향을 준다.

## 남의 파일에서 본 것 (고치지 않음)
- 양양이 무너진 뒤 흐른 햇수: 1·5장 각본은 원문대로 "십육 년", `characters.js`(보로칸)와 ch06·07·09 각본은 "열일곱 해"다. 통일할지 lead가 정해야 한다.
