// Nine instrument studies. Motion follows the proposed value until release.
(() => {
  "use strict";
  const { clamp, mix, smooth, tau, seeded } = AriaMotion;
  const { blend, alpha, ramp, vertical, radial, finish, box, oval, circle, line, label, glow, star, grain } =
    AriaMotion.paint;
  const { at, fade, clip, path, wire, arc, tile, bead, tick, mono, progress, axis, pull, radialInput } =
    AriaMotion.studio;
  const define = AriaMotion.studio.group("Controls", "controls");
  const { sin, cos, abs, PI } = Math;

  const dial = radialInput(240, 149);
  define(
    {
      id: "detent",
      name: "Detent dial",
      hint: "Turn to a minute stop",
      max: 11,
      initial: 2,
      jump: 3,
      format: n => (n + 1) * 5 + " min",
      signals: ["pressure"],
      channel: "Rotor",
      drag: dial,
      tap: dial,
      touch: "none",
      release: t => Math.round(t * 11) / 11,
      period: 340,
      damping: 0.64,
      colors: ["Charcoal", "Midnight"],
      knob: ["Flutes", 52, 24, 84, 4],
      action: "Follow the rim between the two lower stops. Release to snap to five-minute increments.",
      use: "Set a timer with a coarse tactile scale. A gap at the bottom separates the minimum and maximum.",
      principle:
        "An angular projection turns pointer position into a bounded fraction. Machined grooves rotate under fixed light and a separate indicator snaps to the nearest notch.",
    },
    (c, s, n, k) => {
      const angle = t => (t - 0.5) * PI * 1.5;
      const a = angle(s.phase),
        r = 83 - 3 * s.p;
      oval(c, 240, 160, 94, 91, "#00000044");
      circle(c, 240, 149, 91, k.bottom, "#ffffff38", 2);
      arc(c, 240, 149, 103, -1.25 * PI, PI / 4, alpha(k.ink, 0.18), 4);
      arc(c, 240, 149, 103, -1.25 * PI, a - PI / 2, k.a, 4);
      for (let i = 0; i <= 11; i++) {
        const z = angle(i / 11),
          on = Math.round(s.f * 11) === i;
        at(c, 240, 149, z, () => {
          line(c, 0, -114, 0, -122, on ? k.b : k.ink, on ? 4 : 1.8);
          if (on) glow(c, 0, -118, 11, k.b, 0.6);
        });
      }
      circle(c, 240, 149, r, vertical(c, 68, 232, "#e6e4df", "#62666b", "#232425"));
      for (let i = 0; i < n; i++) {
        const z = (tau * i) / n + a;
        at(c, 240, 149, z, () => line(c, 0, -r, 0, -r + 9, "#1c2025b5", 2.2));
      }
      circle(c, 240, 149, r - 9, radial(c, 214, 106, 138, "#595e63", "#363739", "#1b1c1c"), "#141618", 1.8);
      for (let i = 0; i < 9; i++) circle(c, 240, 149, r - 12 - i * 2, null, "#ffffff0c", 0.8);
      at(c, 240, 149, a, () => {
        line(c, 0, -r + 15, 0, -r + 37, k.a, 5);
        glow(c, 0, -r + 17, 14, k.a, 0.42);
      });
      mono(c, String((1 + Math.round(s.f * 11)) * 5).padStart(2, "0"), 240, 143, 32, k.ink);
      mono(c, "MIN", 240, 170, 11, alpha(k.ink, 0.77));
      mono(c, "05", 173, 253, 13, k.ink);
      mono(c, "60", 307, 253, 13, k.ink);
    }
  );

  const thread = axis(62, 418);
  define(
    {
      id: "silk",
      name: "Silk slider",
      hint: "Pluck a tensioned thread",
      max: 100,
      initial: 32,
      jump: 31,
      format: n => n + "%",
      signals: ["follower", "pressure"],
      channel: "Thread position",
      drag: thread,
      tap: thread,
      period: 420,
      follow: 0.56,
      trail: 0.43,
      colors: ["Lagoon", "Petal"],
      knob: ["Lift", 44, 8, 64, 2, " px"],
      action: "Press and drag across the string. Release to let the tension decay while retaining the percentage.",
      use: "Adjust transparency without obscuring the current value under a finger.",
      principle:
        "Two cubic spans meet at the thumb. Drag pressure lifts the knot and the difference between two springs launches a short transverse wave.",
    },
    (c, s, lift, k) => {
      const x = 62 + 356 * s.f;
      const wave = clamp((s.phase - s.tail) * 4, -1, 1);
      const y = 164 - lift * s.p - 22 * wave;
      for (let j = 0; j < 21; j++) {
        const u = 62 + j * 17.8;
        line(c, u, 198, u, j % 5 ? 203 : 213, alpha(k.ink, j % 5 ? 0.24 : 0.57), 1.8);
      }
      for (let i = 3; i >= 0; i--) {
        const v = 164 + 3 * i;
        const end = y + 3 * i;
        const z = wave * (1 - i * 0.23) * 24;
        const color = i ? alpha(k.a, 0.46 - i * 0.08) : k.a;
        wire(
          c,
          [
            [62, v],
            [mix(62, x, 0.44), v + z, mix(62, x, 0.67), end - z, x, end],
          ],
          color,
          i ? 2 : 5
        );
        wire(
          c,
          [
            [x, end],
            [mix(x, 418, 0.32), end + z, mix(x, 418, 0.6), v - z, 418, v],
          ],
          i ? alpha(k.ink, 0.08) : k.ink,
          i ? 2 : 3
        );
      }
      for (const u of [62, 418]) circle(c, u, 166, 6, k.ink, k.paper, 2);
      bead(c, x, y, 14 + s.p * 2, k.a);
      const by = Math.min(97, y - 49);
      line(c, x, by + 17, x, y - 17, alpha(k.ink, 0.45), 1.5);
      tile(c, x - 40, by - 19, 80, 38, 19, k.paper, 0.8);
      mono(c, Math.round(s.f * 100) + "%", x, by, 17, k.ink);
      mono(c, "0", 62, 232, 13, k.ink);
      mono(c, "100", 418, 232, 13, k.ink);
    }
  );

  define(
    {
      id: "elastic",
      name: "Elastic scrub",
      hint: "Stretch to change gain",
      max: 200,
      initial: 100,
      jump: 37,
      signals: ["follower", "pressure"],
      channel: "Signed offset",
      format: n => (n > 100 ? "+" : "") + (n - 100) + " ms",
      touch: "none",
      drag: (p, start, opt) => start + p.dx / (302 + Math.max(0, -p.dy) * opt.detail),
      period: 400,
      follow: 0.58,
      trail: 0.53,
      colors: ["Linen", "Iris"],
      knob: ["Fine gain", 9, 1, 16, 1, "×"],
      action:
        "Drag horizontally from any point. Move upward to divide the change by a larger factor. Tap to step forward.",
      use: "Align a cue by milliseconds without forcing a large pointer movement for every fine correction.",
      principle:
        "Vertical distance continuously adjusts the denominator of a relative horizontal delta. A fan of elastic graduations connects the slower ghost cursor to the current reading.",
    },
    (c, s, gain, k) => {
      const x = 67 + s.f * 346,
        lag = 67 + 346 * s.lag;
      const value = Math.round(200 * s.f) - 100;
      tile(c, 42, 60, 396, 181, 22, k.paper);
      mono(c, "OFFSET", 68, 89, 13, k.ink, "left");
      mono(c, (value > 0 ? "+" : "") + value + " ms", 408, 89, 21, k.ink, "right");
      line(c, 67, 112, 413, 112, alpha(k.ink, 0.13));
      box(c, 67, 179, 346, 8, 4, k.bottom);
      const start = 240 + (lag - x) * 0.22;
      const bend = 10 + gain * 1.6;
      for (let i = 0; i <= 24; i++) {
        const t = i / 24,
          q = mix(start, x, t);
        const y = 182 - (sin(t * PI) * (bend + s.p * 14) + 6) * clamp(abs(x - start) / 36 + 0.2 * s.p);
        line(c, q, y, q, 193, alpha(k.a, 0.22 + 0.74 * t), 2.2);
      }
      for (let i = 0; i <= 20; i++) {
        const u = 67 + i * 17.3;
        line(c, u, 200, u, 200 + (i % 5 ? 5 : 13), alpha(k.ink, 0.56), 1.5);
      }
      line(c, 240, 133, 240, 197, alpha(k.ink, 0.3), 2);
      box(c, x - 8, 134, 16, 68, 8, k.a);
      box(c, x - 2, 150, 4, 34, 2, k.paper);
      if (s.p > 0)
        fade(c, s.p, () =>
          wire(
            c,
            [
              [x - 6, 127],
              [x, 121],
              [x + 6, 127],
            ],
            k.a,
            2.4
          )
        );
    }
  );

  define(
    {
      id: "carry",
      name: "Carry counter",
      hint: "Roll a digit wheel",
      max: 30,
      initial: 8,
      jump: 3,
      format: n => String(n + 90).padStart(3, "0") + " pages",
      channel: "Page wheel",
      period: 580,
      damping: 0.97,
      touch: "none",
      drag: (p, start, opt, v, down) => start - (p.dy * (down.x < 238 ? 10 : 1)) / 960,
      colors: ["Charcoal", "Harbor"],
      knob: ["Carry window", 64, 20, 94, 2, "%"],
      action:
        "Roll the right drum vertically for small changes. Roll the left side for larger changes. Try crossing page 100.",
      use: "Adjust a page goal while keeping an unambiguous place value at every carry.",
      principle:
        "The units wheel is continuous. Each higher drum stays still until the preceding one enters its carry window, including the reverse journey.",
    },
    (c, s, amount, k) => {
      const value = 90 + s.f * 30;
      tile(c, 60, 62, 360, 176, 22, k.bottom, 1.9);
      for (let i = 0; i < 3; i++) {
        const x = 97 + 97 * i,
          scale = 10 ** (2 - i);
        const part = value / scale,
          base = Math.floor(part);
        const t = i === 2 ? part - base : progress(part - base, 1 - amount / 100 / scale, 1);
        box(c, x - 3, 82, 92, 118, 12, "#080d11", alpha(k.ink, 0.25));
        clip(c, x, 87, 86, 108, 9, () => {
          box(c, x, 87, 86, 108, 0, k.paper);
          for (let j = -1; j <= 2; j++) {
            const d = j - t,
              y = 141 + d * 85;
            at(
              c,
              x + 43,
              y,
              0,
              () => mono(c, String((base + j + 10) % 10), 0, 2, 72, k.ink),
              1,
              1 - 0.3 * clamp(abs(d))
            );
          }
          box(c, x, 87, 86, 108, 0, vertical(c, 87, 195, "#010309b5", "#ffffff1c", "#ffffff00", "#06081aab"));
        });
        line(c, x, 142, x + 86, 142, alpha(k.bottom, 0.35));
      }
      for (const x of [79, 401]) line(c, x - 4, 141, x + 4, 141, k.a, 3);
      mono(c, "PAGE GOAL", 240, 219, 12, k.ink);
    }
  );

  const spectrum = axis(80, 400);
  const bands = ["#fc7068", "#ffa955", "#ffe085", "#71e1a5", "#50d8f7", "#9990fe", "#f1a3e1"];
  define(
    {
      id: "prism",
      name: "Prism picker",
      hint: "Sample a beam of light",
      states: ["Coral", "Amber", "Butter", "Mint", "Pool", "Iris", "Orchid"],
      initial: 1,
      jump: 2,
      drag: spectrum,
      tap: spectrum,
      period: 540,
      signals: ["pressure"],
      channel: "Refraction stop",
      colors: ["Midnight", "Mulberry"],
      knob: ["Beam width", 12, 6, 24, 1, " px"],
      action:
        "Drag across the spectrum. A beam selects a discrete swatch on release. The selected color code stays visible.",
      use: "Choose a highlight color by moving through a continuous rainbow and snapping to a small accessible set of names.",
      principle:
        "A clipped triangular facet splits one incoming ray into seven. The closest outgoing ray thickens while a floating color sample follows the drag.",
    },
    (c, s, width, k) => {
      const u = s.f * 6,
        index = Math.round(u),
        x = 80 + s.f * 320;
      const rgb = blend(bands[Math.floor(u)], bands[Math.ceil(u)], u % 1);
      line(c, 0, 44, 220, 88, k.ink, 4);
      glow(c, 202, 83, 49, k.ink, 0.32);
      for (let i = 0; i < 7; i++) {
        const a = 1 - smooth(abs(u - i)),
          z = 80 + (320 * i) / 6;
        line(c, 235 + i * 2, 107, z, 208, alpha(bands[i], 0.37 + 0.63 * a), 3 + width * a);
        circle(c, z, 208, 5 + 3 * a, bands[i]);
        glow(c, z, 208, 44, bands[i], 0.12 + a * 0.47);
      }
      path(
        c,
        [
          [240, 36],
          [180, 126],
          [300, 126],
        ],
        ramp(c, 190, 65, 282, 120, "#ffffffc0", "#ffffff12", "#ffffff77"),
        k.ink,
        1.5
      );
      path(
        c,
        [
          [240, 36],
          [240, 106],
          [180, 126],
        ],
        "#ffffff2f"
      );
      path(
        c,
        [
          [180, 126],
          [240, 106],
          [300, 126],
        ],
        "#0717335e"
      );
      circle(c, x, 208, 16 + s.p * 3, rgb, k.ink, 2.5);
      box(c, x - 54, 237, 108, 32, 16, k.bottom, alpha(k.ink, 0.4));
      mono(c, bands[index].toUpperCase(), x, 253, 15, k.ink);
    }
  );

  const span = p => clamp((abs(p.x - 240) - 32) / 130);
  define(
    {
      id: "bracket",
      name: "Twin brackets",
      hint: "Resize a quiet window",
      max: 10,
      initial: 2,
      jump: 4,
      format: n => "±" + (n + 1) * 5 + " min",
      drag: span,
      tap: span,
      period: 500,
      channel: "Window radius",
      colors: ["Sky", "Moss"],
      knob: ["Fade margin", 20, 4, 36, 2, " px"],
      action:
        "Pull either handle away from the center. The opposite one mirrors it. Release to set a symmetric quiet window around noon.",
      use: "Reserve equal setup and recovery time without moving a scheduled event.",
      principle:
        "A single unsigned radius controls two handles. The center stays fixed. Signal bars inside the window attenuate smoothly as a boundary passes them.",
    },
    (c, s, falloff, k) => {
      const w = 32 + 130 * s.f;
      const rng = seeded(47);
      tile(c, 35, 52, 410, 196, 18, k.paper, 1.3);
      box(c, 240 - w, 87, 2 * w, 128, 10, alpha(k.a, 0.12));
      for (let i = 0; i < 75; i++) {
        const x = 55 + 5 * i;
        const q = progress(abs(x - 240) - w, -falloff, falloff);
        const height = 4 + rng() * 39 * (q * 0.83 + 0.17);
        line(c, x, 154 - height, x, 154 + height, blend(k.a, k.ink, q), 2.8);
      }
      for (const j of [-1, 1]) {
        at(
          c,
          240 + j * w,
          154,
          0,
          () => {
            wire(
              c,
              [
                [-11, -56],
                [0, -56],
                [0, 56],
                [-11, 56],
              ],
              k.a,
              3
            );
            box(c, -7, -20, 14, 40, 7, k.a);
            line(c, 0, -9, 0, 9, k.paper, 2);
          },
          j,
          1
        );
      }
      box(c, 195, 65, 90, 30, 15, k.a);
      mono(c, "±" + (Math.round(s.f * 10) + 1) * 5 + " min", 240, 80, 14, k.paper);
      mono(c, "12:00", 240, 230, 13, k.ink);
      mono(c, "11", 58, 230, 12, k.ink);
      mono(c, "13", 422, 230, 12, k.ink);
      line(c, 240, 111, 240, 198, alpha(k.a, 0.73), 1.5);
    }
  );

  const bend = axis(222, 68, "y");
  define(
    {
      id: "curve",
      name: "Curve handle",
      hint: "Bend a timing curve",
      max: 100,
      initial: 18,
      jump: 47,
      format: n => "Handle " + n + "%",
      drag: bend,
      tap: bend,
      touch: "none",
      signals: ["follower", "pressure"],
      channel: "Control ordinate",
      period: 480,
      colors: ["Midnight", "Cobalt"],
      knob: ["Sample points", 18, 8, 36, 2],
      action:
        "Slide vertically to move the first control point. Compare distances between equal-time samples along the lower track.",
      use: "Tune the acceleration of an interaction while reading the effect of the curve directly.",
      principle:
        "A cubic with fixed linear time samples maps time to position. The lower row projects each sample into distance, so tight clusters show slower motion.",
    },
    (c, s, n, k) => {
      const y = 222 - 154 * s.f,
        sample = t => 3 * (1 - t) ** 2 * t * s.f + 3 * (1 - t) * t * t * 0.83 + t ** 3;
      for (let i = 0; i <= 8; i++) line(c, 68 + 43 * i, 68, 68 + 43 * i, 222, alpha(k.ink, 0.1));
      for (let i = 0; i <= 4; i++) line(c, 68, 68 + 38.5 * i, 412, 68 + 38.5 * i, alpha(k.ink, 0.1));
      line(c, 68, 222, 412, 68, alpha(k.ink, 0.22), 1.5);
      line(c, 68, 222, 182.67, y, k.b, 1.8);
      line(c, 297.33, 94, 412, 68, k.d, 1.8);
      circle(c, 297.33, 94, 4, k.d);
      circle(c, 182.67, y, 10 + 3 * s.p, k.b, k.bottom, 2.5);
      wire(
        c,
        [
          [68, 222],
          [182.67, y, 297.33, 94, 412, 68],
        ],
        k.a,
        4
      );
      for (let i = 0; i <= n; i++) {
        const t = i / n,
          value = sample(t);
        circle(c, 68 + t * 344, 222 - 154 * value, 2.6, k.ink);
        circle(c, 68 + 344 * value, 250, 3.2, k.d);
      }
      const t = clamp(0.5 + (s.f - s.lag));
      const x = 68 + 344 * t,
        v = 222 - 154 * sample(t);
      glow(c, x, v, 27, k.b, 0.52);
      circle(c, x, v, 7, k.b, k.ink, 2);
      mono(c, "TIME   /   TRAVEL", 68, 42, 12, k.ink, "left");
      mono(c, s.f.toFixed(2), 412, 42, 14, k.b, "right");
    }
  );

  const slot = p => (Math.round(clamp((p.x - 116) / 248) * 2) + 3 * Math.round(clamp((p.y - 78) / 144) * 2)) / 8;
  define(
    {
      id: "anchor",
      name: "Anchor grid",
      hint: "Snap a widget into place",
      states: [
        "Top left",
        "Top center",
        "Top right",
        "Middle left",
        "Center",
        "Middle right",
        "Lower left",
        "Lower center",
        "Lower right",
      ],
      initial: 4,
      jump: 3,
      signals: ["pressure"],
      channel: "Anchor index",
      drag: slot,
      tap: slot,
      touch: "none",
      position: n => [n % 3, Math.floor(n / 3)],
      period: 420,
      damping: 0.76,
      colors: ["Iris", "Lagoon"],
      knob: ["Corner inset", 22, 12, 32, 2, " px"],
      action: "Pick any of the nine locations. Drag diagonally to try another position before release.",
      use: "Preview a desktop anchor while keeping the real widget at its current position.",
      principle:
        "The selected index projects into two independent springs. Dashed guides follow the nearest destination. The moving window can cut across the grid without touring intermediate cells.",
    },
    (c, s, inset, k) => {
      const x = 240 + (s.u - 1) * (146 - inset),
        y = 150 + (s.v - 1) * (94 - inset);
      tile(c, 45, 27, 390, 246, 21, k.paper, 1.2);
      clip(c, 55, 37, 370, 226, 14, () => {
        box(c, 55, 37, 370, 226, 0, vertical(c, 37, 263, k.top, k.bottom));
        circle(c, 374, 95, 73, alpha(k.paper, 0.39));
        path(
          c,
          [
            [50, 216],
            [123, 168, 141, 125, 196, 154],
            [230, 166, 247, 197, 292, 166],
            [394, 98, 447, 151],
            [440, 275],
            [50, 275],
          ],
          alpha(k.a, 0.24)
        );
        path(
          c,
          [
            [50, 135],
            [149, 181, 162, 226, 257, 190],
            [357, 149, 394, 183, 430, 195],
            [430, 271],
            [50, 271],
          ],
          alpha(k.a, 0.36)
        );
        const dest = Math.round(s.f * 8);
        c.setLineDash([4, 6]);
        const dx = 240 + ((dest % 3) - 1) * (146 - inset),
          dy = 150 + (Math.floor(dest / 3) - 1) * (94 - inset);
        line(c, dx, 37, dx, 263, alpha(k.ink, 0.39));
        line(c, 55, dy, 425, dy, alpha(k.ink, 0.39));
        c.setLineDash([]);
        for (let i = -1; i < 2; i++)
          for (let j = -1; j < 2; j++) {
            circle(c, 240 + i * (146 - inset), 150 + j * (94 - inset), 4, k.paper, k.ink, 1.3);
          }
        at(
          c,
          x,
          y,
          0.035 * clamp(s.speed, -1, 1),
          () => {
            tile(c, -40, -24, 80, 48, 12, k.paper, 1.6);
            bead(c, -21, 0, 11, k.a);
            box(c, -2, -9, 31, 6, 3, k.ink);
            box(c, -2, 4, 22, 5, 2, k.bottom);
          },
          1 - 0.05 * s.p
        );
      });
    }
  );

  const names = ["Sky", "Sketch", "Studio", "Steps", "Walk", "Plan", "Tea", "Read"];
  const query = ["", "S", "SK", "SKY"];
  define(
    {
      id: "constellation",
      name: "Constellation search",
      hint: "Type S, K, Y or tap",
      states: ["All 8", "S · 4 matches", "SK · 2 matches", "SKY · 1 match"],
      channel: "Query length",
      period: 520,
      colors: ["Harbor", "Mulberry"],
      knob: ["Orbit radius", 139, 106, 158, 1, " px"],
      shortcut: (key, n) =>
        key === "Backspace" ? Math.max(n - 1, 0) : key.length === 1 && key.toUpperCase() === "SKY"[n] ? n + 1 : null,
      action:
        "Focus the preview and type S, K, Y in order. Backspace widens the search. Tap to cycle the sample prefixes.",
      use: "Preview narrowing a tiny note collection. The sample keyboard vocabulary is limited to SKY.",
      principle:
        "Each label keeps its identity. A prefix predicate determines the surviving nodes. Interpolated layouts pull them toward the middle and park rejected nodes at the edge.",
    },
    (c, s, radius, k) => {
      const q = 3 * s.f,
        lo = Math.floor(q),
        hi = Math.ceil(q);
      box(c, 100, 22, 280, 43, 22, alpha(k.ink, 0.12), alpha(k.ink, 0.34));
      circle(c, 126, 41, 8, null, k.ink, 2);
      line(c, 132, 47, 138, 53, k.ink, 2);
      label(c, query[s.value] || "Find a note", 152, 44, 16, k.ink, 500, "left");
      mono(c, String(8 >> s.value), 354, 44, 15, k.d);
      function pose(i, n) {
        const present = names[i].toUpperCase().startsWith(query[n]);
        const total = 8 >> n,
          angle = (PI * 2 * i) / total - PI / 2 + 0.36;
        if (!present) return [240 + 198 * cos(i * 2.4), 169 + 94 * sin(i * 2.4), 0];
        if (total === 1) return [240, 174, 1];
        if (total === 2) return [155 + i * 170, 175, 1];
        return [240 + cos(angle) * radius, 179 + sin(angle) * 80, 1];
      }
      const points = names.map((name, i) => {
        const a = pose(i, lo),
          b = pose(i, hi);
        return a.map((v, j) => mix(v, b[j], q - lo));
      });
      for (let i = 0; i < 8; i++) {
        const [x, y, w] = points[i],
          [u, v, z] = points[(i + 1) % 8];
        line(c, x, y, u, v, alpha(k.d, 0.3 * w * z), 1.3);
      }
      points.forEach(([x, y, w], i) => {
        glow(c, x, y, 37, k.a, w * 0.27);
        star(c, x, y, 3 + 7 * w, k.d);
        fade(c, w, () => {
          box(c, x - 30, y + 10, 60, 21, 10, alpha(k.bottom, 0.82));
          label(c, names[i], x, y + 21, 13, k.ink, 550);
        });
      });
    }
  );
})();
