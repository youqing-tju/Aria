// One demand-driven clock for every mounted study. No offscreen catch-up.
(() => {
  "use strict";
  const A = AriaMotion;
  const instances = new Set(), pending = new Set(), attached = new WeakSet();
  const media = matchMedia("(prefers-reduced-motion: reduce)");
  let override = false, rate = 1, frame = null, away = false;
  let systemReduced = media.matches;
  const reduced = () => override || systemReduced;
  const visible = () => !document.hidden && !away;
  const notify = () => window.dispatchEvent(new Event("aria-motion-policy"));
  function start() {
    if (pending.size && frame === null && visible()) frame = requestAnimationFrame(tick);
  }
  function tick(now) {
    frame = null;
    syncMedia();
    for (const instance of [...pending]) {
      pending.delete(instance);
      if (instance.present()) instance.draw(now);
    }
    start();
  }
  function enqueue(instance) {
    if (instance.present()) pending.add(instance);
    start();
  }
  function suspend(instance) {
    pending.delete(instance);
    if (frame !== null && !pending.size) {
      cancelAnimationFrame(frame);
      frame = null;
    }
    instance.suspend();
  }
  function refresh() {
    for (const item of instances) {
      if (!item.present()) suspend(item);
      else enqueue(item);
    }
  }
  function policyChanged() {
    for (const item of instances) item.endHover();
    refresh();
    notify();
  }
  // A preference can change between the media event and a queued frame.
  // Use one sampled value for both the clock and the controls, never an idle poll.
  function syncMedia() {
    const value = media.matches;
    if (value === systemReduced) return;
    systemReduced = value;
    policyChanged();
  }
  media.addEventListener("change", syncMedia);
  document.addEventListener("visibilitychange", refresh);
  window.addEventListener("pagehide", () => { away = true; refresh(); });
  window.addEventListener("pageshow", () => { away = false; refresh(); });
  window.addEventListener("blur", () => {
    for (const item of instances) item.cancel();
  });
  window.addEventListener("resize", refresh);

  A.policy = {
    get systemReduced() { return systemReduced; },
    get reduced() { return reduced(); },
    get rate() { return rate; },
    setReduced(value) { override = Boolean(value); policyChanged(); },
    setRate(value) {
      if (!Number.isFinite(value)) throw new TypeError("Invalid rate");
      rate = A.clamp(value, 0.1, 2);
      notify();
    }
  };

  function values(spec, parameters) {
    const result = {};
    for (const [key, { initial, min, max, step }] of Object.entries(spec.parameters)) {
      const value = parameters[key] ?? initial;
      if (!Number.isFinite(value)) throw new TypeError("Invalid parameter: " + key);
      result[key] = min + Math.round((A.clamp(value, min, max) - min) / step) * step;
    }
    return result;
  }

  // The host owns the button's CSS size. The model owns the committed value.
  A.mount = function mount(button, { id, skin, parameters = {}, value }) {
    if (attached.has(button)) throw new Error("Destroy the existing control before mounting again");
    const spec = A.catalog.find(item => item.id === id);
    if (!spec || !A.views[id]) throw new RangeError("Unknown study: " + id);
    const palette = A.skins[id];
    const defaultSkin = Object.keys(palette)[0];
    let color = skin ?? defaultSkin;
    if (!Object.hasOwn(palette, color)) throw new RangeError("Unknown skin: " + color);
    const settings = values(spec, parameters);
    let model = A.models.create(id, settings);
    model.tune();
    if (value !== undefined) {
      model.apply(model.normalize(value));
      model.advance(0, true);
    }
    const children = [...button.childNodes];
    const owned = ["type", "role", "aria-label", "aria-pressed", "aria-checked", "aria-expanded",
      "aria-valuemin", "aria-valuemax", "aria-valuenow", "aria-valuetext",
      "data-value", "data-dragging", "data-study", "data-touch"];
    const before = owned.map(name => [name, button.getAttribute(name)]);
    attached.add(button);
    const canvas = document.createElement("canvas");
    canvas.setAttribute("aria-hidden", "true");
    canvas.style.cssText = "display:block;width:100%;height:100%;pointer-events:none";
    const c = canvas.getContext("2d", { alpha: false });
    button.replaceChildren(canvas);
    if (button instanceof HTMLButtonElement) button.type = "button";
    button.setAttribute("aria-label", spec.label);
    button.setAttribute("role", spec.role);
    button.dataset.study = id;
    if (spec.touch) button.dataset.touch = spec.touch;
    if (spec.role === "slider") {
      button.setAttribute("aria-valuemin", spec.max === undefined ? "480" : "0");
      button.setAttribute("aria-valuemax", spec.max ?? "720");
    }
    const controller = new AbortController();
    const listen = (event, handler) => button.addEventListener(event, handler, { signal: controller.signal });
    const timings = [], intervals = [];
    let paused = false, onscreen = false, destroyed = false, previous = null;
    let gesture = null, rendered = 0, cache = {}, lastValue, recorder = null;
    const repaint = () => enqueue(item);
    const snapshot = () => spec.status(model.state());
    const config = () => ({ id, skin: color, parameters: { ...settings } });
    function sync(emit = false) {
      const state = model.state();
      const status = spec.status(state);
      const changed = model.value() !== lastValue;
      lastValue = model.value();
      button.dataset.value = status;
      if (spec.role === "slider") {
        button.setAttribute("aria-valuenow", state.minutes ?? state.value);
        button.setAttribute("aria-valuetext", status);
      } else if (spec.checked) {
        const attribute = spec.role === "switch" ? "aria-checked" : "aria-pressed";
        button.setAttribute(spec.attribute ?? attribute, spec.checked(state));
      } else button.setAttribute("aria-label", spec.label + ". Selected: " + status);
      if (emit && changed) {
        button.dispatchEvent(new CustomEvent("aria-motion-change", {
          bubbles: true, detail: { id, value: lastValue, label: status }
        }));
      }
      repaint();
    }

    function record(list, n) {
      list.push(n);
      if (list.length > 240) list.shift();
    }
    function draw(now) {
      const start = performance.now();
      const dt = A.elapsed(previous, now, rate);
      const moving = model.advance(dt, reduced());
      const width = Math.max(1, Math.min(1440,
        Math.round(button.clientWidth * Math.min(2, devicePixelRatio || 1))));
      const height = Math.round(width * 300 / 480);
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
        cache = {};
      }
      c.save();
      c.setTransform(width / 480, 0, 0, height / 300, 0, 0);
      const state = model.state();
      A.views[id](c, state, settings, palette[color], cache);
      c.restore();
      rendered++;
      record(timings, performance.now() - start);
      if (previous !== null) record(intervals, now - previous);
      recorder?.(now, state, moving || Boolean(gesture));
      previous = moving ? now : null;
      if (moving) repaint();
      else if (!gesture) button.dispatchEvent(new Event("aria-motion-rest"));
    }
    function cancel() {
      if (gesture) {
        const pointer = gesture.id;
        gesture = null;
        if (button.hasPointerCapture(pointer)) button.releasePointerCapture(pointer);
        delete button.dataset.dragging;
        model.cancel?.();
      }
      model.leave?.();
      repaint();
    }
    const item = {
      draw, cancel, endHover: () => model.leave?.(),
      present: () => visible() && !destroyed && !paused && onscreen,
      suspend() { previous = null; cancel(); }
    };

    const resize = new ResizeObserver(repaint);
    const observer = new IntersectionObserver(entries => {
      onscreen = entries.at(-1).isIntersecting;
      if (item.present()) repaint();
      else suspend(item);
    });
    resize.observe(button);
    observer.observe(button);
    instances.add(item);

    function point(e) {
      const rect = button.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width * 480;
      const y = (e.clientY - rect.top) / rect.height * 300;
      const inside = x >= 0 && x <= 480 && y >= 0 && y <= 300;
      if (!gesture) return { x, y, inside };
      const dx = x - gesture.x, dy = y - gesture.y;
      const dt = e.timeStamp - gesture.time;
      if (dt > 95) gesture.vx = 0;
      if (dt > 0 && x !== gesture.lastX) {
        const speed = 1000 * (x - gesture.lastX) / Math.max(dt, 8);
        gesture.vx = A.mix(gesture.vx, A.clamp(speed, -2400, 2400), 0.62);
      }
      gesture.time = e.timeStamp;
      gesture.lastX = x;
      gesture.moved ||= Math.hypot(dx, dy) > 5;
      return { x, y, inside, dx, dy, vx: gesture.vx, moved: gesture.moved };
    }

    function activate() {
      if (destroyed) return;
      if (gesture) cancel();
      model.activate();
      sync(true);
    }

    listen("pointerdown", e => {
      if (e.button !== 0 || !e.isPrimary || gesture || paused) return;
      const p = point(e);
      gesture = { ...p, id: e.pointerId, lastX: p.x, time: e.timeStamp, vx: 0, moved: false };
      button.setPointerCapture(e.pointerId);
      button.dataset.dragging = "true";
      model.down?.(p);
      repaint();
    });
    listen("pointermove", e => {
      if (gesture) {
        if (gesture.id !== e.pointerId || !model.move) return;
        const p = point(e);
        if (p.moved) model.move(p);
      } else if (model.hover && !reduced() && e.pointerType !== "touch") {
        model.hover(point(e));
      } else return;
      repaint();
    });
    listen("pointerup", e => {
      if (gesture?.id !== e.pointerId) return;
      const p = point(e);
      gesture = null;
      delete button.dataset.dragging;
      if (p.moved) model.move?.(p);
      if (!p.inside && !p.moved) model.cancel?.();
      else model.up(p);
      sync(true);
    });
    for (const event of ["pointercancel", "lostpointercapture"]) {
      listen(event, e => { if (gesture?.id === e.pointerId) cancel(); });
    }
    listen("pointerleave", () => {
      if (!gesture && model.leave && !reduced()) { model.leave(); repaint(); }
    });
    // A physical click was already handled on pointerup. Keyboard and AT clicks
    // have no click count and must work without any pointer events.
    listen("click", e => { if (!e.detail) activate(); });
    listen("keydown", e => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === " " && id === "keycap" && !e.repeat) {
        model.down();
        repaint();
      } else if (e.key === "Escape" && gesture) {
        e.preventDefault();
        e.stopPropagation();
        cancel();
      } else if (!gesture && model.key?.(e.key)) {
        e.preventDefault();
        sync(true);
      }
    });

    listen("blur", () => { if (id === "keycap") cancel(); });
    sync();
    return {
      activate, snapshot, config,
      getValue: () => model.value(),
      // Host writes are silent. They can reject or replace an optimistic UI change
      // without creating an event loop or restarting a physical press.
      setValue(next, { instant = false } = {}) {
        if (destroyed) return;
        const value = model.normalize(next);
        if (gesture) cancel();
        model.apply(value);
        if (instant) model.advance(0, true);
        sync();
      },
      record(callback) { recorder = callback; },
      configure(options) {
        if (destroyed) return;
        const next = values(spec, { ...settings, ...options.parameters });
        const choice = options.skin ?? color;
        if (!Object.hasOwn(palette, choice)) throw new RangeError("Unknown skin: " + choice);
        if (choice !== color) { color = choice; cache = {}; }
        Object.assign(settings, next);
        model.tune();
        sync(true);
      },
      reset() {
        if (destroyed) return;
        cancel();
        color = defaultSkin;
        cache = {};
        Object.assign(settings, values(spec, {}));
        model = A.models.create(id, settings);
        model.tune();
        previous = null;
        sync(true);
      },
      pause(value) {
        if (destroyed) return;
        paused = Boolean(value);
        if (!item.present()) suspend(item);
        else repaint();
      },
      sample() {
        return {
          rendered, pending: pending.has(item), present: item.present(),
          draws: timings.length, intervals: intervals.length,
          drawP95: A.percentile(timings, 0.95), intervalP95: A.percentile(intervals, 0.95)
        };
      },
      clearSample() { timings.length = intervals.length = 0; },
      destroy() {
        if (destroyed) return;
        destroyed = true;
        suspend(item);
        instances.delete(item);
        controller.abort();
        recorder = null;
        resize.disconnect();
        observer.disconnect();
        attached.delete(button);
        button.replaceChildren(...children);
        for (const [name, value] of before) {
          if (value === null) button.removeAttribute(name);
          else button.setAttribute(name, value);
        }
        cache = {};
      }
    };
  };
})();
