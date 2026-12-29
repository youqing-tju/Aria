// A self-contained sky. No photographic texture or prerecorded light maps.
(() => {
  "use strict";
  const { clamp, seeded, smooth, mix, tau } = AriaMotion;
  const { blend, alpha, vertical, radial, ramp, box, oval, circle, line, star, glow, grain, backdrop } = AriaMotion.paint;

  function landscape() {
    const random = seeded(713);
    function ridge(height, trees = 0) {
      const path = new Path2D();
      path.moveTo(-5, 305);
      for (let x = -5; x <= 485; x += 2) {
        const y = height(x) + random() * 2.3;
        path.lineTo(x, y);
        if (trees && random() < 0.58) {
          const h = (4 + random() * trees) * (0.3 + Math.abs(x - 260) / 270);
          path.lineTo(x + 1, y - h);
          path.lineTo(x + 3, y + 2);
        }
      }
      path.lineTo(485, 305);
      path.closePath();
      return path;
    }
    return {
      layers: [
        ridge(x => 200 - 32 * Math.cos(x / 76) + Math.sin(x / 17) * 4 + Math.sin(x / 6) * 2),
        ridge(x => 230 - Math.pow(Math.abs(x - 235) / 225, 1.3) * 52 + 8 * Math.sin(x / 36), 4),
        ridge(x => 261 - Math.abs(x - 285) * 0.21 + 9 * Math.sin(x / 49), 11),
        ridge(x => 318 - Math.abs(x - 290) * 0.26 + 6 * Math.cos(x / 21), 25)
      ],
      stars: Array.from({ length: 98 }, () => [random() * 480, random() * 193, random()]),
      craters: Array.from({ length: 40 }, () => {
        const a = random() * tau, r = Math.sqrt(random()) * 43;
        return [r * Math.cos(a), r * Math.sin(a), 0.7 + random() ** 3 * 5.1];
      }),
      ripples: Array.from({ length: 62 }, () => [random() - 0.5, random(), random()])
    };
  }

  function sky(c, world, skin, night) {
    const light = night ? 0 : 1;
    const colors = night ? skin.night : skin.day;
    c.fillStyle = vertical(c, -10, 247, colors[0], [0.54, colors[1]], [0.93, colors[2]], colors[3]);
    c.fillRect(0, 0, 480, 300);
    glow(c, 310, 150, 242, skin.cast, light * 0.7);
    glow(c, 300, 201, 137, "#fffacf", light * 0.79);
    for (const [x, y, r] of world.stars) {
      const a = night ? 0.4 + r * 0.6 : 0;
      if (a < 0.02) continue;
      if (r > 0.93) star(c, x, y, 3.5, alpha("#fffdf0", a));
      else circle(c, x, y, r * 0.82 + 0.29, alpha("#eff6ff", a));
    }
    for (const [x, y, width] of [[65, 120, 88], [74, 124, 54], [437, 81, 61], [420, 85, 85], [53, 74, 70]]) {
      const px = x;
      oval(c, px, y, width, 1.2, ramp(c, px - width, y, px + width, y,
        "#fff0", alpha("#ffffed", 0.5 * light), "#fff0"));
    }
    world.layers.forEach((path, i) => {
      c.fillStyle = colors[i + 3];
      c.fill(path);
      if (i === 1) {
        c.fillStyle = vertical(c, 236, 300, colors[2], colors[4]);
        c.fillRect(0, 236, 480, 64);
        for (const [x, y, w] of world.ripples) {
          const px = 298 + x * (50 + 130 * y), py = 237 + y * 62;
          line(c, px, py, px + 2 + w * 23, py, alpha("#fffbd8", (1 - y) * (0.17 + light * 0.5)), 1.3);
        }
      }
    });
    // A little flock fades below the twilight threshold.
    c.save();
    c.globalAlpha = light * 0.65;
    c.strokeStyle = colors[5];
    c.lineWidth = 1.25;
    for (const [x, y, k] of [[67, 95, 1], [82, 89, 0.72], [58, 85, 0.55]]) {
      c.beginPath();
      c.moveTo(x - 6 * k, y - 3 * k);
      c.quadraticCurveTo(x - k, y - 3 * k, x, y);
      c.quadraticCurveTo(x + 3 * k, y - 4 * k, x + 7 * k, y - 3 * k);
      c.stroke();
    }
    c.restore();
    grain(c, 0.044);
  }

  // Fraction of one equal disc covered by the other, with atmospheric lead.
  // The mountains are expensive to rasterize. Only the two endpoint skies are
  // cached, while the occultation, craters, corona and limb are drawn live.
  function overlap(distance) {
    const angle = 2 * Math.acos(clamp(distance / 90));
    return (angle - Math.sin(angle)) / Math.PI;
  }

  AriaMotion.views.eclipse = (c, state, settings, skin, cache) => {
    const world = cache.world ??= landscape();
    const t = state.phase, x = mix(174, 306, t), y = 119;
    const shade = smooth(0.6 * t + 0.4 * overlap(306 - x));
    const light = 1 - shade;
    if (shade < 1) backdrop(c, cache.day ??= {}, ctx => sky(ctx, world, skin, false));
    if (shade > 0) {
      c.save();
      c.globalAlpha = shade;
      backdrop(c, cache.night ??= {}, ctx => sky(ctx, world, skin, true));
      c.restore();
    }
    const rim = smooth((t - 0.68) / 0.32);
    const strength = settings.glow / 100;
    // The track picks up the sky above and the reflected mountains below.
    box(c, 115, y - 59, 250, 118, 59,
      vertical(c, 60, 180, alpha("#472546", 0.14), "#ffffff19", "#fff6eb60"),
      vertical(c, 60, 180, "#ffffffc7", "#ffffff59", "#ffffffca"), 1.3);
    box(c, 120, y - 54, 240, 108, 54,
      vertical(c, 65, 173, "#341d4621", "#562d4900", "#fff4d829"), "#563a5424", 1);
    glow(c, 306, y, 102, skin.sun, strength * (0.86 - 0.28 * t));
    glow(c, 306, y, 60, "#fff4d4", 0.68);
    circle(c, 306, y, 44, radial(c, 300, 108, 56, "#fffdeb", "#fff9ca", skin.sun), "#fff8dd", 1.5);
    const sparkle = Math.sin(Math.PI * clamp((t - 0.79) / 0.21));
    if (sparkle > 0.03) {
      const shine = alpha("#ffffde", strength * sparkle * 0.3);
      for (let i = 0; i < 36; i++) {
        const a = i * tau / 36, r = 48 + (i * 13 % 11) * 0.8;
        line(c, 306 + 45 * Math.cos(a), y + 45 * Math.sin(a),
          306 + r * Math.cos(a), y + r * Math.sin(a), shine, 0.8);
      }
    }
    if (rim) {
      for (let j = 1; j <= 5; j++) {
        circle(c, 306, y, 44 + j * 1.7, null, alpha(skin.rim, rim * strength / (j + 1)), 2.9);
      }
    }
    c.save();
    oval(c, x - 4 * light, y + 37, 46, 14, radial(c, x, y + 34, 48, "#2615345e", "#401a3000"));
    circle(c, x, y, 45.8, radial(c, x + 31, y - 21, 89,
      blend("#fff8dd", "#29325c", t), blend(skin.rim, "#1b2147", t),
      blend(skin.moon, "#0c102c", t)), alpha("#ffefd2", 0.45 + rim * 0.42), 1.4);
    c.clip();
    for (const [dx, dy, r] of world.craters) {
      const a = (0.05 + Math.min(r, 4) * 0.016) * (1 - t * 0.8);
      oval(c, x + dx, y + dy, r * 0.85, r, alpha("#552649", a), alpha("#fff9d9", a), 0.8, dx * 0.02);
    }
    grain(c, 0.036);
    c.restore();
    const flare = Math.sin(clamp((t - 0.73) / 0.27) * Math.PI);
    if (flare > 0.01) {
      glow(c, x + 43, y - 12, 36, "#ffe8bd", flare * strength);
      star(c, x + 43, y - 12, flare * 11, "#fffde2");
    }
  };
})();
