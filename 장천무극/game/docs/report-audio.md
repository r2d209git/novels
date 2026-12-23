# 음향 보고
- 만든 것: `js/art/audio.js`(문·타이머·음량), `audio-kit.js`(악기), `audio-sfx.js`(효과음 23), `audio-music.js`(곡 9와 none). 모두 WebAudio 합성, 800줄 미만. 시험은 `docs/audio-preview.html`(수치 검사 단추 포함, `docs/audio-check.js`)과 `tests/audio.test.js`.
- 예외 없음: AudioContext가 없거나, 생성자가 터지거나, 빈 껍데기여도 모든 메서드가 조용히 넘어간다(테스트 4개 통과).
- 타이머: 곡이 흐를 때 1개, unlock 전·멈춤·none은 0개. 곡을 30번 연달아 바꿔도 쌓이지 않는다. 사라진 곡의 노드는 페이드 뒤 떼어진다.
- 수치(OfflineAudioContext, 음량 1): NaN 0, 무음인 소리 없음, 최악(싸움 곡+효과음 연타) 꼭대기 0.93, 두 음량이 0이면 출력이 정확히 0. 효과음을 고친 뒤 feast·steppe·summit은 다시 재지 않았다(곡 코드는 lamp·sorrow 반주만 바뀜).
- 누를 때(pointerdown) 소리가 막히는 기기는 손을 뗄 때 다시 연다. 막힌 상황을 흉내 내어 확인했다.
- 못 한 것: 귀로 듣지 못했다. 곡의 느낌, 음악과 효과음의 균형, 실제 휴대전화(특히 iOS)는 사람이 들어 봐야 한다. 작은 스피커는 400Hz 아래를 깎은 수치로만 어림했고, 타격음은 음악보다 작게 나온다.
