// A stable endpoint map for the time axis with a soft envelope for tick height.
(() => {
  "use strict";
  const { clamp, lens } = AriaMotion;
  const { alpha, ramp, radial, vertical, box, line, circle, label, grain, backdrop } = AriaMotion.paint;
  function paper(c, skin) {
    c.fillStyle = radial(c, 242, 94, 275, "#ffffff", skin.sky, skin.fog);
    c.fillRect(0, 0, 480, 300);
    for (let x = 0; x <= 480; x += 16) {
      for (let y = 4; y <= 300; y += 16) circle(c, x, y, 0.81, alpha(skin.ink, 0.13));
    }
    grain(c, 0.025);
  }
  AriaMotion.views.timeline = (c, state, settings, skin, cache) => {
    backdrop(c, cache, ctx => paper(ctx, skin));
    const { cursor, lift, zoom, text } = state;
    const pos = 42 + 396 * cursor;
    const expansion = zoom * (0.44 + 0.56 * lift);
    const project = t => 42 + 396 * lens(t, cursor, expansion);
    const baseline = 191;
    const height = 39 + lift * 26;
    // A translucent halo is brightest around the proposed start time.
    box(c, pos - 37, 106, 74, 133, 28,
      ramp(c, pos - 37, 0, pos + 37, 0, alpha(skin.mid, 0), alpha(skin.mid, 0.22), alpha(skin.mid, 0)));
    c.lineCap = "round";
    const hours = [];
    for (let m = 0; m <= 240; m += 2) {
      const x = project(m / 240);
      const major = m % 60 === 0;
      const near = Math.exp(-(((x - pos) / 61) ** 2));
      const h = (major ? 42 : m % 10 ? 14 : 26) + height * near;
      const opacity = (major ? 0.74 : m % 10 ? 0.38 : 0.6) + near * 0.26;
      line(c, x, baseline - h, x, baseline, alpha(near > 0.2 ? skin.focus : skin.ink, opacity),
        major ? 2.8 : m % 10 ? 1.36 : 2.2);
      if (major) hours.push({ x, value: 8 + m / 60 });
    }
    // Keep hour labels separate even at maximum zoom near an endpoint.
    const shown = [hours[0]];
    for (const entry of hours.slice(1, -1)) {
      if (entry.x - shown.at(-1).x > 33 && hours.at(-1).x - entry.x > 33) shown.push(entry);
    }
    shown.push(hours.at(-1));
    for (const hour of shown) {
      label(c, String(hour.value).padStart(2, "0"), hour.x, 219, 16, skin.ink, 500, "center", true);
    }
    const pillX = clamp(pos, 64, 416), pillY = 61 - lift * 16;
    line(c, pos, pillY + 24, pos, 197, "#ffffff", 6);
    line(c, pos, pillY + 18, pos, 197, skin.focus, 2.9);
    circle(c, pos, 197, 5.5, skin.focus, "#ffffff", 2);
    for (let i = 8; i > 0; i--) {
      box(c, pillX - 57 - i, pillY - 19, 114 + 2 * i, 48 + i, 28, alpha(skin.dark, 0.029));
    }
    box(c, pillX - 56, pillY - 25, 112, 51, 26,
      vertical(c, pillY - 25, pillY + 25, skin.focus, skin.dark), "#ffffffa6");
    label(c, text, pillX, pillY + 1, 26, "#fff", 550, "center", true);
    // The lower line stays undistorted to expose the real location in the day.
    box(c, 42, 252, 396, 4.5, 3, alpha(skin.ink, 0.12));
    box(c, 42, 252, pos - 42, 4.5, 3, alpha(skin.focus, 0.6));
    circle(c, pos, 254, 5, skin.focus);
  };
})();
