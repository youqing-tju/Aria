// The six original adapters remain independent. Additional studies describe a
// finite choice or a bounded scalar, plus their own gesture projection and view.
(() => {
  "use strict";
  const A = AriaMotion;
  const { clamp, mix, smooth, tau, bank } = A;
  const { finish, box, circle, oval, line, vertical, radial, alpha, label, grain, backdrop } = A.paint;
  const source = "https://github.com/youqing-tju/daylight-widget/blob/research/motion-lab/experiments/motion-lab/src/";
  const original = {
    keycap: "Tactile", timeline: "Controls", orbit: "Workspace",
    pocket: "Navigation", bloom: "Pixels", eclipse: "Atmosphere"
  };
  for (const spec of A.catalog) {
    spec.group = original[spec.id];
    spec.original = true;
    spec.file = "views/" + spec.id + ".js";
    spec.code = source + spec.file;
  }

  // Every color can be passed to alpha and blend. Ink contrasts with paper.
  const colors = {
    Persimmon: ["#fbefdc","#e9c9aa","#432821","#fff9ef","#ed5b39","#ffb357","#25776b"],
    Lagoon: ["#e5f6ee","#a2ced0","#153d43","#f8fffb","#078887","#ffbd61","#ea6949"],
    Iris: ["#eeeafb","#c6b9e9","#302451","#fffcff","#7251c8","#f5aa99","#3f8f97"],
    Linen: ["#f3f0e9","#ded8cc","#373630","#fffef9","#dc5626","#eebb4f","#537863"],
    Moss: ["#eaf1da","#b7c5a1","#263c2b","#fcffeb","#527a36","#eabe4a","#ec764f"],
    Petal: ["#ffebed","#ecc1ce","#542238","#fff9f4","#ce4167","#ffb970","#7859aa"],
    Sky: ["#e5f3ff","#b4ccef","#1b3356","#f9fcff","#3069cf","#66cfc6","#e57949"],
    Midnight: ["#272847","#101126","#f4f1ff","#36395d","#ae9bff","#ffb58b","#6aead6"],
    Harbor: ["#183f49","#0a1e2e","#eafdfb","#215563","#5fe0bf","#ffcf71","#f58776"],
    Charcoal: ["#393833","#191a1a","#fffcf1","#43443f","#ff8047","#ffda75","#a4d3b9"],
    Mulberry: ["#4c2545","#251529","#fff4ee","#693556","#ff898f","#ffd080","#b7a6ff"],
    Cobalt: ["#254ac4","#102365","#f5f9ff","#3259c6","#82e9ff","#fff082","#ffac8a"]
  };
  const palettes = Object.fromEntries(Object.entries(colors).map(([name, list]) => {
    const [top, bottom, ink, paper, a, b, d] = list;
    return [name, Object.freeze({ top, bottom, ink, paper, a, b, d, sun: name === "Sky" ? "#ffcf70" : b })];
  }));

  // Paths use logical coordinates and round joins. Each helper isolates transforms.
  function at(c, x, y, angle, draw, sx = 1, sy = sx) {
    c.save();
    c.translate(x, y);
    c.rotate(angle);
    c.scale(sx, sy);
    draw();
    c.restore();
  }
  function fade(c, opacity, draw) {
    if (opacity <= 0) return;
    c.save();
    c.globalAlpha *= clamp(opacity);
    draw();
    c.restore();
  }
  function clip(c, x, y, w, h, r, draw) {
    c.save();
    box(c, x, y, w, h, r);
    c.clip();
    draw();
    c.restore();
  }
  function path(c, coords, fill, stroke, weight = 1, close = true) {
    c.beginPath();
    c.moveTo(...coords[0]);
    for (let i = 1; i < coords.length; i++) {
      const p = coords[i];
      if (p.length === 2) c.lineTo(...p);
      else if (p.length === 4) c.quadraticCurveTo(...p);
      else c.bezierCurveTo(...p);
    }
    if (close) c.closePath();
    finish(c, fill, stroke, weight);
  }
  function wire(c, points, color, width = 2) { path(c, points, null, color, width, false); }
  function arc(c, x, y, r, a, b, color, width = 2) {
    c.beginPath();
    c.arc(x, y, r, a, b, a > b);
    finish(c, null, color, width);
  }
  function tile(c, x, y, w, h, r, color, height = 1) {
    const shadow = "#111021";
    for (let i = 4; i > 0; i--) {
      const o = i * height;
      box(c, x - o, y + o, w + o * 2, h + o * 1.7, r + o, alpha(shadow, 0.024 * height));
    }
    box(c, x, y, w, h, r, color, "#ffffff38");
  }
  function bead(c, x, y, r, color) {
    circle(c, x, y, r, color);
    circle(c, x, y, r, radial(c, x - r * 0.4, y - r * 0.5, 1.6 * r,
      "#ffffff75", "#ffffff00", "#09071c65"));
    oval(c, x - r * 0.34, y - r * 0.49, r * 0.23, r * 0.1, "#ffffff9a", null, 1, -0.5);
  }
  function tick(c, x, y, size, color, progress = 1) {
    const p = clamp(progress);
    if (!p) return;
    const k = clamp(p * 3), j = clamp((p * 3 - 1) / 2);
    wire(c, [[x - size, y], [x + size * (-1 + 0.68 * k), y + 0.62 * size * k],
      [x + size * (-0.32 + 1.32 * j), y + size * (0.62 - j * 1.48)]], color, size * 0.3);
  }
  function mono(c, text, x, y, size, color, align = "center") {
    label(c, text, x, y, size, color, 600, align, true);
  }
  const progress = (t, start, end) => smooth((t - start) / (end - start));
  const axis = (a, b, key = "x") => p => clamp((p[key] - a) / (b - a));
  const pull = (length, key = "dx") => (p, start) => start + p[key] / length;
  const radialInput = (cx, cy, sweep = 0.75) => (p, start) => {
    if (Math.hypot(p.x - cx, cy - p.y) < 12) return start;
    const angle = Math.atan2(p.x - cx, cy - p.y);
    return clamp(0.5 + angle / (tau * sweep));
  };

  const related = {
    hero: ["View Transition API", "https://developer.chrome.com/docs/web-platform/view-transitions/"],
    cohort: ["Mike Bostock · Object constancy", "https://bost.ocks.org/mike/constancy/"],
    ribbon: ["Paul Lewis · FLIP", "https://aerotwist.com/blog/flip-your-animations/"],
    wrap: ["MDN · shape-outside", "https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/shape-outside"]
  };
  const definitions = new Map();
  function controller(def, settings) {
    const { max, initial, jump, drag, tap, release, role } = def;
    const motion = bank();
    const travel = motion.spring(initial / max);
    // Do not schedule frames for an invisible follower, press or impulse.
    const signal = (name, ...args) => def.signals?.includes(name) ? motion.spring(...args) : null;
    const follow = signal("follower", initial / max, 2.5, 0.8);
    const touch = signal("pressure", 0, 5, 0.78);
    const impulse = signal("impact", 0, 3, 1);
    const reject = def.reject && motion.spring(0, 6, 0.28);
    // Spatial choices can cross a row boundary without visiting the intervening slots.
    const position = def.position?.(initial).map(component => motion.spring(component));
    let value = initial, origin = 0, point = { x: 240, y: 150 };
    function normalize(n) {
      if (!Number.isInteger(n) || n < 0 || n > max) throw new RangeError("Invalid value for " + def.id);
      return n;
    }
    function apply(n) {
      value = normalize(n);
      travel.aim(value / max);
      position?.forEach((spring, i) => spring.aim(def.position(value)[i]));
      follow?.aim(value / max);
      touch?.aim(0);
    }
    function commit(n) {
      if (n !== value) {
        if (impulse) impulse.v = 50;
        if (touch && touch.x < 0.2) touch.v = 27;
      }
      apply(n);
    }
    function activate() {
      if (!def.lockOrigin || !travel.active) point = { x: 240, y: 150 };
      commit(value === max ? 0 : Math.min(max, value + jump));
    }
    function index(t) { return Math.round(clamp(t) * max); }
    return {
      normalize, value: () => value, apply, activate, advance: motion.advance,
      down(p) {
        if (!def.lockOrigin || !travel.active) point = p;
        origin = clamp(travel.x);
        touch?.aim(1);
        if (drag) travel.set(travel.x);
      },
      move(p) {
        if (!drag) { touch?.aim(p.inside ? 1 : 0); return; }
        const t = clamp(drag(p, origin, settings, value / max, point));
        travel.set(t);
        position?.forEach((spring, i) => spring.aim(def.position(index(t))[i]));
        follow?.aim(t);
      },
      up(p) {
        if (!p.inside && !drag) { apply(value); return; }
        if (drag && p.moved) {
          const t = release ? release(travel.x, p, value / max, settings) : travel.x;
          commit(index(t));
        } else if (tap) {
          commit(index(tap(p, origin, settings, value / max, point)));
        } else {
          commit(value === max ? 0 : Math.min(max, value + jump));
        }
      },
      cancel: () => apply(value),
      key(key) {
        const target = def.shortcut?.(key, value);
        if (Number.isInteger(target)) commit(target);
        else if (def.reject?.(key) && value < max) {
          reject.v = 45;
          return true;
        }
        else if (role === "slider" && (key === " " || key === "Enter")) activate();
        else if (key === "Home") commit(0);
        else if (key === "End") commit(max);
        else if (key === "PageUp" || key === "PageDown") {
          commit(clamp(value + (key === "PageUp" ? jump : -jump), 0, max));
        } else if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(key)) {
          commit(clamp(value + (key === "ArrowUp" || key === "ArrowRight" ? 1 : -1), 0, max));
        } else return false;
        return true;
      },
      tune() {
        travel.hz = 1000 / settings.period;
        if (follow) follow.hz = travel.hz * (def.follow || 0.72);
        travel.zeta = def.damping || 0.85;
        position?.forEach(spring => { spring.hz = travel.hz; spring.zeta = travel.zeta; });
        if (follow) follow.zeta = def.trail || 0.77;
      },
      state: () => ({
        value, phase: travel.x, f: clamp(travel.x), lag: clamp(follow?.x ?? travel.x),
        tail: follow?.x ?? travel.x, speed: travel.v, p: clamp(touch?.x ?? 0), kick: clamp(impulse?.x ?? 0),
        x: point.x, y: point.y, reject: reject?.x ?? 0,
        u: position?.[0].x ?? 0, v: position?.[1].x ?? 0
      })
    };
  }
  A.studio = {
    at, fade, clip, path, wire, arc, tile, bead, tick, mono, progress, axis, pull, radialInput,
    create: (id, settings) => controller(definitions.get(id), settings),
    has: id => definitions.has(id),
    group(group, file) {
      return function define(def, draw) {
        const { id, name, hint, use, principle, channel, states, format, drag, knob, colors } = def;
        if (A.catalog.some(s => s.id === id)) throw new RangeError("Duplicate study " + id);
        const max = def.max ?? (states.length - 1);
        const initial = def.initial ?? 0;
        const role = def.role ?? (max > 1 ? "slider" : "button");
        const status = s => format ? format(s.value) : states[s.value];
        const jump = def.jump ?? Math.max(1, Math.round(max / 3));
        definitions.set(id, { ...def, role, max, initial, jump });
        const [label, value, min, high, step = 1, unit = ""] = knob;
        const script = "studies/" + file + ".js";
        A.catalog.push({
          id, name, group, file: script, code: source + script, hint, use, principle, channel,
          initial, max, jump, role, status, label: def.label || name, signals: def.signals || [],
          action: def.action + (role === "slider"
            ? " Arrows adjust, Home and End reach the limits. Enter cycles."
            : " Enter or Space also works."),
          checked: max === 1 ? s => Boolean(s.value) : undefined,
          touch: drag ? (def.touch || "pan-y") : null,
          parameters: {
            period: { label: "Spring period", initial: def.period || 460, min: 240, max: 1000, step: 20, unit: " ms" },
            detail: { label, initial: value, min, max: high, step, unit }
          },
          sources: def.sources || (related[id] ? [{ label: related[id][0], url: related[id][1] }] : [])
        });
        A.skins[id] = Object.fromEntries(colors.map(key => [key, palettes[key]]));
        A.views[id] = (c, s, settings, skin, cache) => {
          c.lineCap = c.lineJoin = "round";
          if (!def.fullBleed) {
            const paper = ctx => {
              box(ctx, 0, 0, 480, 300, 0, vertical(ctx, 0, 300, skin.top, skin.bottom));
              grain(ctx, 0.038);
            };
            // A thumbnail is painted exactly once. Only live studies benefit from a cached layer.
            if (cache.still) paper(c);
            else backdrop(c, cache, paper);
          }
          draw(c, s, settings.detail, skin, cache);
        };
      };
    }
  };
})();
