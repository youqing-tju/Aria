// Gesture and motion adapters for the values in domain.js. No DOM or painting.
(() => {
  "use strict";
  const { clamp, bank, tau } = AriaMotion;
  const { tasks, timeText, snapTime } = AriaMotion.domain;
  function model(id, settings) {
    if (AriaMotion.studio?.has(id)) return AriaMotion.studio.create(id, settings);
    const motion = bank();
    const data = AriaMotion.domain.create(id, settings);
    const control = factories[id](motion.spring, settings, data);
    return {
      ...control, advance: motion.advance,
      value: () => data.value, normalize: data.normalize
    };
  }

  const horizontal = key => ({
    ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1
  })[key] || 0;

  // The switch commits only on release. Dragging can reverse a flight in progress.
  function eclipse(spring, settings, data) {
    const phase = spring(0, 1.8, 0.92, 0.002);
    let origin;
    function commit(next) {
      phase.aim(+data.set(next));
    }
    return {
      apply: commit, activate: () => commit(!data.value),
      down: () => { origin = phase.x; phase.set(origin); },
      move: p => phase.set(clamp(origin + p.dx / 132)),
      up(p) { commit(p.moved ? phase.x + clamp(p.vx / 1400, -0.2, 0.2) > 0.5 : !data.value); },
      cancel: () => commit(data.value),
      key(key) {
        if (!horizontal(key)) return false;
        commit(horizontal(key) > 0);
        return true;
      },
      tune() { phase.hz = 1000 / settings.period; },
      state: () => ({ night: data.value, phase: clamp(phase.x) })
    };
  }

  function keycap(spring, settings, data) {
    const press = spring(0, 6.5, 0.74);
    const mode = spring(0, 3.1, 0.72);
    const x = spring(0, 3, 0.62), y = spring(0, 3, 0.62);
    function away() { x.aim(0); y.aim(0); }
    function hover(p) {
      const dx = p.x - 240, dy = p.y - 150;
      const falloff = Math.exp(-(dx * dx + dy * dy) / 16000);
      x.aim(dx * falloff / 55);
      y.aim(dy * falloff / 55);
    }
    function toggle() {
      mode.aim(+data.set(!data.value));
      // A quick tap still has travel, even if no frame fell between down and up.
      if (press.x < 0.38) press.v = 40;
      press.aim(0);
    }
    return {
      apply: next => mode.aim(+data.set(next)), activate: toggle, hover, leave: away,
      down() { press.aim(1); },
      move(p) { press.aim(p.inside ? 1 : 0); },
      up(p) { if (p.inside) toggle(); else press.aim(0); },
      cancel() { press.aim(0); away(); },
      tune() { press.zeta = settings.damping / 100; },
      state: () => ({
        running: data.value, mode: mode.x, press: press.x,
        x: x.x * settings.pull, y: y.x * settings.pull
      })
    };
  }

  // A slot carousel. The front position always means "selected".
  function orbitLayout(index, spread, stretch = 0) {
    return tasks.map((label, i) => {
      const a = (i - index) * tau / tasks.length;
      const z = (1 + Math.cos(a)) / 2;
      const lateral = Math.sin(a);
      return {
        i, label, z, x: 240 + lateral * (spread + stretch),
        y: 139 + 61 * Math.cos(a) + 13 * lateral,
        r: 28 + 40 * z ** 2.5
      };
    });
  }
  function orbit(spring, settings, data) {
    const turn = spring(0, 2.5, 0.75);
    const lift = spring(0, 3.6, 0.66);
    let selected = 0, start = 0, pressed;
    const layout = () => orbitLayout(turn.x, settings.spread, lift.x * 11);
    function select(index) {
      data.set(index);
      selected = index;
      turn.aim(selected);
      lift.aim(0);
    }
    return {
      apply: index => select(index + Math.round((turn.x - index) / tasks.length) * tasks.length),
      activate: () => select(selected + 1),
      down(p) {
        start = turn.x;
        turn.set(start);
        lift.aim(1);
        pressed = layout().sort((a, b) => b.z - a.z)
          .find(item => Math.hypot(item.x - p.x, item.y - p.y) <= item.r + 12);
      },
      move: p => turn.set(start - p.dx / 135),
      up(p) {
        if (p.moved) {
          select(Math.round(turn.x - clamp(p.vx / 1600, -0.45, 0.45)));
        } else if (pressed && pressed.i !== data.value) {
          const nearest = pressed.i + Math.round((start - pressed.i) / tasks.length) * tasks.length;
          select(nearest);
        } else select(selected + 1);
      },
      cancel: () => select(selected),
      key(key) {
        if (!horizontal(key)) return false;
        select(selected + horizontal(key));
        return true;
      },
      tune() { turn.zeta = settings.damping / 100; },
      state: () => ({
        selected: tasks[data.value],
        turn: turn.x, items: layout(), lift: lift.x
      })
    };
  }

  const timeAt = x => 480 + clamp((x - 42) / 396) * 240;

  function timeline(spring, settings, data) {
    let raw = data.value, lastX;
    const cursor = spring((raw - 480) / 240, 4.8, 0.85);
    const lift = spring(0, 3.5, 0.78);
    function commit(value) {
      raw = data.set(value);
      cursor.aim((raw - 480) / 240);
      lift.aim(0);
    }
    return {
      apply: commit, activate: () => commit(data.value >= 660 ? 540 : data.value + 60),
      down(p) {
        lastX = p.x;
        const from = clamp(cursor.x);
        const hit = (timeAt(p.x) - 480) / 240;
        const magnification = settings.zoom * (0.44 + 0.56 * lift.x);
        const onThumb = p.y < 100 && Math.abs(p.x - clamp(42 + 396 * from, 64, 416)) <= 56;
        raw = 480 + 240 * (onThumb ? from : AriaMotion.inverseLens(hit, from, magnification));
        cursor.set((raw - 480) / 240);
        lift.aim(1);
      },
      move(p) {
        // Lifting away from the ruler reduces the gain, without a position jump.
        const precision = 1 + clamp(-p.dy / 100) * settings.zoom;
        raw = clamp(raw + (p.x - lastX) * 240 / (396 * precision), 480, 720);
        lastX = p.x;
        cursor.set((raw - 480) / 240);
      },
      up: () => commit(raw),
      cancel: () => commit(data.value),
      key(key) {
        const direction = horizontal(key);
        if (direction) commit(data.value + direction * settings.step);
        else if (key === "Home" || key === "End") commit(key === "Home" ? 480 : 720);
        else if (key === "PageUp" || key === "PageDown") commit(data.value + (key === "PageUp" ? 60 : -60));
        else return false;
        return true;
      },
      tune: () => commit(data.value),
      state: () => ({
        minutes: data.value, text: timeText(snapTime(raw, settings.step)), cursor: clamp(cursor.x),
        lift: lift.x, zoom: settings.zoom
      })
    };
  }

  function bloom(spring, settings, data) {
    const growth = spring(1, 1.45, 1, 0.004);
    function toggle() {
      growth.aim(+data.set(!data.value));
    }
    return {
      apply: value => growth.aim(+data.set(value)), activate: toggle,
      up(p) { if (p.inside) toggle(); },
      tune: () => { growth.hz = 1000 / settings.period; },
      state: () => ({ done: data.value, growth: clamp(growth.x) })
    };
  }

  function pocket(spring, settings, data) {
    const slide = spring(0, 2.8, 0.78);
    const bend = spring(0, 3.7, 0.64);
    const grip = spring(0.5, 5, 1);
    let origin;
    function settle(next) {
      slide.aim(+data.set(next));
      bend.aim(0);
    }
    return {
      apply: settle, activate: () => settle(!data.value),
      down(p) {
        origin = slide.x;
        slide.set(origin);
        grip.set(clamp(p.y / 300, 0.2, 0.8));
        bend.aim(0.28);
      },
      move(p) {
        const amount = origin - p.dx / 192;
        const over = amount - clamp(amount);
        slide.set(clamp(amount) + 0.11 * Math.tanh(over * 4));
        grip.aim(clamp(p.y / 300, 0.2, 0.8));
        bend.aim(clamp(-p.vx / 700, -1, 1));
      },
      up(p) {
        if (p.moved) slide.v = clamp(-p.vx / 192, -4, 4);
        settle(p.moved ? slide.x + slide.v * 0.09 > 0.5 : !data.value);
      },
      cancel: () => settle(data.value),
      key(key) {
        if (!horizontal(key)) return false;
        settle(horizontal(key) < 0);
        return true;
      },
      tune() { slide.zeta = settings.damping / 100; },
      state: () => ({ open: data.value, slide: slide.x, bend: bend.x, grip: grip.x })
    };
  }

  const factories = { eclipse, keycap, orbit, timeline, bloom, pocket };
  AriaMotion.models = { tasks, orbitLayout, timeText, snapTime, timeAt,
    create: model };
})();
