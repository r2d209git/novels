/** 요소 만들기. 문자열 자식은 늘 글자 노드가 된다(마크업으로 해석하지 않음). */
export function h(tag, props = {}, ...children) {
  const el = document.createElement(tag);
  for (const [key, value] of Object.entries(props)) {
    if (value === undefined || value === null || value === false) continue;
    if (key.startsWith('on')) el.addEventListener(key.slice(2), value);
    else if (key === 'class') el.className = value;
    else if (key === 'style') el.style.cssText = value;
    else el.setAttribute(key, value === true ? '' : value);
  }
  el.append(...children.flat().filter((c) => c !== null && c !== undefined && c !== false));
  return el;
}

export const wait = (ms, signal) => new Promise((resolve) => {
  if (signal?.aborted) return resolve();
  const id = setTimeout(done, ms);
  function done() { clearTimeout(id); signal?.removeEventListener('abort', done); resolve(); }
  signal?.addEventListener('abort', done, { once: true });
  return undefined;
});

const GUARD_MS = 350;
/** 막 뜬 단추가 앞선 연타를 받지 않게 한다. */
export function guarded(fn) {
  const born = performance.now();
  return (...args) => { if (performance.now() - born > GUARD_MS) fn(...args); };
}

/** 겹창. build(close)가 돌려준 요소를 띄우고, close(value)로 닫힐 때 그 값을 준다. */
export function openPanel(label, build, { dismissable = true, className = '' } = {}) {
  const layer = document.getElementById('layer');
  const before = document.activeElement;
  return new Promise((resolve) => {
    const close = (value) => {
      document.removeEventListener('keydown', onKey, true);
      box.remove();
      before?.focus?.({ preventScroll: true });
      resolve(value);
    };
    const onKey = (e) => {
      if (layer.lastElementChild !== box) return;
      e.stopPropagation();
      if (e.key === 'Escape' && dismissable) { e.preventDefault(); close(undefined); }
      if (e.key === 'Tab') trapTab(e, box);
    };
    const box = h('div', { class: `panel ${className}`, role: 'dialog', 'aria-modal': 'true', 'aria-label': label, tabindex: '-1' });
    box.append(build(close));
    layer.append(box);
    document.addEventListener('keydown', onKey, true);
    (box.querySelector('[data-focus]') ?? box).focus({ preventScroll: true });
  });
}

function trapTab(e, box) {
  const items = [...box.querySelectorAll('button:not(:disabled),input')];
  if (!items.length) return;
  const edge = e.shiftKey ? items[0] : items.at(-1);
  if (document.activeElement === edge || document.activeElement === box) {
    e.preventDefault();
    (e.shiftKey ? items.at(-1) : items[0]).focus();
  }
}
