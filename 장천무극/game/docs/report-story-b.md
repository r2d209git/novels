# story-b 보고 — 6~10장 각본
## 만든 것
`js/data/ch06.js` ~ `ch10.js`. 장마다 원문 전체를 읽고 썼다. 10장은 원문 十절의 등불, 十一절(마흔다섯 해 뒤)까지 담았다.

## 검증 (실제 출력에서 옮김)
```
ch06 scenes 9 top 140 선택 6 | skill:circle duel:janggunbo mini:jade1 item:pebble mini:dive1 item:dragonsaber
ch07 scenes 9 top 140 선택 5 | duel:namgung1
ch08 scenes 7 top 132 선택 5 | mini:dive2 skill:sky duel:singjo
ch09 scenes 9 top 134 선택 5 | mini:evac1 duel:namgung2 item:coins
ch10 scenes 9 top 140 선택 5 | duel:hajokdo duel:sagara2 item:decree
```
- 자체 검사(import, 키·ID, 90자, heart·bond, 장면 도달, 필수 놀이, 금지어): 다섯 장 모두 OK.
- `node --test tests/data.test.js`: 20개 중 20개 통과(6~10장 검사와 끝까지 걸어 보기 포함).
- top은 선택·조건 안쪽을 뺀 step 수다. 안쪽까지 세면 장당 147~159로, 140을 넘는다.

## 원작과 다르게 한 곳
- 10장: 혼전, 하산과 라마의 대결, 쌍편 형제, 오절 논의를 줄이거나 뺐다.
- 10장 사가라전: `foes.js`의 sagara2가 '열두 층을 받고 한 푼을 돌려주는' 결투라, 원문의 마지막 일격 자리에 두었다.
- 10장 남봉: 연애는 담백하게 줄였다. 입맞춤은 뺐고, 十一절의 '다섯 부인'은 '다섯 벗'으로 바꿨다.

## 못 한 것
- 화면에서 읽어 보지 못했다. `js/duel/index.js`, `js/mini/index.js`가 아직 없다. 줄바꿈과 결투 앞뒤 흐름은 통합 뒤 확인이 필요하다.
- flag `c6_notMine`, `c9_temurChoice`는 켜기만 하고 뒤에서 쓰지 않는다. 쓰는 것은 `c7_gounFamily`(9장), `c9_orakKind`(10장)다.

## 남의 파일에서 본 것 (고치지 않음)
- `foes.js`의 승리 문구가 바로 뒤 각본 대사와 겹친다: namgung2 "죽이지 않습니다…", hajokdo "금은 혼자 타면 소리다.", sagara2 "염주가 무거워 보이셔서요." 특히 sagara2는 염주가 끊기기 전에 나온다. 승리 문구를 바꾸는 편이 좋다.
- `characters.js` PARTING.soso "소백아! 국물 남겨 놨지?!"도 10장 마지막 장면의 대사와 같다. 잇달아 두 번 나올 수 있다.
- `disciple`의 기본 이름은 '아미 제자'다. 10장에서는 이름만 '무당의 젊은 검객'으로 덮어썼으니 그림이 맞는지 봐야 한다.
- 양양 함락 뒤 햇수: 6·7·9장은 원문대로 "열일곱 해", 10장 정월은 "열여덟 해"다. 1·5장의 "십육 년"과 통일할지는 lead가 정한다.
