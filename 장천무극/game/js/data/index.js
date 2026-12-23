export const CHAPTERS = [
  ['ch01', '雪夜殘燈', '눈 내리는 밤, 꺼지지 않는 등불'],
  ['ch02', '仁義之莊', '인의라는 이름의 장원'],
  ['ch03', '峨嵋雲深', '아미산 구름 깊은 곳'],
  ['ch04', '聖火西來', '성화는 서쪽에서 오고'],
  ['ch05', '大都風雲', '대도의 바람과 구름'],
  ['ch06', '武當論圓', '무당산에서 원을 논하다'],
  ['ch07', '寶刀誅心', '보도는 마음을 벤다'],
  ['ch08', '古墓長天', '고묘 위의 긴 하늘'],
  ['ch09', '江南血月', '강남의 붉은 달'],
  ['ch10', '華山論劍', '화산에서 검을 논하다'],
].map(([id, hanja, title], i) => ({ id, no: i + 1, hanja, title }));

export const nextChapter = (id) => CHAPTERS[CHAPTERS.findIndex((c) => c.id === id) + 1]?.id ?? null;
export const chapterInfo = (id) => CHAPTERS.find((c) => c.id === id);

let retries = 0;

export async function loadChapter(id) {
  if (!chapterInfo(id)) throw new Error(`없는 장: ${id}`);
  try {
    return (await import(`./${id}.js${retries ? `?r=${retries}` : ''}`)).default;
  } catch (error) {
    retries += 1; // 브라우저는 실패한 모듈 주소를 기억하므로 다음에는 다른 주소로 받는다
    throw error;
  }
}
