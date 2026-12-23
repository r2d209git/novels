// 이름과 남은 힘, 한 줄 말
const make = (tag, cls, text) => { const e = document.createElement(tag); e.className = cls; if (text) e.textContent = text; return e; };

export function createHud(def, state) {
  const top = make('div', 'duel-foe');
  const name = make('p', 'duel-name', def.name);
  name.append(make('small', '', def.title));
  const gauge = make('div', `duel-gauge is-${def.goal}`);
  const fill = make('i', '');
  gauge.append(fill);
  const count = make('span', 'duel-count');
  top.append(name, gauge, count);
  const layers = def.layers ? Array.from({ length: def.layers }, () => make('i', 'duel-layer')) : [];
  if (layers.length) { gauge.replaceChildren(...layers); }

  const mine = make('div', 'duel-mine');
  const life = make('i', '');
  const lifeBar = make('div', 'duel-life'); lifeBar.append(life);
  mine.append(make('span', '', '소백'), lifeBar);

  const say = make('p', 'duel-say'); say.setAttribute('aria-live', 'polite');
  const lesson = make('p', 'duel-lesson'); lesson.setAttribute('role', 'status');
  let sayLeft = 0;
  let last = '';

  function speak(text, seconds = 2.6) {
    say.textContent = text; sayLeft = seconds;
    say.classList.toggle('is-on', Boolean(text));
  }
  function sync(s, dt) {
    if (sayLeft > 0) { sayLeft -= dt; if (sayLeft <= 0) say.classList.remove('is-on'); }
    const key = `${s.me.hp.toFixed(1)}|${s.foe.hp.toFixed(1)}|${Math.ceil(s.timeLeft)}|${s.layer}`;
    if (key === last) return;
    last = key;
    life.style.transform = `scaleX(${Math.max(0, s.me.hp / 100)})`;
    mine.classList.toggle('is-low', s.me.hp < 30);
    if (layers.length) return layers.forEach((e, i) => e.classList.toggle('is-done', i < s.layer));
    const left = def.goal === 'endure' ? s.timeLeft / def.time : s.foe.hp / s.foe.maxHp;
    fill.style.transform = `scaleX(${Math.max(0, left)})`;
    if (def.goal === 'endure') count.textContent = `버티기 ${Math.ceil(s.timeLeft)}`;
  }
  sync(state, 0);
  return { nodes: [top, mine, say, lesson], speak, sync, teach(text) { lesson.textContent = text ?? ''; lesson.classList.toggle('is-on', Boolean(text)); } };
}
