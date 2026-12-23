# 장천무극 — 웹 게임

장편 무협소설 『장천무극』(전 10장)을 옮긴 이야기 게임. 대사와 선택, 실시간 결투, 여섯 가지 놀이로 열 장을 끝까지 플레이한다. 설치도 빌드도 없는 순수 HTML·CSS·JavaScript이며 휴대전화 세로 화면 한 손 조작이 기준이다.

## 실행

```bash
node tools/serve.mjs                # http://127.0.0.1:8080
node tools/serve.mjs 8080 0.0.0.0   # 같은 공유기의 휴대전화에서 http://<이 컴퓨터 주소>:8080
```

바로 하기: <https://r2d209git.github.io/novels/%EC%9E%A5%EC%B2%9C%EB%AC%B4%EA%B7%B9/game/>

정적 파일이라 `index.html`, `css/`, `js/`, `audio/`를 아무 정적 호스팅에 올려도 된다. (`file://`로 직접 여는 것은 브라우저가 모듈을 막아 안 된다.)

## 조작

| | 터치·마우스 | 키보드 |
|---|---|---|
| 이야기 | 화면을 누른다 | Space, Enter, → |
| 치기 | 누르고 모았다가 뗀다 | J, Space |
| 비키기 | 때맞춰 누른다 | K |
| 받기 (4장부터) | 누르고 버틴다 | L |
| 동료 | 한 판에 한 번 | I |
| 절기 (기세가 차면) | 가운데 단추 | U |
| 멈춤 | 오른쪽 위 | Esc |

열을 내면 되돌아올 것이 없다. **일곱을 내고 셋을 남겨라.** 두 번 지면 '이야기로 넘기기'가 나온다.

## 기술

장을 지날수록 는다(`js/duel/techs.js`). 비킨 직후 치기, 흘린 직후 치기, 틈에서 짧게 세 번 치기가 저마다 다른 기술이 되고, 기세가 차면 그 장의 절기가 나간다. 3장부터는 국면이 바뀔 때 힘겨루기가 벌어진다.

## 구조

- `js/data/` 각본과 인물·무공·소지품. 대사를 고치려면 `ch01.js`~`ch10.js`만 고치면 된다.
- `js/core/` 상태, 저장, 각본 재생기, 화면 · `js/duel/` 결투 · `js/mini/` 놀이 · `js/art/` 그림과 소리
- `DESIGN.md` 설계와 각본 형식 · `docs/*-preview.html` 결투·놀이·그림을 따로 시험하는 화면

```bash
npm test    # 각본 검증, 결투 승률, 놀이 규칙
```

## 음악

음악은 Kevin MacLeod ([incompetech.com](https://incompetech.com))의 곡이며 [Creative Commons Attribution 4.0](https://creativecommons.org/licenses/by/4.0/)으로 쓴다. 길이와 크기를 다듬었다(`audio/`).

"Senbazuru", "Ishikari Lore", "Mountain Emperor", "Eastminster", "Nu Flute", "Finding Movement", "Shenyang", "Ripples", "Big Mojo"
