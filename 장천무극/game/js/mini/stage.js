// 놀이 무대: 캔버스·시간·입력·글줄을 맡고, 끝나면 남김없이 치운다.
import { clamp } from './common.js';

const MAX_DT = 50;
const MAX_DPR = 2;
const READY_MS = 1300;
const OUTRO_MS = 1900;
const GAME_KEYS = new Set(['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space', 'Enter',
  'KeyW', 'KeyA', 'KeyS', 'KeyD', 'KeyJ', 'KeyK', 'KeyL']);

function el(tag, className, parent, text = '') {
  const node = document.createElement(tag);
  node.className = className;
  if (text) node.textContent = text;
  parent.append(node);
  return node;
}

function buildDom(host, { name, isLineLow }) {
  const root = el('section', isLineLow ? 'mini-root is-low' : 'mini-root', host);
  root.setAttribute('aria-label', name);
  const canvas = el('canvas', 'mini-canvas', root);
  const hud = el('div', 'mini-hud', root);
  const goal = el('p', 'mini-goal', hud);
  const line = el('p', 'mini-line', root);
  line.setAttribute('aria-live', 'polite');
  const hint = el('p', 'mini-hint', root);
  const intro = el('div', 'mini-intro', root);
  el('h2', 'mini-intro-name', intro, name);
  return { root, canvas, goal, line, hint, intro };
}

const safely = (fn) => { try { return fn(); } catch { return undefined; } };
const prefersReduced = () => safely(() => matchMedia('(prefers-reduced-motion: reduce)').matches) ?? false;

/**
 * @param {HTMLElement} host
 * @param {{name:string, isLineLow?:boolean, create:(stage)=>object}} def
 *   create가 돌려주는 것: {update(dtMs), draw(ctx,w,h,timeSec), down(p), move(p), up(p), key(code,isDown,{cancelled}?)}
 * @returns {Promise<{result:'win'|'lose'|'quit', score:number}>}
 */
export function runStage(host, def, opts = {}) {
  if (opts.signal?.aborted) return Promise.resolve({ result: 'quit', score: 0 });
  return new Promise((resolve) => {
    const dom = buildDom(host, def);
    const ctx = dom.canvas.getContext('2d');
    const off = new AbortController();
    const pressed = new Set(); // 놀이에 '눌림'으로 전한 글쇠
    const live = { w: 1, h: 1, raf: 0, last: 0, time: 0, phase: 'intro', phaseMs: 0,
      paused: false, pointer: null, ending: null, lineMs: 0, game: null };

    const stage = {
      reducedMotion: Boolean(opts.reducedMotion) || prefersReduced(),
      size: () => ({ w: live.w, h: live.h }),
      sfx: (id) => safely(() => opts.audio?.sfx?.(id)),
      buzz: (ms) => { if (!stage.reducedMotion) safely(() => navigator.vibrate?.(ms)); },
      goal: (text) => setText(dom.goal, text),
      hint: (text) => setText(dom.hint, text),
      say: (text, ms = 2200) => {
        setText(dom.line, text);
        dom.line.classList.toggle('is-on', Boolean(text));
        live.lineMs = ms;
      },
      finish: (result, score, text = '') => {
        if (live.phase === 'outro') return;
        live.phase = 'outro';
        live.phaseMs = 0;
        live.ending = { result, score };
        stage.hint('');
        if (text) stage.say(text, OUTRO_MS + 500);
        if (result === 'win') stage.sfx('win'); // 진 소리는 코어가 낸다
      },
    };

    function close(outcome) {
      cancelAnimationFrame(live.raf);
      off.abort();
      observer?.disconnect();
      safely(() => navigator.vibrate?.(0));
      dom.root.remove();
      resolve(outcome);
    }

    function resize() {
      const box = dom.root.getBoundingClientRect();
      const dpr = Math.min(MAX_DPR, globalThis.devicePixelRatio || 1);
      live.w = Math.max(1, box.width);
      live.h = Math.max(1, box.height);
      dom.canvas.width = Math.round(live.w * dpr);
      dom.canvas.height = Math.round(live.h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      live.game?.resize?.(live.w, live.h);
      if (live.game) draw();
    }

    function draw() {
      ctx.save();
      live.game.draw(ctx, live.w, live.h, live.time / 1000);
      ctx.restore();
    }

    function startPlay() {
      if (live.phase !== 'intro') return;
      live.phase = 'play';
      dom.intro.classList.add('is-off');
      stage.sfx('page');
      live.game.begin?.();
    }

    function advance(dt) {
      live.time += dt;
      live.phaseMs += dt;
      if (live.lineMs > 0) {
        live.lineMs -= dt;
        if (live.lineMs <= 0) dom.line.classList.remove('is-on');
      }
      if (live.phase === 'intro' && live.phaseMs > READY_MS) startPlay();
      else if (live.phase === 'play') live.game.update(dt);
      else if (live.phase === 'outro') {
        live.game.outro?.(dt, live.phaseMs / OUTRO_MS);
        dom.root.style.opacity = String(clamp((OUTRO_MS - live.phaseMs) / 350));
        if (live.phaseMs >= OUTRO_MS) return true;
      }
      return false;
    }

    function frame(now) {
      const dt = clamp(now - live.last, 0, MAX_DT);
      live.last = now;
      if (advance(dt)) { close(live.ending); return; }
      draw();
      live.raf = requestAnimationFrame(frame);
    }

    const isStopped = () => live.paused || document.hidden;
    function syncClock() {
      cancelAnimationFrame(live.raf);
      if (isStopped()) { dropPointer(); dropKeys(); return; }
      live.last = performance.now();
      live.raf = requestAnimationFrame(frame);
    }

    const toPoint = (e) => {
      const box = dom.canvas.getBoundingClientRect();
      return { x: e.clientX - box.left, y: e.clientY - box.top, time: live.time };
    };
    function dropPointer() {
      if (!live.pointer) return;
      const last = live.pointer.point;
      live.pointer = null;
      live.game?.up?.({ ...last, cancelled: true });
    }
    /** 멈춘 사이에 뗀 글쇠는 알 길이 없으니, 멈출 때 모두 놓은 것으로 친다. */
    function dropKeys() {
      const codes = [...pressed];
      pressed.clear();
      codes.forEach((code) => live.game?.key?.(code, false, { cancelled: true }));
    }
    function onKeyUp(e) {
      if (!pressed.delete(e.code)) return;
      e.preventDefault();
      if (live.phase === 'play') live.game.key?.(e.code, false);
    }
    /** 멈춤 단추에 남은 초점이 글쇠를 가로채지 않게 한다. */
    function resume() {
      live.paused = false;
      const focused = document.activeElement;
      if (focused instanceof HTMLElement && focused.closest('button')) focused.blur();
      syncClock();
    }
    function onDown(e) {
      if (!e.isPrimary || (e.pointerType === 'mouse' && e.button !== 0) || isStopped()) return;
      e.preventDefault();
      if (live.phase === 'intro') { startPlay(); return; }
      if (live.phase !== 'play') return;
      live.pointer = { id: e.pointerId, point: toPoint(e) };
      safely(() => dom.canvas.setPointerCapture(e.pointerId));
      live.game.down?.(live.pointer.point);
    }
    function onMove(e) {
      if (live.pointer?.id !== e.pointerId) return;
      live.pointer.point = toPoint(e);
      if (live.phase === 'play') live.game.move?.(live.pointer.point);
    }
    function onUp(e) {
      if (live.pointer?.id !== e.pointerId) return;
      const point = toPoint(e);
      live.pointer = null;
      if (live.phase === 'play') live.game.up?.({ ...point, cancelled: e.type === 'pointercancel' });
    }
    function onKeyDown(e) {
      if (!GAME_KEYS.has(e.code) || isStopped() || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.target instanceof Element && e.target.closest('button, a, input, select, textarea')) return;
      e.preventDefault();
      if (e.repeat) return;
      if (live.phase === 'intro') { startPlay(); return; }
      if (live.phase !== 'play') return;
      pressed.add(e.code);
      live.game.key?.(e.code, true);
    }

    const on = (target, type, fn) => target.addEventListener(type, fn, { signal: off.signal });
    on(dom.root, 'pointerdown', onDown);
    on(dom.canvas, 'pointermove', onMove);
    on(dom.canvas, 'pointerup', onUp);
    on(dom.canvas, 'pointercancel', onUp);
    on(dom.root, 'contextmenu', (e) => e.preventDefault());
    on(window, 'keydown', onKeyDown);
    on(window, 'keyup', onKeyUp);
    on(window, 'blur', dropKeys);
    on(host, 'pause', () => { live.paused = true; syncClock(); });
    on(host, 'resume', resume);
    on(document, 'visibilitychange', syncClock);
    if (opts.signal) on(opts.signal, 'abort', () => close({ result: 'quit', score: 0 }));

    const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(resize) : null;
    resize();
    live.game = def.create(stage);
    live.game.resize?.(live.w, live.h);
    observer?.observe(dom.root);
    if (!observer) on(window, 'resize', resize);
    opts.probe?.(() => live.game.peek?.()); // 시험용 엿보기. 놀이 진행에는 쓰지 않는다.
    syncClock();
  });
}

function setText(node, text) {
  if (node.textContent !== text) node.textContent = text;
}
