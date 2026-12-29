// Integer cells are authored in local coordinates. Routes share one reversible phase.
(() => {
  "use strict";
  const { seeded, tau, mix, smooth, clamp } = AriaMotion;
  const { alpha, radial, oval, grain, backdrop } = AriaMotion.paint;
  const unit = 6;
  function pixels() {
    const random = seeded(305);
    const petals = [], core = [], bud = [];
    for (let y = -12; y <= 12; y++) {
      for (let x = -12; x <= 12; x++) {
        const r = Math.hypot(x, y);
        const a = Math.atan2(y, x);
        const angle = Math.round(a * 8 / tau) * tau / 8;
        const along = Math.cos(a - angle) * r;
        const across = Math.sin(a - angle) * r;
        const q = ((along - 6.7) / 4.8) ** 2 + (across / 3.18) ** 2;
        if (r <= 3.65) {
          core.push({ x, y, color: r > 3 ? 0 : (x + y < -1 || (x === 1 && y === 0) ? 2 : 1) });
        } else if (q <= 1) {
          const border = q > 0.78;
          const color = border ? (y < -2 || x < -4 ? 1 : 0)
            : (y / 16 + x / 35 + across / 3.8 + random() * 0.41 < -0.2 ? 3 : r < 6 || across > 2 ? 1 : 2);
          petals.push({ x, y, color: q < 0.75 && along > 8 && across < -0.8 ? 4 : color,
            bx: (random() - 0.5) * 5, by: 4 + random() * 5,
            dx: x * (0.4 + random() * 1.5) + (random() - 0.5) * 14,
            dy: -6 + (random() - 0.5) * 17,
            delay: 0.12 * random() + 0.1 * (1 + Math.cos(a + 1)) });
        }
        if ((x / 3.8) ** 2 + ((y - 5) / 4.8) ** 2 < 1) {
          bud.push({ x, y, color: x < -1 ? 3 : x > 1 ? 1 : 2 });
        }
      }
    }
    return { petals, core, bud };
  }

  function cell(c, x, y, color, size = 1) {
    const width = Math.ceil(unit * size);
    c.fillStyle = color;
    c.fillRect(240 + Math.round(x) * unit - Math.floor(width / 2),
      108 + Math.round(y) * unit - Math.floor(width / 2), width + 0.18, width + 0.18);
  }

  function backdropArt(c, skin) {
    c.fillStyle = radial(c, 244, 110, 270, skin.sky, skin.fog);
    c.fillRect(0, 0, 480, 300);
    c.fillStyle = alpha(skin.grid, 0.12);
    for (let x = 0; x <= 480; x += 12) {
      for (let y = 0; y <= 300; y += 12) c.fillRect(x, y, 1.6, 1.6);
    }
    oval(c, 240, 253, 60, 6, alpha(skin.grid, 0.13));
    // A stepped ground shadow, a stem and two asymmetrical leaves.
    c.fillStyle = alpha(skin.grid, 0.34);
    c.fillRect(210, 249, 60, 6);
    for (let y = 6; y < 24; y++) {
      cell(c, 0, y, skin.stem[0]);
      cell(c, -1, y, skin.stem[1]);
    }
    const leaf = ["  22211", " 2111110", "11111000", "11000100", " 00000000", "    00000"];
    for (const side of [-1, 1]) {
      leaf.forEach((row, y) => [...row].forEach((value, x) => {
        if (value !== " ") cell(c, side * (9 - x) - (side === -1 ? 1 : 0),
          y + (side === -1 ? 15 : 12), skin.stem[+value]);
      }));
    }
    grain(c, 0.04);
  }
  AriaMotion.views.bloom = (c, state, settings, skin, cache) => {
    backdrop(c, cache, ctx => backdropArt(ctx, skin));
    const { petals, core, bud } = cache.pixels ??= pixels();
    const t = state.growth;
    const rise = smooth(t * 1.8);
    if (rise < 1) {
      for (const p of bud) cell(c, p.x, p.y - rise * 3, skin.petal[p.color], 1 - rise);
    }
    if (rise < 0.84) {
      const k = 1 - rise;
      for (let x = -3; x <= 3; x++) {
        const height = Math.abs(x);
        cell(c, x, 9 - height * 0.65, skin.stem[0], k);
        cell(c, x, 8 - height * 0.65, skin.stem[1], k);
      }
    }
    const drift = settings.scatter / 100;
    for (const p of petals) {
      const a = smooth((t - p.delay) / (1 - p.delay));
      if (a <= 0.005) continue;
      const scatter = Math.sin(a * Math.PI) * drift;
      const x = mix(p.bx, p.x, a) + scatter * p.dx;
      const y = mix(p.by, p.y, a) + scatter * p.dy;
      cell(c, clamp(x, -39, 39), clamp(y, -17, 28), skin.petal[p.color], 0.4 + a * 0.6);
    }
    if (rise > 0.1) {
      for (const p of core) cell(c, p.x * rise, p.y * rise + (1 - rise) * 4, skin.pollen[p.color], rise);
    }
    for (const [x, y, r] of [[-17, -6, 1], [16, -11, 2], [19, 4, 1], [-20, 9, 2], [14, 17, 0], [-14, -12, 0]]) {
      const k = smooth((t - 0.46 - r * 0.06) * 2.6);
      if (k <= 0) continue;
      const cy = y + (1 - k) * 4;
      cell(c, x, cy, skin.pollen[0], k);
      for (let n = 1; n <= Math.round(k * r); n++) {
        for (const side of [-n, n]) {
          cell(c, x + side, cy, skin.pollen[1], k);
          cell(c, x, cy + side, skin.pollen[1], k);
        }
      }
    }
  };
})();
