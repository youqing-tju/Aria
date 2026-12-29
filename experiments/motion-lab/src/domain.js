// This is the entire sample data model. It knows nothing about presentation.
(() => {
  "use strict";
  const defaults = { eclipse: false, keycap: false, orbit: 0, timeline: 615, bloom: true, pocket: false };
  const tasks = Object.freeze(["Write", "Read", "Plan", "Break"]);
  const wrap = index => ((index % tasks.length) + tasks.length) % tasks.length;
  const snapTime = (minutes, step) => Math.min(720, Math.max(480, Math.round(minutes / step) * step));
  const timeText = minutes => String(Math.floor(minutes / 60)).padStart(2, "0") +
    ":" + String(minutes % 60).padStart(2, "0");

  function domain(id, settings) {
    if (!Object.hasOwn(defaults, id)) throw new RangeError("Unknown control");
    function normalize(value) {
      if (id === "timeline" && Number.isFinite(value)) return snapTime(value, settings.step);
      if (id === "orbit" && Number.isInteger(value)) return wrap(value);
      if (typeof defaults[id] === "boolean" && typeof value === "boolean") return value;
      throw new TypeError("Invalid value for " + id);
    }
    let current = normalize(defaults[id]);
    return {
      get value() { return current; },
      normalize,
      set(next) {
        current = normalize(next);
        return current;
      }
    };
  }
  AriaMotion.domain = { create: domain, tasks, wrap, timeText, snapTime };
})();
