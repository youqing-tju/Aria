// A temporary, bounded recording of model snapshots while the inspector is open.
// Repaint into a separate canvas so scrubbing cannot send a second command.
(() => {
  "use strict";
  const { skins, views } = AriaMotion;
  const $ = selector => document.querySelector(selector);
  const channels = {
    eclipse: ["Moon travel", "phase"],
    keycap: ["Key pressure", "press"],
    orbit: ["Orbit position", "turn"],
    timeline: ["Time cursor", "cursor"],
    bloom: ["Growth", "growth"],
    pocket: ["Panel travel", "slide"]
  };
  AriaMotion.inspectorTrace = function inspectorTrace() {
    const chart = $("#trace-curve"), dot = $("#probe"), scrub = $("#scrub"), still = $("#still");
    let study, field, recording = false, cache = {};
    let frames = [], revision = 0, drawn = -1;
    function live() {
      still.hidden = $("#still-badge").hidden = $("#live").hidden = true;
    }
    function capture(time, state, active) {
      if (!recording && !active) return;
      if (!recording) {
        live();
        frames = [];
        scrub.disabled = true;
      }
      frames.push({ time, state });
      if (frames.length > 240) frames.shift();
      revision++;
      recording = active;
    }
    function locate() {
      const index = Number(scrub.value);
      const frame = frames[index];
      const info = (index + 1) + "/" + frames.length + " · " + Math.round(frame.time - frames[0].time) + " ms";
      $("#frame-info").textContent = info;
      scrub.setAttribute("aria-valuetext", info);
      dot.setAttribute("cx", frame.x);
      dot.setAttribute("cy", frame.y);
    }
    function display() {
      if (drawn === revision) return;
      drawn = revision;
      const ready = frames.length > 1;
      $("#no-trace").textContent = AriaMotion.policy.reduced
        ? "Reduced motion skips the transition. You can still record a direct drag."
        : "Try a gesture or press Try it to capture a motion trace.";
      $("#no-trace").hidden = ready;
      $("#scrub-controls").hidden = !ready;
      dot.setAttribute("visibility", ready ? "visible" : "hidden");
      if (!ready) {
        chart.removeAttribute("d");
        return;
      }
      const values = frames.map(frame => frame.state[field]);
      const min = Math.min(...values), max = Math.max(...values);
      const first = frames[0].time, duration = Math.max(1, frames.at(-1).time - first);
      const path = frames.map((frame, i) => {
        frame.x = 8 + 264 * (frame.time - first) / duration;
        frame.y = min === max ? 57.5 : 103 - 91 * (values[i] - min) / (max - min);
        return (i ? "L" : "M") + frame.x.toFixed(1) + " " + frame.y.toFixed(1);
      });
      chart.setAttribute("d", path.join(""));
      scrub.disabled = recording;
      scrub.max = frames.length - 1;
      scrub.value = frames.length - 1;
      locate();
    }
    function reset() {
      live();
      cache = {};
      frames = [];
      recording = false;
      revision++;
      display();
    }
    scrub.addEventListener("input", () => {
      if (recording || !frames.length) return;
      const source = study.surface.firstElementChild;
      if (still.width !== source.width || still.height !== source.height) {
        still.width = source.width;
        still.height = source.height;
        cache = {};
      }
      const c = still.getContext("2d", { alpha: false });
      c.save();
      c.setTransform(still.width / 480, 0, 0, still.height / 300, 0, 0);
      const { id, parameters, skin } = study.control.config();
      views[id](c, frames[+scrub.value].state, parameters, skins[id][skin], cache);
      c.restore();
      locate();
      still.hidden = $("#still-badge").hidden = $("#live").hidden = false;
    });
    $("#live").addEventListener("click", live);
    return {
      capture, live, reset, display,
      attach(next) {
        study = next;
        const [name, key] = channels[study.spec.id] ?? [study.spec.channel, "phase"];
        field = key;
        $("#channel").textContent = name;
        reset();
      }
    };
  };
})();
