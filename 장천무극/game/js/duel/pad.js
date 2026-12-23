// 엄지 셋: 비키기·받기·치기, 그리고 한 번뿐인 동료. DOM과 글쇠를 읽어 엔진 입력으로 바꾼다.
import { ALLIES } from './rules.js';
import { guardArt } from './engine.js';
import { TECHS, canUlt, ultOf } from './techs.js';

const KEYS = { KeyJ: 'strike', Space: 'strike', KeyK: 'dodge', KeyL: 'guard', KeyI: 'ally', KeyU: 'ult' };
const LABELS = { dodge: ['비키기', 'K'], guard: ['받기', 'L'], strike: ['치기', 'J'], ally: ['', 'I'], ult: ['', 'U'] };
const GUARD_NAMES = { flow: '흘리기', circle: '돌리기', sky: '펼치기' };

export function createPad(state) {
  const held = { strike: false, guard: false, dodge: false, ally: false, ult: false };
  const fresh = { strike: false, guard: false, dodge: false, ally: false, ult: false };
  const el = document.createElement('div');
  el.className = 'duel-pad';
  const buttons = {};
  const pointers = new Map(); // pointerId → 단추 이름

  function press(name) {
    if (held[name] || buttons[name].hidden || buttons[name].disabled) return;
    held[name] = true; fresh[name] = true;
    buttons[name].classList.add('is-held');
  }
  function lift(name) { held[name] = false; buttons[name].classList.remove('is-held'); }
  function releaseAll() { Object.keys(held).forEach(lift); Object.keys(fresh).forEach((k) => { fresh[k] = false; }); pointers.clear(); }

  for (const name of ['dodge', 'guard', 'strike', 'ally', 'ult']) {
    const b = document.createElement('button');
    b.type = 'button'; b.className = `duel-btn duel-${name}`;
    const label = document.createElement('b'); label.textContent = LABELS[name][0];
    const key = document.createElement('kbd'); key.textContent = LABELS[name][1];
    b.append(label, key);
    buttons[name] = b; el.append(b);
  }
  let ult = null;
  const nameUlt = (techs) => {
    if (ult === ultOf(techs)) return;
    ult = ultOf(techs);
    buttons.ult.querySelector('b').textContent = TECHS[ult].name;
  };
  buttons.ult.hidden = !ultOf(state.techs);
  nameUlt(state.techs);
  buttons.ult.disabled = true;
  let filled = -1;
  buttons.ally.hidden = !state.ally;
  if (state.ally) buttons.ally.querySelector('b').textContent = `${ALLIES[state.ally.id].name} · ${ALLIES[state.ally.id].act}`;

  const nameAt = (x, y) => Object.keys(buttons).find((n) => {
    if (buttons[n].hidden) return false;
    const r = buttons[n].getBoundingClientRect();
    return x >= r.left - 6 && x <= r.right + 6 && y >= r.top - 6 && y <= r.bottom + 6;
  });
  // 두 엄지: 손가락마다 제 단추를 따로 쥔다
  const heldByOther = (name, id) => [...pointers].some(([other, n]) => other !== id && n === name);
  function letGo(id) {
    const name = pointers.get(id);
    pointers.delete(id);
    if (name && !heldByOther(name, id)) lift(name);
  }
  function down(e) {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    const name = nameAt(e.clientX, e.clientY);
    if (!name) return;
    e.preventDefault();
    pointers.set(e.pointerId, name);
    try { el.setPointerCapture(e.pointerId); } catch { /* 합성 포인터는 잡히지 않는다 */ }
    press(name);
  }
  // 한 손가락으로 치기에서 비키기로 미끄러지면, 모으던 기를 거두고 비킨다
  function move(e) {
    const from = pointers.get(e.pointerId);
    if (!from) return;
    const name = nameAt(e.clientX, e.clientY);
    if (!name || name === from || ['ally', 'ult'].includes(name) || ['ally', 'ult'].includes(from)) return;
    letGo(e.pointerId);
    pointers.set(e.pointerId, name);
    press(name);
  }
  const up = (e) => letGo(e.pointerId);
  const block = (e) => e.preventDefault();
  function keydown(e) {
    const name = KEYS[e.code];
    if (!name || e.repeat || e.ctrlKey || e.metaKey || e.altKey) { if (name) e.preventDefault(); return; }
    e.preventDefault(); press(name);
  }
  function keyup(e) { const name = KEYS[e.code]; if (name) { e.preventDefault(); lift(name); } }

  el.addEventListener('pointerdown', down); el.addEventListener('pointermove', move);
  el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
  el.addEventListener('contextmenu', block);
  window.addEventListener('keydown', keydown); window.addEventListener('keyup', keyup); window.addEventListener('blur', releaseAll);

  return {
    el, releaseAll,
    // 한 프레임보다 짧은 탭도 놓치지 않는다
    poll() {
      const input = { strike: held.strike || fresh.strike, guard: held.guard || fresh.guard, dodge: fresh.dodge, ally: fresh.ally, ult: fresh.ult, tap: fresh.strike || fresh.guard || fresh.dodge, pressed: { ...fresh } };
      Object.keys(fresh).forEach((k) => { fresh[k] = false; });
      return input;
    },
    sync(s) {
      const art = guardArt(s);
      if (buttons.guard.hidden === Boolean(art)) buttons.guard.hidden = !art;
      const text = GUARD_NAMES[art] ?? '받기';
      const b = buttons.guard.firstChild;
      if (b.textContent !== text) b.textContent = text;
      nameUlt(s.techs);
      if (s.spirit !== filled) { filled = s.spirit; buttons.ult.style.setProperty('--fill', filled); }
      const locked = !canUlt(s);
      if (buttons.ult.disabled !== locked) buttons.ult.disabled = locked;
      const spent = Boolean(s.ally?.used);
      if (buttons.ally.disabled !== spent) buttons.ally.disabled = spent;
      const empty = s.me.state === 'regret';
      if (el.classList.contains('is-empty') !== empty) el.classList.toggle('is-empty', empty);
    },
    // 지금 누를 단추를 밝힌다. 떼야 할 때는 '떼기'
    cue(act, word = '지금') {
      const name = act?.replace('let:', '') ?? null;
      Object.entries(buttons).forEach(([n, b]) => {
        const text = n === name ? (act.startsWith('let:') ? '떼기' : word) : '';
        if ((b.dataset.cue ?? '') !== text) b.dataset.cue = text;
      });
    },
    spotlight(name) {
      el.classList.toggle('is-lesson', Boolean(name));
      Object.entries(buttons).forEach(([n, b]) => b.classList.toggle('is-lit', n === name));
    },
    destroy() {
      window.removeEventListener('keydown', keydown); window.removeEventListener('keyup', keyup); window.removeEventListener('blur', releaseAll);
      el.remove();
    },
  };
}
