// 결투 화면. 엔진·무대·조작·가르침을 한 고리로 돌린다.
import { FOES } from './foes.js';
import { ALLIES } from './rules.js';
import { createDuel, cueOf, step } from './engine.js';
import { createStage } from './stage.js';
import { createHud } from './hud.js';
import { createPad } from './pad.js';
import { createTeacher, buttonOf, lessonsFor } from './teach.js';
import { createBot } from './bot.js';

export { FOES };

const MAX_DT = 0.05;
const NO_INPUT = { strike: false, guard: false, dodge: false, ally: false, ult: false, tap: false, pressed: {} };
const FALL = ['주는 힘이 아니었다. 빼앗는 힘이었다.'];

/** 결투 한 판. → {result:'win'|'lose'|'quit', stats}. demo:true 는 봇이 대신 싸운다(preview용). */
export function startDuel(host, opts) {
  const { foe, arts, ally = null, difficulty = 'normal', bond = 0, chapter, audio, reducedMotion = false, signal, lessons = true, demo = null, seed } = opts;
  const def = FOES[foe];
  let state = createDuel({ foe, arts, ally, difficulty, bond, chapter, seed: seed ?? Math.floor(Math.random() * 2 ** 32) });
  if (signal?.aborted) return Promise.resolve(outcome(state, 'quit'));

  const root = document.createElement('div');
  root.className = 'duel';
  const canvas = document.createElement('canvas');
  canvas.className = 'duel-stage'; canvas.setAttribute('aria-hidden', 'true');
  const hud = createHud(def, state);
  const pad = createPad(state);
  root.append(canvas, ...hud.nodes, pad.el);
  host.append(root);
  const stage = createStage(canvas, def, { reducedMotion, difficulty });
  const teacher = createTeacher(lessonsFor(def, state), lessons && !demo);
  const bot = demo ? createBot(demo) : null;
  const sound = createSounds(audio, def);

  return new Promise((resolve) => {
    let raf = 0, last = 0, paused = false, tapped = false, events = [], warm = 0, closing = null;

    function resize() {
      stage.resize(pad.el.offsetTop);
      if (paused) stage.draw(state, 0, true); // 크기가 바뀌면 캔버스가 비므로 멈춘 그림을 다시 그린다
    }
    function frame(now) {
      raf = 0;
      if (paused) return;
      const dt = Math.min(MAX_DT, Math.max(0, (now - last) / 1000));
      last = now;
      if (!document.hidden) advance(dt);
      if (root.isConnected) raf = requestAnimationFrame(frame);
    }
    function advance(dt) {
      warm = Math.min(1, warm + dt / 0.5); // 멈췄다 돌아오면 숨 한 번 고르고 흐른다
      if (closing) return close(dt);
      const input = pad.poll();
      if (teacher.active && !teacher.answer(dt, input, tapped)) { tapped = false; stage.draw(state, dt, true); return; }
      if (root.classList.contains('is-teaching')) endLesson();
      tapped = false;
      play(dt, bot ? bot(state, events) : input);
    }
    function play(dt, input) {
      const pace = stage.pace(dt) * warm;
      // 멎은 틈에 누른 탭은 다음 흐르는 프레임으로 넘긴다
      if (pace === 0) { carry = merge(carry, input); events = []; return stage.draw(state, dt, false); }
      const r = step(state, dt * pace * 1000, merge(carry, input));
      carry = NO_INPUT;
      state = r.state; events = r.events;
      for (const e of events) { stage.react(e, state); sound(e); narrate(e); }
      hud.sync(state, dt); pad.sync(state);
      if (difficulty !== 'hard') pad.cue(state.over ? null : cueOf(state).act, state.clash ? '두드려!' : '지금');
      stage.draw(state, dt, false);
      const lesson = teacher.look(state, events);
      if (lesson) beginLesson(lesson);
      if (state.over) beginClose();
    }
    let carry = NO_INPUT;
    const merge = (a, b) => ({ ...b, dodge: a.dodge || b.dodge, ally: a.ally || b.ally, ult: a.ult || b.ult, tap: a.tap || b.tap });

    function beginLesson(lesson) {
      root.classList.add('is-teaching');
      hud.teach(lesson.text); pad.spotlight(buttonOf(lesson));
      audio?.sfx?.('seal');
    }
    function endLesson() { root.classList.remove('is-teaching'); hud.teach(null); pad.spotlight(null); }

    function narrate(e) {
      if (e.type === 'phase' && e.line) hud.speak(e.line);
      if (e.type === 'clash') hud.speak('맞붙었다! 두드려 밀어내라!', 2);
      if (e.type === 'ally') hud.speak(ALLIES[e.id].line, 1.8);
      if (e.type === 'empty') hud.speak('텅 비어 있었다.', 2.4);
    }
    function beginClose() {
      const { result, scripted } = state.over;
      const lines = scripted ? [...FALL, def.lose] : [def[result]];
      closing = { lines, next: 0, wait: 0.35, age: 0, each: scripted ? 1.9 : 2.3 };
      root.classList.add('is-over'); pad.releaseAll(); tapped = false;
    }
    function close(dt) {
      stage.draw(state, dt * (stage.pace(dt) || 0.2), false);
      hud.sync(state, dt);
      closing.age += dt; closing.wait -= dt;
      if (closing.wait > 0 && !(tapped && closing.age > 0.8)) { tapped = false; return; }
      tapped = false;
      if (closing.next >= closing.lines.length) return done(state.over.result);
      hud.speak(closing.lines[closing.next], closing.each + 1);
      closing.next += 1; closing.wait = closing.each; closing.age = 0;
    }

    const onTap = () => { if (!paused) tapped = true; }; // 멈추려고 누른 Esc는 넘기기가 아니다
    const onPause = () => { paused = true; cancelAnimationFrame(raf); raf = 0; pad.releaseAll(); };
    const onResume = () => { if (!paused) return; paused = false; warm = 0; pad.releaseAll(); last = performance.now(); raf = requestAnimationFrame(frame); };
    const onAbort = () => done('quit');
    const watcher = new ResizeObserver(resize);
    function done(result) {
      cancelAnimationFrame(raf);
      watcher.disconnect(); pad.destroy(); root.remove();
      root.removeEventListener('pointerdown', onTap); window.removeEventListener('keydown', onTap);
      host.removeEventListener('pause', onPause); host.removeEventListener('resume', onResume);
      signal?.removeEventListener('abort', onAbort);
      resolve(outcome(state, result));
    }
    root.addEventListener('pointerdown', onTap); window.addEventListener('keydown', onTap);
    host.addEventListener('pause', onPause); host.addEventListener('resume', onResume);
    signal?.addEventListener('abort', onAbort, { once: true });
    watcher.observe(root);
    pad.sync(state); resize();
    hud.speak(def.phases[0].line ?? def.intro, 2.4);
    last = performance.now(); raf = requestAnimationFrame(frame);
  });
}

const outcome = (s, result) => ({ result, stats: { perfect: s.stats.perfect, reserve: s.stats.reserve, hitsTaken: s.stats.hitsTaken, techs: s.stats.techs + s.stats.ults, time: Math.round(s.stats.time * 10) / 10 } });

function createSounds(audio, def) {
  const play = (id) => audio?.sfx?.(id);
  const table = {
    windup: (e) => { if (e.move === 'palm') play('qi'); },
    glint: () => play(def.beat ? 'bell' : 'tap'),
    hollow: () => play('bell'),
    swing: () => play('whoosh'),
    dodge: () => play('wind'),
    evade: (e) => { if (e.perfect) play('perfect'); },
    tech: () => play('perfect'), ult: () => play('gong'), ultHit: (e) => play(e.id === 'arrows' ? 'arrowhit' : 'heavy'), spirit: () => play('lamp'), clash: () => play('drum'), push: () => play('block'), clashEnd: (e) => play(e.won ? 'heavy' : 'hurt'),
    grip: () => play('heartbeat'),
    strike: (e) => play(e.blocked ? 'block' : e.spent >= 5 ? 'heavy' : 'hit'),
    receive: (e) => play(e.fresh ? 'block' : 'hurt'),
    return: () => play('heavy'), ward: () => play('block'), regret: () => play('drum'),
    hurt: () => play('hurt'), tangle: () => play('drum'), awaken: () => play('gong'), empty: () => play('gong'), shatter: () => play('gong'), ally: () => play('lamp'),
  };
  return (e) => table[e.type]?.(e);
}
