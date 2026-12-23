// 각본 커서. 장(chapter) 데이터 위를 걷는 순수 해석기.
// cursor = {scene, frames:[{path, i}], then} — path는 scene 안에서 steps 배열까지의 길이라 그대로 저장할 수 있다.
export const startCursor = (sceneId) => ({ scene: sceneId, frames: [{ path: ['steps'], i: 0 }], then: null });

const stepsAt = (scene, path) => path.reduce((node, key) => node?.[key], scene) ?? [];

/** 다음 step을 꺼낸다. → {step, path, cursor, entered} 또는 {end:true} */
export function advance(chapter, cursor) {
  let cur = cursor;
  let entered = false;
  for (;;) {
    const scene = chapter.scenes[cur.scene];
    if (!scene) throw new Error(`${chapter.id}: 없는 장면 '${cur.scene}'`);
    if (cur.frames.length === 0) {
      const next = cur.then ?? scene.next;
      if (!next || next === 'end') return { end: true, cursor: cur };
      cur = startCursor(next);
      entered = true;
      continue;
    }
    const top = cur.frames.at(-1);
    const list = stepsAt(scene, top.path);
    if (top.i >= list.length) {
      cur = { ...cur, frames: cur.frames.slice(0, -1) };
      continue;
    }
    const frames = [...cur.frames.slice(0, -1), { ...top, i: top.i + 1 }];
    return { step: list[top.i], path: [...top.path, top.i], cursor: { ...cur, frames }, entered };
  }
}

/** 선택지를 고른 뒤의 커서. goto가 있으면 반응을 보인 뒤 그 장면으로 간다. */
export function takeOption(cursor, path, index, option) {
  const reply = { path: [...path, 'options', index, 'steps'], i: 0 };
  if (option.goto) return { ...cursor, frames: [reply], then: option.goto };
  return { ...cursor, frames: [...cursor.frames, reply] };
}

export function takeBranch(cursor, path, truthy) {
  return { ...cursor, frames: [...cursor.frames, { path: [...path, truthy ? 'then' : 'else'], i: 0 }] };
}
