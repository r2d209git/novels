// 곡: 연주된 음원 파일을 받아 풀어 되풀이한다. 출처 표시는 CC BY 4.0의 조건이므로 지우지 말 것(설정 화면과 README에 보인다).
export const TRACKS = {
  lamp: 'Senbazuru',
  road: 'Ishikari Lore',
  battle: 'Mountain Emperor',
  tension: 'Eastminster',
  sorrow: 'Nu Flute',
  steppe: 'Finding Movement',
  feast: 'Shenyang',
  heaven: 'Ripples',
  summit: 'Big Mojo',
};
export const MUSIC_IDS = [...Object.keys(TRACKS), 'none'];
export const isSong = (id) => Object.hasOwn(TRACKS, id);
export const CREDIT = {
  by: 'Kevin MacLeod', site: 'https://incompetech.com',
  license: 'CC BY 4.0', licenseUrl: 'https://creativecommons.org/licenses/by/4.0/',
};

const KEEP = 2; // 푼 곡은 크다(분당 약 20MB). 방금 쓴 둘만 들고 있는다
const urlOf = (id) => new URL(`../../audio/${id}.mp3`, import.meta.url);

/** 곡을 받아 푼다. 실패하면 잊어서 다음에 다시 받는다. */
export function createLibrary(ctx, fetcher = globalThis.fetch) {
  const shelf = new Map();
  async function read(id) {
    const res = await fetcher(urlOf(id));
    if (!res.ok) throw new Error(`곡을 받지 못했다: ${id} ${res.status}`);
    return ctx.decodeAudioData(await res.arrayBuffer());
  }
  return function load(id) {
    const found = shelf.get(id) ?? read(id);
    shelf.delete(id);
    shelf.set(id, found);
    found.catch(() => { if (shelf.get(id) === found) shelf.delete(id); });
    while (shelf.size > KEEP) shelf.delete(shelf.keys().next().value);
    return found;
  };
}
