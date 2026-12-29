// Canvas helpers. Every scene uses a 480 by 300 coordinate system.
(() => {
  "use strict";
  const { mix, clamp, seeded, tau } = AriaMotion;
  const channels = new Map();
  function rgb(hex) {
    if (!channels.has(hex)) {
      const n = Number.parseInt(hex.slice(1), 16);
      channels.set(hex, [n >> 16, n >> 8 & 255, n & 255]);
    }
    return channels.get(hex);
  }
  function blend(a, b, t) {
    const x = rgb(a), y = rgb(b);
    return "rgb(" + x.map((v, i) => Math.round(mix(v, y[i], clamp(t)))).join(",") + ")";
  }
  function alpha(color, a) { return "rgba(" + rgb(color).join(",") + "," + clamp(a) + ")"; }
  function stops(gradient, colors) {
    colors.forEach((value, i) => {
      if (Array.isArray(value)) gradient.addColorStop(...value);
      else gradient.addColorStop(i / (colors.length - 1), value);
    });
    return gradient;
  }
  const ramp = (c, x0, y0, x1, y1, ...colors) =>
    stops(c.createLinearGradient(x0, y0, x1, y1), colors);
  const vertical = (c, y0, y1, ...colors) => ramp(c, 0, y0, 0, y1, ...colors);
  const radial = (c, x, y, radius, ...colors) =>
    stops(c.createRadialGradient(x, y, 0, x, y, radius), colors);

  function finish(c, fill, stroke, size = 1) {
    if (fill) { c.fillStyle = fill; c.fill(); }
    if (stroke) { c.strokeStyle = stroke; c.lineWidth = size; c.stroke(); }
  }
  function box(c, x, y, width, height, radius, fill, stroke, size) {
    c.beginPath();
    c.roundRect(x, y, width, height, radius);
    finish(c, fill, stroke, size);
  }
  function oval(c, x, y, rx, ry, fill, stroke, size, rotation = 0) {
    c.beginPath();
    c.ellipse(x, y, rx, ry, rotation, 0, tau);
    finish(c, fill, stroke, size);
  }
  const circle = (c, x, y, r, ...options) => oval(c, x, y, r, r, ...options);
  function line(c, x0, y0, x1, y1, color, width = 1) {
    c.beginPath();
    c.moveTo(x0, y0);
    c.lineTo(x1, y1);
    finish(c, null, color, width);
  }
  function label(c, text, x, y, size, color, weight = 500, align = "center", mono = false) {
    const family = mono ? '"DM Mono", Consolas, monospace' : 'Inter, "Segoe UI", Arial, sans-serif';
    c.font = weight + " " + size + "px " + family;
    c.fillStyle = color;
    c.textAlign = align;
    c.textBaseline = "middle";
    c.fillText(text, x, y);
  }
  function glow(c, x, y, r, color, opacity = 1) {
    circle(c, x, y, r, radial(c, x, y, r, alpha(color, opacity),
      [0.46, alpha(color, opacity * 0.4)], alpha(color, 0)));
  }
  function star(c, x, y, r, color) {
    c.save();
    c.translate(x, y);
    c.beginPath();
    c.moveTo(0, -r);
    for (let i = 0; i < 4; i++) {
      c.quadraticCurveTo(r * 0.09, -r * 0.09, r * 0.8, 0);
      c.rotate(Math.PI / 2);
    }
    finish(c, color);
    c.restore();
  }

  // Low-contrast paper grain is generated once and shared as a repeating tile.
  let tile;
  function grain(c, amount = 0.04) {
    if (!tile) {
      tile = document.createElement("canvas");
      tile.width = tile.height = 128;
      const ctx = tile.getContext("2d");
      const pixels = ctx.createImageData(128, 128);
      const random = seeded(240);
      for (let i = 0; i < pixels.data.length; i += 4) {
        const grey = random() < 0.5 ? 0 : 255;
        pixels.data[i] = pixels.data[i + 1] = pixels.data[i + 2] = grey;
        pixels.data[i + 3] = random() * 255;
      }
      ctx.putImageData(pixels, 0, 0);
    }
    c.save();
    c.globalAlpha *= amount;
    c.fillStyle = c.createPattern(tile, "repeat");
    c.fillRect(0, 0, 480, 300);
    c.restore();
  }
  // A static base can be reused until a resize or palette change invalidates it.
  function backdrop(c, cache, draw) {
    if (!cache.base) {
      const base = document.createElement("canvas");
      base.width = c.canvas.width;
      base.height = c.canvas.height;
      const ctx = base.getContext("2d", { alpha: false });
      ctx.scale(base.width / 480, base.height / 300);
      draw(ctx);
      cache.base = base;
    }
    c.drawImage(cache.base, 0, 0, 480, 300);
  }
  AriaMotion.paint = { blend, alpha, ramp, vertical, radial, finish, box, oval,
    circle, line, label, glow, star, grain, backdrop };
  AriaMotion.views = {};
})();
