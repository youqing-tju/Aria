// A curved edge under the pointer and a schedule drawn in a clipped paper layer.
(() => {
  "use strict";
  const { clamp, smooth } = AriaMotion;
  const { alpha, blend, vertical, ramp, box, circle, line, label, grain, backdrop } = AriaMotion.paint;
  function terrain(c, skin) {
    c.fillStyle = ramp(c, 30, 0, 450, 320, skin.low, skin.top);
    c.fillRect(0, 0, 480, 300);
    for (let i = 0; i < 5; i++) {
      const offset = i * 46;
      const path = new Path2D();
      path.moveTo(-5, 70 + offset);
      path.bezierCurveTo(140, 173 + offset, 290, -70 + offset, 495, 18 + offset);
      path.lineTo(490, 306);
      path.lineTo(-5, 306);
      path.closePath();
      c.fillStyle = ramp(c, 0, 40 + offset, 180, 285 + offset,
        blend(skin.low, skin.deep, 0.66), blend(skin.top, skin.low, i / 5), skin.top);
      c.fill(path);
      c.save();
      c.clip();
      for (let n = 0; n < 10; n++) {
        c.strokeStyle = alpha("#fffde3", 0.16 - n * 0.012);
        c.lineWidth = 0.75;
        c.stroke(path);
        c.translate(0, 4.5);
      }
      c.restore();
    }
    c.fillStyle = ramp(c, 0, 0, 385, 0, alpha(skin.deep, 0.24), alpha(skin.deep, 0.29), alpha(skin.deep, 0));
    c.fillRect(0, 0, 480, 300);
    grain(c, 0.063);
  }
  function edge(left, center, stretch) {
    const path = new Path2D();
    path.moveTo(490, -1);
    path.lineTo(left, -1);
    path.lineTo(left, center - 78);
    path.bezierCurveTo(left, center - 35, left - stretch, center - 52, left - stretch, center);
    path.bezierCurveTo(left - stretch, center + 52, left, center + 35, left, center + 78);
    path.lineTo(left, 302);
    path.lineTo(490, 302);
    path.closePath();
    return path;
  }
  function agenda(c, skin, x) {
    label(c, "Up next", x, 59, 24, skin.ink, 630, "left");
    const rows = [
      ["10:00", "Sketches", "#f7a360"],
      ["11:30", "Walk", "#6bb49f"],
      ["13:00", "Studio", "#9a93de"]
    ];
    for (let i = 0; i < rows.length; i++) {
      const [time, title, dot] = rows[i], y = 111 + i * 58;
      if (i === 0) box(c, x - 12, y - 25, 187, 51, 14, skin.tint);
      circle(c, x + 4, y, 5.5, dot);
      label(c, title, x + 20, y, 16, skin.ink, 580, "left");
      label(c, time, x + 164, y, 14, skin.ink, 450, "right", true);
    }
  }
  // Four connected panels share their seam coordinates. Alternating shear and
  // a paper highlight reveal the folds, then disappear when the sheet lies flat.
  function unfold(c, skin, left, t, flex) {
    if (t <= 0) return;
    if (t >= 1) { agenda(c, skin, left + 35); return; }
    const start = left + 20, width = 222 / 4;
    const scale = (480 - start) / (4 * width);
    const lift = Math.sin(t * Math.PI) * flex / 44;
    for (let i = 0; i < 4; i++) {
      const x = start + width * i * scale;
      const rise = (i % 2 ? -1 : 1) * lift;
      c.save();
      c.translate(x, -5 * rise);
      c.transform(scale, 10 * rise / width, 0, 1, 0, 0);
      c.beginPath();
      c.rect(0, -16, width, 332);
      c.clip();
      c.globalAlpha = smooth(t * 2.5);
      agenda(c, skin, 15 - i * width);
      c.globalAlpha = lift;
      c.fillStyle = i % 2
        ? ramp(c, 0, 0, width, 0, alpha(skin.deep, 0.26), alpha(skin.deep, 0.025))
        : ramp(c, 0, 0, width, 0, "#ffffffc9", alpha(skin.deep, 0.08));
      c.fillRect(0, -16, width, 332);
      c.restore();
    }
  }
  AriaMotion.views.pocket = (c, state, settings, skin, cache) => {
    backdrop(c, cache, ctx => terrain(ctx, skin));
    const { slide, bend, grip } = state;
    const t = clamp(slide);
    const x = 200 - t * 88;
    const left = 430 - slide * 192;
    const middle = 150 + (grip * 300 - 150) * Math.min(1, Math.abs(bend) * 2.2);
    const stretch = 36 + bend * settings.flex;
    // The schedule is fictional and deliberately uses a stopped clock.
    c.save();
    c.translate(x, 146);
    c.scale(1 - 0.36 * t, 1 - 0.36 * t);
    c.shadowColor = alpha(skin.deep, 0.8);
    c.shadowBlur = 4;
    c.shadowOffsetY = 1;
    label(c, "09:41", 0, -5, 74, "#fffeef", 480);
    label(c, "Tuesday, 14 May", 0, 48, 19, "#fffdee", 470);
    c.restore();
    const path = edge(left, middle, stretch);
    c.save();
    for (let i = 10; i > 0; i--) {
      c.save();
      c.translate(-i * 2.7, i * 0.65);
      c.fillStyle = alpha(skin.deep, 0.009 * (11 - i));
      c.fill(path);
      c.restore();
    }
    c.fillStyle = vertical(c, 0, 300, skin.paper, blend(skin.paper, skin.tint, 0.21));
    c.fill(path);
    c.strokeStyle = "#ffffffbc";
    c.lineWidth = 1.7;
    c.stroke(path);
    c.clip(path);
    // The folded tab conceals the schedule completely until it opens.
    unfold(c, skin, left, t, settings.flex);
    const tx = left - stretch + 25;
    c.translate(tx, middle);
    c.lineJoin = c.lineCap = "round";
    const arrow = Math.cos(Math.PI * t) * 4.5;
    line(c, arrow, -9, -arrow, 0, skin.accent, 3.7);
    line(c, -arrow, 0, arrow, 9, skin.accent, 3.7);
    c.restore();
  };
})();
