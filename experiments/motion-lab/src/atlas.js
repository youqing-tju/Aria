// Optional still previews. One reusable buffer, no live controls and no polling.
(() => {
  "use strict";
  const A = AriaMotion;
  const after = new Set([
    "seal", "zip", "cord", "ticket", "heart", "elastic", "hero", "fan", "concertina",
    "cohort", "receipt", "cascade", "archive", "echo", "finish", "carbon", "medal",
    "cable", "lift", "packing", "pathfinder", "loom", "nap", "mosaic", "lantern",
    "wiper", "steep", "plotter", "whale"
  ]);
  const moving = new Set([
    "eclipse", "bloom", "pocket", "membrane", "handoff", "peel", "compare", "lasso",
    "beacon", "download", "globe", "bounce", "courier", "weather"
  ]);

  function still(c, spec, pose) {
    const settings = Object.fromEntries(Object.entries(spec.parameters).map(([k, opt]) => [k, opt.initial]));
    const model = A.models.create(spec.id, settings);
    model.tune();
    if (pose === "highlights") {
      pose = moving.has(spec.id) ? "middle" : after.has(spec.id) ? "after" : "before";
    }
    if (pose !== "before") {
      model.activate();
      if (pose === "after") model.advance(0, true);
      else {
        const seconds = (settings.period || 480) * 0.000245;
        for (let i = 0; i < 16; i++) model.advance(seconds / 16, false);
      }
    }
    c.save();
    c.scale(c.canvas.width / 480, c.canvas.height / 300);
    A.views[spec.id](c, model.state(), settings, Object.values(A.skins[spec.id])[0], { still: true });
    c.restore();
  }

  A.atlas = function atlas() {
    let buffer, frame = null, paused = false, away = false;
    const pending = new Set(), tracked = new Map();
    function start() {
      if (frame === null && !paused && !away && !document.hidden && pending.size) frame = requestAnimationFrame(draw);
    }
    function stop() {
      if (frame !== null) cancelAnimationFrame(frame);
      frame = null;
    }
    function draw() {
      frame = null;
      if (paused || away || document.hidden || !pending.size) return;
      if (!buffer) {
        buffer = document.createElement("canvas");
        buffer.width = 328;
        buffer.height = 205;
      }
      const c = buffer.getContext("2d", { alpha: false });
      const begin = performance.now();
      let count = 0;
      for (const image of pending) {
        const { spec, pose } = tracked.get(image);
        pending.delete(image);
        tracked.delete(image);
        observer.unobserve(image);
        still(c, spec, pose);
        image.src = buffer.toDataURL("image/jpeg", 0.87);
        if (++count === 3 || performance.now() - begin > 5) break;
      }
      start();
    }
    const observer = new IntersectionObserver(entries => {
      for (const { target, isIntersecting } of entries) {
        if (!tracked.has(target)) continue;
        if (isIntersecting) pending.add(target);
        else pending.delete(target);
      }
      start();
    }, { rootMargin: "160px" });
    document.addEventListener("visibilitychange", () => document.hidden ? stop() : start());
    window.addEventListener("pagehide", () => { away = true; stop(); });
    window.addEventListener("pageshow", () => { away = false; start(); });
    return {
      attach(slot, spec, pose) {
        const image = document.createElement("img");
        image.alt = "";
        image.width = 328;
        image.height = 205;
        image.decoding = "async";
        slot.replaceChildren(image);
        tracked.set(image, { spec, pose });
        observer.observe(image);
      },
      pause(value) { paused = Boolean(value); if (paused) stop(); else start(); },
      clear() {
        observer.disconnect();
        tracked.clear();
        pending.clear();
        stop();
        buffer = null;
      }
    };
  };
})();
