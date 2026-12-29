// Descriptions and adjustable ranges form the gallery's small plug-in manifest.
(() => {
  "use strict";
  const parameter = (label, initial, min, max, step, unit = "") =>
    ({ label, initial, min, max, step, unit });
  const damping = initial => parameter("Damping", initial, 50, 100, 1, "%");
  const period = initial => parameter("Spring period", initial, 280, 1000, 20, " ms");
  const source = (label, url) => ({ label, url });
  AriaMotion.catalog = [
    {
      id: "eclipse", name: "Eclipse switch", hint: "Tap or drag the moon",
      label: "Night landscape", role: "switch",
      status: s => s.night ? "Night" : "Day", checked: s => s.night,
      action: "Drag sideways or tap to change the light. Left selects day and right selects night.",
      use: "A local preview for a theme picker. Confirm the theme only on release.",
      principle: "One phase moves the moon, masks the sun and changes the light on three ridges. The area of the overlapping discs controls the final dimming. The last sliver of sun lights the rim before the stars take over. Grabbing the moon again interrupts the spring at its current position.",
      parameters: { period: period(560), glow: parameter("Corona", 72, 0, 100, 1, "%") },
      sources: [
        source("Sergi Zal · Dark / light toggle", "https://x.com/sergizal/status/2137166712927592644"),
        source("Apoorv Darshan · Eclipse Toggle", "https://apoorvdarshan.com/projects/eclipse-toggle")
      ]
    },
    {
      id: "keycap", name: "Focus key", hint: "Press and release",
      label: "Focus mode", role: "button",
      status: s => s.running ? "Focusing" : "Ready", checked: s => s.running,
      action: "Move near the key, then press and hold. Release outside to cancel. Space and Enter also work.",
      use: "A focus session control. Only the press state is simulated here. No timer runs.",
      principle: "The pointer attracts the cap while its hit area stays still. Pressure reduces the gap to the base, shifts the shadow and compresses the highlight. A separate spring reshapes the play symbol when the mode changes.",
      parameters: { pull: parameter("Magnetic pull", 9, 0, 16, 1, " px"), damping: damping(72) },
      sources: [
        source("Olivier Larose · Magnetic Button", "https://blog.olivierlarose.com/tutorials/magnetic-button"),
        source("Josh Comeau · 3D Button", "https://www.joshwcomeau.com/animation/3d-button/")
      ]
    },
    {
      id: "orbit", name: "Task orbit", hint: "Pick a bubble or swipe",
      label: "Choose a focus task", role: "button",
      status: s => s.selected,
      action: "Choose a satellite, drag the orbit horizontally, or use the arrow keys. Tap the front bubble to cycle.",
      use: "Bring a short list of activities into focus while keeping the neighbors visible.",
      principle: "Four tasks share one angular coordinate. Apparent depth sets size and paint order. A short projected release chooses the nearest slot. A fixed track avoids a collision simulation or any motion at rest.",
      parameters: { spread: parameter("Orbit radius", 132, 116, 158, 1, " px"), damping: damping(78) },
      sources: [
        source("Rauno Freiberg · Interaction design", "https://rauno.me/craft/interaction-design"),
        source("D3 · Collision constraints", "https://github.com/d3/d3/blob/main/docs/d3-force/collide.md")
      ]
    },
    {
      id: "timeline", name: "Time lens", hint: "Drag to scrub time",
      label: "Schedule time", role: "slider",
      status: s => AriaMotion.models.timeText(s.minutes),
      action: "Drag along the ruler. Slide upward while dragging for fine control. Arrows step, Page Up and Page Down jump an hour, Home and End reach the limits.",
      use: "Retiming a task on a crowded morning schedule. The outer hours stay fixed.",
      principle: "The ruler expands around a fixed point on each side of the cursor. The time under your hand stays linear while nearby ticks separate. Lifting the pointer changes travel per minute. The proposed start time snaps when released.",
      parameters: { zoom: parameter("Magnification", 2, 0, 4, 0.25), step: parameter("Snap interval", 5, 5, 15, 5, " min") },
      sources: [
        source("Mike Bostock · Fisheye distortion", "https://bost.ocks.org/mike/fisheye/"),
        source("WAI · Slider interaction", "https://www.w3.org/WAI/ARIA/apg/patterns/slider/")
      ]
    },
    {
      id: "bloom", name: "Pixel bloom", hint: "Tap to bloom or undo",
      label: "Task completed", role: "button",
      status: s => s.done ? "Complete" : "Reopened", checked: s => s.done,
      action: "Tap to reopen or complete the task. Tap again mid-flight to reverse every pixel. Space and Enter also work.",
      use: "An optional reward after completing a milestone. The flower keeps the result visible.",
      principle: "Each pixel has a permanent address and a seeded route from a bud to its petal. The entire field follows one reversible spring. Scatter peaks between the two states. Both endpoints are still.",
      parameters: { period: period(700), scatter: parameter("Scatter", 68, 0, 100, 1, "%") },
      sources: [
        source("Luis Gonçalves · Particle effects", "https://tympanus.net/codrops/2018/04/25/particle-effects-for-buttons/")
      ]
    },
    {
      id: "pocket", name: "Edge pocket", hint: "Pull from the right",
      label: "Agenda pocket", role: "button", attribute: "aria-expanded",
      status: s => s.open ? "Open" : "Tucked", checked: s => s.open,
      action: "Pull left to reveal the agenda or flick right to tuck it away. Tap or use left and right arrows as an alternative.",
      use: "Peek at a schedule from a docked widget. The sample agenda shows Sketches at 10:00, Walk at 11:30 and Studio at 13:00.",
      principle: "The lip bends under the finger. Four connected strips shear in alternating directions, then lie flat. A rubber band limits overtravel. Release velocity and distance jointly choose a resting position, so a short flick can finish the gesture.",
      parameters: { flex: parameter("Edge flex", 28, 0, 44, 1, " px"), damping: damping(77) },
      sources: [
        source("Emil Kowalski · Building a drawer", "https://emilkowal.ski/ui/building-a-drawer-component"),
        source("Vaul · Drawer component", "https://github.com/emilkowalski/vaul")
      ]
    }
  ];
})();
