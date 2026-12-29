// The casing is cached. Only the contact shadow, cap and indicator move.
(() => {
  "use strict";
  const { mix, clamp, smooth } = AriaMotion;
  const { box, line, circle, ramp, vertical, finish, glow, grain, backdrop, alpha } = AriaMotion.paint;
  function body(c, skin) {
    c.fillStyle = ramp(c, 165, 0, 315, 300, "#f8f7f3", skin.wall, "#cecac4");
    c.fillRect(0, 0, 480, 300);
    for (let i = 14; i >= 1; i--) {
      box(c, 138 - i * 1.6, 88 - i * 0.6, 204 + i * 3.2, 140 + i * 1.7, 48 + i,
        alpha("#453526", (15 - i) * 0.004));
    }
    box(c, 140, 79, 200, 148, 44, vertical(c, 79, 227, "#faf9f4", "#b4b0a7", "#a5a298"), "#aca89f");
    box(c, 140, 74, 200, 144, 44,
      ramp(c, 173, 74, 261, 218, "#fffef9", "#e8e7e0", "#d5d3cb"),
      vertical(c, 74, 218, "#ffffff", "#f5f4ed", "#dbd8cf"), 2.5);
    box(c, 151, 85, 178, 122, 36, vertical(c, 85, 207, "#9e9990", "#f1ede4", "#ffffff"), "#dbd7cb");
    box(c, 154, 88, 172, 116, 34, vertical(c, 88, 204, "#2f2c27", "#81786f", "#4a433a"));
    // A short index scale grounds the key in a physical plane.
    for (let i = -12; i <= 12; i++) {
      const x = 240 + i * 7;
      line(c, x, 47, x, 47 + (i % 4 === 0 ? 9 : 4), i ? "#a7a39a" : skin.base, i ? 1.4 : 2);
    }
    grain(c, 0.052);
  }
  function glyph(c, mode) {
    const t = smooth(mode);
    c.save();
    c.translate(240, 135);
    c.lineJoin = "round";
    // Two facets form a solid triangle at rest, then separate into pause bars.
    const play = [[-10, -15], [2, -8], [2, 8], [-10, 15], [1, -8.6], [15, 0], [15, 0], [1, 8.6]];
    const pause = [[-12, -14], [-7, -14], [-7, 14], [-12, 14], [7, -14], [12, -14], [12, 14], [7, 14]];
    for (const start of [0, 4]) {
      c.beginPath();
      for (let i = start; i < start + 4; i++) {
        c.lineTo(mix(play[i][0], pause[i][0], t), mix(play[i][1], pause[i][1], t));
      }
      c.closePath();
      finish(c, "#fffdf4", "#fffdf4", 4);
    }
    c.restore();
  }
  AriaMotion.views.keycap = (c, state, settings, skin, cache) => {
    backdrop(c, cache, ctx => body(ctx, skin));
    const { x, y, press, mode } = state;
    const depth = clamp(press, -0.2, 1.08);
    const active = clamp(mode);
    const travel = 11 * depth + active * 2.8;
    c.save();
    c.translate(x * 0.43, y * 0.36);
    box(c, 159, 94, 162, 105, 30, vertical(c, 120, 199, skin.base, skin.dark));
    box(c, 160, 90 + travel, 160, 106 - travel, 29,
      ramp(c, 160, 120, 320, 120, skin.base, skin.cap, skin.base, skin.dark));
    c.translate(x * 0.13, travel + y * 0.15);
    box(c, 160, 86, 160, 96, 29, vertical(c, 86, 182, skin.light, skin.cap, skin.base), skin.base, 0.7);
    box(c, 161, 85, 158, 94, 28, ramp(c, 171, 74, 291, 188,
      skin.light, [0.48, skin.cap], [0.91, skin.cap], skin.base),
      vertical(c, 85, 179, "#fff7dfd9", "#ffffff28", "#ffedb969"), 1.5);
    c.save();
    c.clip();
    glow(c, 206 - x * 4, 83 - y * 3, 83, "#fff6d3", 0.27 - 0.15 * depth);
    grain(c, 0.052);
    c.restore();
    glyph(c, mode);
    c.restore();
    box(c, 219, 247, 42, 8, 4, "#aca99f", "#ffffff9c", 1.4);
    box(c, 221, 248, 38, 5, 2.5, active ? skin.base : "#837f75");
    if (active) {
      glow(c, 240, 249, 32, skin.light, 0.65 * active);
      box(c, 221, 248, 38, 5, 2.5, alpha(skin.cap, active));
      box(c, 223, 249, 34, 2, 1, alpha("#ffe7bd", active));
    }
    if (Math.abs(x) > 0.5) circle(c, 240 + x * 5, 60, 1.6, alpha(skin.base, Math.min(0.8, Math.abs(x) * 0.1)));
  };
})();
