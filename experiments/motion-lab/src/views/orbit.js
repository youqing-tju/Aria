// The paths are original line drawings. Each glyph keeps a constant screen direction.
(() => {
  "use strict";
  const { seeded, smooth } = AriaMotion;
  const { alpha, ramp, radial, circle, oval, star, glow, grain, backdrop, label } = AriaMotion.paint;
  const icons = [
    "M-11 6L4 -9Q6 -11 8 -9L10 -7Q12 -5 10 -3L-5 12L-12 13Z M2 -7L8 -1 M-9 6L-5 10 M1 12H12",
    "M0 -7Q-6 -11 -13 -9V9Q-6 7 0 11Q6 7 13 9V-9Q6 -11 0 -7V11",
    "M-11 -8H11V11H-11Z M-6 -11V-5 M6 -11V-5 M-11 -2H11 M-5 4L-2 7L5 1",
    "M-12 -4H7V4Q7 11 0 11H-5Q-12 11 -12 4Z M7 -2H10Q16 -2 13 3Q12 6 7 6 M-6 -9V-12 M1 -9V-12"
  ];
  function field(c, skin) {
    c.fillStyle = radial(c, 227, 204, 302, skin.mist, skin.bg);
    c.fillRect(0, 0, 480, 300);
    const random = seeded(1776);
    for (let i = 0; i < 115; i++) {
      const x = random() * 480, y = random() * 300;
      if (i % 23 === 0) star(c, x, y, 2.5 + random() * 3, "#ffffffa0");
      else circle(c, x, y, random() * 0.83 + 0.38, alpha(skin.line, random() * 0.55));
    }
    grain(c, 0.037);
  }
  function tracks(c, skin, radius, lift) {
    c.save();
    c.translate(240, 139);
    c.transform(1, 13 / radius, 0, 1, 0, 0);
    for (const [width, height, opacity, dash] of [
      [radius + 88, 119, 0.11, []], [radius + 49, 91, 0.36, [1, 6]],
      [radius, 61, 0.53, []], [radius - 29, 47, 0.16, []]
    ]) {
      c.setLineDash(dash);
      oval(c, 0, 0, width + 9 * lift, height, null, alpha(skin.line, opacity), 1.1);
    }
    c.setLineDash([]);
    for (const a of [0.49, 2.91, 4.27, 5.69]) {
      const x = (radius + 49 + lift * 9) * Math.cos(a), y = 91 * Math.sin(a);
      circle(c, x, y, 2.6, skin.line);
      glow(c, x, y, 12, skin.line, 0.4);
    }
    c.restore();
  }
  function ball(c, item, colors, path) {
    const { x, y, r, z, label: name } = item;
    const [light, main, base] = colors;
    c.save();
    c.translate(x, y);
    glow(c, 0, 4, r * 1.62, main, 0.17 + z * 0.35);
    circle(c, 0, 0, r, radial(c, -0.25 * r, -0.63 * r, 1.56 * r,
      light, [0.38, main], [0.76, base], main),
      ramp(c, -r, -r, r, r, "#fffeff", main, base, light), 1.4);
    const sheen = radial(c, 0, 0, r, "#ffffff00", [0.77, "#ffffff00"],
      [0.91, "#ffffff21"], [1, "#ffffff6b"]);
    circle(c, 0, 0, r, sheen);
    oval(c, r * -0.37, -r * 0.73, r * 0.28, r * 0.065, "#ffffff8c", null, 0, -0.41);
    c.beginPath();
    c.arc(0, 0, r * 0.88, 0.48, 1.53);
    c.lineWidth = 1.6;
    c.strokeStyle = "#ffffff73";
    c.stroke();
    const front = smooth((z - 0.78) / 0.2);
    if (front > 0) {
      c.save();
      c.globalAlpha = front;
      c.shadowColor = "#211428aa";
      c.shadowBlur = 3;
      c.shadowOffsetY = 1;
      label(c, name, 0, 22, 18.5, "#ffffff", 620);
      c.restore();
    }
    c.translate(0, -13 * front);
    const scale = 0.9 + z * 0.25;
    c.scale(scale, scale);
    c.strokeStyle = "#fff";
    c.lineWidth = 2.2;
    c.lineCap = c.lineJoin = "round";
    c.stroke(path);
    c.restore();
  }
  AriaMotion.views.orbit = (c, state, settings, skin, cache) => {
    backdrop(c, cache, ctx => field(ctx, skin));
    const paths = cache.icons ??= icons.map(d => new Path2D(d));
    tracks(c, skin, settings.spread, state.lift);
    for (const item of state.items.sort((a, b) => a.z - b.z)) {
      ball(c, item, skin.balls[item.i], paths[item.i]);
    }
  };
})();
