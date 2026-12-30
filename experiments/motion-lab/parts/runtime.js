// One isolated surface per mount. No network, global styles, polling or background loops.
(function bootParts() {
  "use strict";
  const library = new Map();
  const clamp = (x, lo = 0, hi = 1) => Math.max(lo, Math.min(x, hi));
  const mix = (a, b, t) => a + (b - a) * t;
  const ease = t => (t = clamp(t), t * t * (3 - 2 * t));
  const tau = Math.PI * 2;
  const number = (x, label) => {
    if (!Number.isFinite(x)) throw new TypeError(label + " must be finite");
    return x;
  };
  const scale = (value, lo, hi) => clamp(number(value, "Value"), lo, hi);

  // Each track integrates a damped oscillator analytically. A reversal keeps its velocity.
  function oscillator(initial, frequency, damping) {
    const w = frequency * tau;
    const a = damping * w, b = w * Math.sqrt(1 - damping * damping);
    let x = initial, v = 0, goal = initial;
    return {
      get value() { return x; },
      get target() { return goal; },
      get velocity() { return v; },
      get moving() { return v !== 0 || goal !== x; },
      aim(next) { goal = next; },
      nudge(speed) { v += speed; },
      seek(next) { x = goal = next; v = 0; },
      finish() { x = goal; v = 0; },
      advance(dt) {
        const y = x - goal;
        const f = Math.exp(-a * dt), c = Math.cos(b * dt), s = Math.sin(b * dt) / b;
        x = goal + f * (y * c + (v + a * y) * s);
        v = f * (v * c - (v * a + y * w * w) * s);
        if (Math.abs(x - goal) < .0006 && Math.abs(v) < .012) this.finish();
      }
    };
  }

  // Paint helpers use the part's logical coordinates. All artwork is generated locally.
  function fill(g, color, border, width = 1, path) {
    if (color) {
      g.fillStyle = color;
      if (path) g.fill(path);
      else g.fill();
    }
    if (border) {
      g.lineWidth = width;
      g.strokeStyle = border;
      if (path) g.stroke(path);
      else g.stroke();
    }
  }
  function oval(g, x, y, rx, ry, color, border, width) {
    g.beginPath();
    g.ellipse(x, y, Math.max(0, rx), Math.max(0, ry), 0, 0, tau);
    fill(g, color, border, width);
  }
  function box(g, x, y, w, h, r, color, border, width) {
    g.beginPath();
    g.roundRect(x, y, w, h, r);
    fill(g, color, border, width);
  }
  function path(g, d, color, border, width) {
    fill(g, color, border, width, typeof d === "string" ? new Path2D(d) : d);
  }
  function line(g, x, y, u, v, ink, width = 1) {
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(u, v);
    fill(g, null, ink, width);
  }
  function stops(gradient, colors) {
    colors.forEach((value, i) => {
      if (Array.isArray(value)) gradient.addColorStop(...value);
      else gradient.addColorStop(i / (colors.length - 1), value);
    });
    return gradient;
  }
  const gradient = (g, x1, y1, x2, y2, ...colors) => stops(g.createLinearGradient(x1, y1, x2, y2), colors);
  const radial = (g, x, y, r, ...colors) => stops(g.createRadialGradient(x, y, 0, x, y, r), colors);
  function text(g, message, x, y, size, ink, weight = 600, align = "center", face = "Arial, sans-serif") {
    g.textAlign = align;
    g.textBaseline = "middle";
    g.font = weight + " " + size + "px " + face;
    g.fillStyle = ink;
    g.fillText(message, x, y);
  }
  const tools = Object.freeze({ clamp, mix, ease, tau, scale, oval, box, path, line, gradient, radial, text });

  const css = [
    ":host{display:block;position:relative;contain:layout style;isolation:isolate;color-scheme:light}",
    "*{box-sizing:border-box} canvas{display:block;width:100%;height:100%;pointer-events:none}",
    ".hit{position:absolute;display:block;margin:0;padding:0;line-height:1;cursor:pointer;appearance:none;",
    "border:0;background:none;color:transparent;outline:none;touch-action:manipulation;-webkit-tap-highlight-color:transparent}",
    ".hit:focus-visible{outline:3px solid #0c54bd;box-shadow:0 0 0 5px white;outline-offset:1px}",
    ".hit[aria-disabled=true]{cursor:default}.hit[hidden]{display:none}",
    ".hit[type=range]{touch-action:pan-y;cursor:ew-resize}",
    ".hit::-webkit-slider-thumb{appearance:none;width:1px;height:1px;background:none}",
    ".hit::-moz-range-thumb{border:none;background:transparent}",
    ".hit::-moz-range-track,.hit::-moz-range-progress{background:transparent}",
    ".vis{position:absolute;clip-path:inset(50%);width:1px;height:1px;overflow:hidden;white-space:nowrap}",
    "@media(forced-colors:active){canvas{visibility:hidden}.hit{border:1px solid ButtonText;color:ButtonText;background:ButtonFace;",
    "font:600 12px system-ui;print-color-adjust:exact}.hit:focus-visible{outline-color:Highlight}",
    ".hit[aria-disabled=true]{color:GrayText}.hit[type=range]{appearance:auto}.hit::-webkit-slider-thumb{appearance:auto}",
    ".hit::-moz-range-thumb{background:ButtonText}.vis{clip-path:none;width:auto;height:auto;inset:0 0 auto;text-align:center}}"
  ].join("");

  function install(factory) {
    const part = factory(tools);
    if (library.has(part.id)) throw new Error("Part already installed " + part.id);
    library.set(part.id, { factory, part: Object.freeze(part) });
  }
  function lookup(key) {
    if (!library.has(key)) throw new RangeError("Unknown part " + key);
    return library.get(key);
  }
  function mount(target, key, options = {}) {
    const { part } = lookup(key);
    const { width, height } = part;
    const doc = target.ownerDocument, win = doc.defaultView;
    const still = !!options.still;
    const host = doc.createElement("div");
    host.dataset.part = key;
    host.style.cssText = "width:100%;aspect-ratio:" + width + "/" + height;
    const root = host.attachShadow({ mode: "open" });
    const style = doc.createElement("style");
    style.textContent = css;
    const canvas = doc.createElement("canvas");
    canvas.setAttribute("aria-hidden", "true");
    const ratio = still ? 1 : Math.min(3, Math.max(2, win.devicePixelRatio || 1));
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    const g = canvas.getContext("2d");
    g.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0);
    root.append(style, canvas);
    const life = new win.AbortController();
    const pref = win.matchMedia("(prefers-reduced-motion: reduce)");
    // Multiple tracks can change in one gesture. Never measure or expose an intermediate
    // synchronous paint of the old value just because a resting track was touched first.
    let depth = 0, dirty = false;
    function together(fn) {
      ++depth;
      try { fn(); }
      finally {
        --depth;
        if (!depth && dirty) { dirty = false; invalidate(); }
      }
    }
    const listen = (node, type, handler, opts) => {
      if (!still) node.addEventListener(type, e => together(() => handler(e)), { ...opts, signal: life.signal });
    };
    let value = part.normalize(options.value ?? part.initial);
    let parameter = scale(options.parameter ?? part.parameter.start, part.parameter.min, part.parameter.max);
    let rate = scale(options.rate ?? 1, .2, 2);
    let quiet = !!options.reduced || still, paused = false, hidden = false, away = false;
    let destroyed = false, ready = false, drag = null, raf = 0, time = 0, count = 0, observer;
    const tracks = [];
    const reduced = () => quiet || pref.matches;
    const blocked = () => destroyed || paused || hidden || away || doc.hidden;
    const active = () => tracks.some(t => t.moving);
    function draw() {
      if (destroyed) return;
      const start = performance.now();
      g.clearRect(0, 0, width, height);
      g.save();
      g.lineCap = g.lineJoin = "round";
      view.draw(g);
      g.restore();
      count++;
      if (options.onDraw) options.onDraw(start, performance.now(), count);
    }
    function stop() {
      if (raf) win.cancelAnimationFrame(raf);
      raf = time = 0;
    }
    function tick(now) {
      raf = 0;
      if (blocked()) return;
      const dt = clamp((now - time) / 1000, .001, .05) * rate;
      time = now;
      for (const t of tracks) if (t.moving) t.advance(dt);
      draw();
      if (!blocked() && active() && !raf) raf = win.requestAnimationFrame(tick);
    }
    function invalidate() {
      if (!ready || blocked()) return;
      if (depth) { dirty = true; return; }
      if (reduced() || !active()) {
        stop();
        tracks.forEach(t => t.finish());
        draw();
      } else if (!raf) {
        time = performance.now();
        raf = win.requestAnimationFrame(tick);
      }
    }
    function track(initial, frequency = 4, damping = .78) {
      const t = oscillator(initial, frequency, damping);
      tracks.push(t);
      return {
        get x() { return t.value; },
        get v() { return t.velocity; },
        get target() { return t.target; },
        to(next) { if (t.target !== next) { t.aim(next); invalidate(); } },
        seek(next) { if (t.moving || t.value !== next) { t.seek(next); invalidate(); } },
        kick(speed) { if (!reduced()) { t.nudge(speed); invalidate(); } }
      };
    }
    function update(next, via) {
      if (destroyed) return;
      next = part.normalize(next);
      const previous = value;
      value = next;
      view.sync(next, previous, via);
      invalidate();
      if (via && previous !== next) {
        const detail = Object.freeze({ id: key, value, previous, via });
        host.dispatchEvent(new win.CustomEvent("partchange", { bubbles: true, composed: true, detail }));
        options.onChange?.(detail);
      }
    }
    function place(el, [x, y, w, h, radius = 8]) {
      Object.assign(el.style, { left: 100*x/width + "%", top: 100*y/height + "%",
        width: 100*w/width + "%", height: 100*h/height + "%", borderRadius: radius + "px" });
    }
    function control(type, name, bounds, attrs = {}, parent = root) {
      const field = type === "range";
      const el = doc.createElement(field ? "input" : "button");
      el.type = field ? "range" : "button";
      el.className = "hit";
      el.setAttribute("aria-label", name);
      if (!field) el.textContent = name;
      for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, String(v));
      place(el, bounds);
      parent.append(el);
      return el;
    }
    function status() {
      const el = doc.createElement("output");
      el.className = "vis";
      el.setAttribute("aria-live", "polite");
      root.append(el);
      return value => { if (el.textContent !== value) el.textContent = value; };
    }
    // Pointer input proposes a value. Only a completed gesture can notify the host.
    function abort() {
      if (!drag) return;
      const old = drag;
      drag = null;
      if (old.el.hasPointerCapture(old.id)) old.el.releasePointerCapture(old.id);
      old.ops.cancel?.();
    }
    function bind(el, ops) {
      const point = e => {
        const bounds = canvas.getBoundingClientRect(), hit = el.getBoundingClientRect();
        return {
          x: (e.clientX - bounds.left) * width / bounds.width,
          y: (e.clientY - bounds.top) * height / bounds.height,
          inside: e.clientX >= hit.left && e.clientX <= hit.right &&
                  e.clientY >= hit.top && e.clientY <= hit.bottom,
          dx: (e.clientX - drag.start) * width / bounds.width
        };
      };
      const enabled = () => !blocked() && el.getAttribute("aria-disabled") !== "true";
      const match = e => drag?.el === el && e.pointerId === drag.id;
      listen(el, "pointerdown", e => {
        if (!enabled() || drag || !e.isPrimary || e.button !== 0) return;
        e.preventDefault();
        el.focus({ preventScroll: true });
        el.setPointerCapture(e.pointerId);
        drag = { el, ops, id: e.pointerId, start: e.clientX };
        ops.start?.(point(e));
      });
      listen(el, "pointermove", e => { if (match(e)) ops.move?.(point(e)); });
      listen(el, "pointerup", e => {
        if (!match(e)) return;
        const p = point(e);
        drag = null;
        if (enabled() && (p.inside || ops.outside)) ops.release(p);
        else ops.cancel?.();
      });
      for (const name of ["pointercancel", "lostpointercapture"]) {
        listen(el, name, e => { if (match(e)) abort(); });
      }
      // Native keyboard activation and assistive technology can send a zero-detail click.
      listen(el, "click", e => {
        if (e.detail || e.pointerType) return;
        if (enabled() && !drag) ops.activate?.();
      });
    }
    const view = part.setup({
      root, host, doc, listen, bind, control, place, status, track, abort, invalidate,
      get value() { return value; }, get parameter() { return parameter; },
      get reduced() { return reduced(); }, get dragging() { return !!drag; },
      commit: (next, via = "pointer") => update(next, via)
    });
    view.sync(value, value, null);
    target.append(host);
    ready = true;
    tracks.forEach(t => t.finish());
    draw();

    function refresh() {
      if (blocked()) {
        stop();
        abort();
        view.suspend?.();
        tracks.forEach(t => t.finish());
      } else invalidate();
    }
    if (!still) {
      listen(pref, "change", refresh);
      listen(doc, "visibilitychange", refresh);
      listen(win, "pagehide", () => { away = true; refresh(); });
      listen(win, "pageshow", () => { if (away) { away = false; refresh(); } });
      listen(win, "blur", () => { abort(); view.blur?.(); });
      listen(doc, "keydown", e => {
        if (drag && e.key === "Escape") {
          e.preventDefault();
          abort();
        }
      }, { capture: true });
      if (win.IntersectionObserver) {
        observer = new win.IntersectionObserver(entries => {
          if (destroyed) return;
          const next = !entries.at(-1).isIntersecting;
          if (hidden !== next) { hidden = next; refresh(); }
        });
        observer.observe(host);
      }
    }
    return Object.freeze({
      get value() { return value; },
      get host() { return host; },
      get running() { return !!raf; },
      get draws() { return count; },
      get reduced() { return reduced(); },
      set(next) { part.normalize(next); together(() => { abort(); update(next, null); }); },
      cancel() { if (!destroyed) { abort(); view.cancel?.(); } },
      configure(patch) {
        if (destroyed) return;
        const r = scale(patch.rate ?? rate, .2, 2);
        const p = scale(patch.parameter ?? parameter, part.parameter.min, part.parameter.max);
        rate = r;
        parameter = p;
        quiet = !!(patch.reduced ?? quiet);
        refresh();
      },
      focus() { if (!destroyed) root.querySelector(".hit:not([hidden])")?.focus(); },
      pause(yes = true) { if (!destroyed) { paused = !!yes; refresh(); } },
      snapshot() { return canvas.toDataURL("image/png"); },
      destroy() {
        if (destroyed) return;
        destroyed = true;
        stop();
        abort();
        observer?.disconnect();
        life.abort();
        view.dispose?.();
        host.remove();
      }
    });
  }
  function poster(key, value) {
    const sample = mount(document.createElement("div"), key, { still: true, value });
    const url = sample.snapshot();
    sample.destroy();
    return url;
  }
  function describe(key) {
    const { id, initial, width, height, parameter } = lookup(key).part;
    return { id, initial, width, height, parameter: { ...parameter } };
  }
  function source(key) {
    const { factory } = lookup(key);
    return "if (!globalThis.AriaParts) (" + bootParts.toString() + ")();\n" +
      "AriaParts.install(" + factory.toString() + ");\n";
  }
  const api = Object.freeze({ install, mount, poster, describe, source, ids: () => Array.from(library.keys()) });
  globalThis.AriaParts = api;
})();
