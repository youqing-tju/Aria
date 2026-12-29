// Experiments combining input geometry with optical, kinetic and illustrative feedback.
(() => {
  "use strict";
  const { clamp, mix, smooth, tau, seeded } = AriaMotion;
  const { blend, alpha, ramp, vertical, radial, finish, box, oval, circle, line, label, glow, star, grain } =
    AriaMotion.paint;
  const { at, fade, clip, path, wire, arc, tile, bead, tick, mono, progress, axis, pull, radialInput } =
    AriaMotion.studio;
  const define = AriaMotion.studio.group("Playground", "playground");
  const { sin, cos, abs, PI } = Math;

  const turn = radialInput(240, 150, 0.94);
  define(
    {
      id: "kaleidoscope",
      name: "Glass kaleidoscope",
      hint: "Turn the crystal",
      max: 32,
      initial: 6,
      jump: 14,
      format: n => "Facet " + (n + 1),
      channel: "Crystal angle",
      drag: turn,
      tap: turn,
      touch: "none",
      colors: ["Midnight", "Harbor"],
      knob: ["Mirrors", 8, 5, 12],
      period: 760,
      damping: 0.89,
      action:
        "Trace a circle around the center. The gap at the bottom separates the last and first facet. Adjust the mirror count to test other symmetries.",
      use: "Select a procedural medallion for a profile or focus theme.",
      principle:
        "A single triangular mirror cell clips rotating polygons. Each successive cell reverses handedness. A slow inner fragment shifts the symmetry as the outer glass turns.",
    },
    (c, s, n, k) => {
      const a = PI / n,
        r = 112,
        phase = s.f * PI * 1.6;
      glow(c, 240, 150, 180, k.a, 0.33);
      circle(c, 240, 150, 126, k.bottom, k.ink, 1.6);
      circle(c, 240, 150, 119, k.paper, k.a, 3);
      c.save();
      circle(c, 240, 150, r);
      c.clip();
      for (let i = 0; i < 2 * n; i++)
        at(
          c,
          240,
          150,
          a * (i + (i % 2)),
          () => {
            path(
              c,
              [
                [0, 0],
                [143, 0],
                [143 * cos(a), 143 * sin(a)],
              ],
              k.bottom
            );
            c.clip();
            for (let j = 0; j < 6; j++) {
              const x = 17 + 16 * j + cos(phase + j * 0.8) * 12;
              const y = 13 + sin(phase * 0.9 + j) * 7;
              at(c, x, y, phase * (j % 2 ? 1 : -1) + j * 0.47, () => {
                const col = [k.a, k.d, k.ink, k.b, k.a, k.d][j];
                path(
                  c,
                  [
                    [0, -32],
                    [13, 3],
                    [-3, 24],
                    [-16, 4],
                  ],
                  alpha(col, 0.83),
                  alpha(k.ink, 0.67),
                  0.85
                );
                path(
                  c,
                  [
                    [0, -32],
                    [13, 3],
                    [-3, 24],
                  ],
                  alpha(k.bottom, 0.28)
                );
              });
            }
            line(c, 0, 0, r, 0, alpha(k.ink, 0.41), 1);
          },
          1,
          i % 2 ? -1 : 1
        );
      c.restore();
      star(c, 240, 150, 13, k.ink);
      at(c, 240, 150, (s.f - 0.5) * tau * 0.94, () => bead(c, 0, -124, 6, k.b));
    }
  );

  const hours = axis(58, 422);
  const clock = n => String((n + 24) % 24).padStart(2, "0") + ":00";
  define(
    {
      id: "bridge",
      name: "Clock bridge",
      hint: "Find a shared hour",
      max: 23,
      initial: 7,
      jump: 6,
      format: clock,
      channel: "Local hour",
      drag: hours,
      tap: hours,
      period: 740,
      colors: ["Sky", "Iris"],
      knob: ["Offset", 4, -9, 9, 1, " h"],
      action:
        "Slide the timeline to compare two local hours. Tune the offset. The bridge lights up when both clocks fall between 09:00 and 17:00.",
      use: "Find a shared work interval for a call. The sample offset is fixed and ignores daylight saving and dates.",
      principle:
        "One continuous hour drives both dials. Modular arithmetic wraps the second clock at midnight. The bridge computes overlap separately from the motion.",
    },
    (c, s, offset, k) => {
      const h = s.f * 23;
      const on = t => {
        const v = Math.round((t + 24) % 24) % 24;
        return v >= 9 && v < 17;
      };
      const joint = on(h) && on(h + offset);
      wire(
        c,
        [
          [133, 123],
          [240, 11, 347, 123],
        ],
        joint ? k.d : alpha(k.ink, 0.29),
        4
      );
      for (let i = 0; i < 2; i++) {
        const x = 133 + 214 * i,
          t = h + i * offset;
        const light = smooth(0.5 - cos((t * PI) / 12));
        tile(c, x - 78, 53, 156, 152, 32, k.paper, 1.4);
        circle(c, x, 116, 52, blend(k.ink, k.top, light));
        const fg = blend(k.paper, k.ink, light);
        for (let j = 0; j < 12; j++) at(c, x, 116, (j * PI) / 6, () => line(c, 0, -42, 0, -46, fg, 2));
        const angle = (t * PI) / 6;
        line(c, x, 116, x, 82, fg, 2);
        line(c, x, 116, x + 26 * sin(angle), 116 - 26 * cos(angle), k.d, 5);
        circle(c, x, 116, 4, k.d);
        mono(c, clock(Math.round(t)), x, 185, 16, k.ink);
      }
      bead(c, 240, 67, 11, joint ? k.d : k.bottom);
      mono(c, joint ? "SHARED HOURS" : "CHECK HOURS", 240, 229, 13, k.ink);
      for (let i = 0; i < 24; i++) {
        const x = 58 + (364 * i) / 23;
        box(c, x - 5, 250, 10, 14, 3, on(i) && on(i + offset) ? k.d : k.paper);
      }
      line(c, 58 + 364 * s.f, 246, 58 + 364 * s.f, 268, k.ink, 4);
    }
  );

  define(
    {
      id: "plotter",
      name: "Ribbon plotter",
      hint: "Draw or unwind the rosette",
      max: 100,
      initial: 18,
      jump: 67,
      format: n => n + "% drawn",
      channel: "Pen distance",
      drag: axis(50, 430),
      tap: axis(50, 430),
      period: 880,
      damping: 0.98,
      colors: ["Linen", "Petal"],
      knob: ["Lobes", 7, 3, 12],
      action:
        "Sweep through the full drawing. Move backward to retract the same line. Change the lobe count to design another pattern.",
      use: "Generate a small, repeatable completion mark with a visible construction path.",
      principle:
        "A pen rotates opposite its carrier. Integer frequency ratios close the two-circle curve. Paired traces outline the ribbon while a mechanical arm points to the active sample.",
    },
    (c, s, n, k) => {
      const tip = (a, length) => [
        240 + 73 * cos(a) + length * cos((n - 1) * a),
        144 + 73 * sin(a) - length * sin((n - 1) * a),
      ];
      const a = tau * s.f;
      tile(c, 92, 12, 296, 276, 18, k.paper, 1.2);
      for (let i = 0; i < 64; i++)
        at(c, 240, 144, (tau * i) / 64, () => line(c, 0, 119, 0, i % 4 ? 122 : 126, alpha(k.ink, 0.4), 1));
      for (let j = 0; j < 7; j++) {
        const pts = Array.from({ length: 361 }, (_, i) => tip((i * a) / 360, 31 + j * 1.5));
        wire(c, pts, j % 3 ? k.d : k.a, j % 3 ? 0.75 : 1.5);
      }
      const u = 240 + 73 * cos(a),
        v = 144 + 73 * sin(a);
      const [x, y] = tip(a, 40);
      fade(c, 0.83 * (1 - progress(s.f, 0.94, 1)), () => {
        circle(c, u, v, 40, alpha(k.b, 0.22), k.ink, 1.5);
        line(c, 240, 144, u, v, k.ink, 2.5);
        line(c, u, v, x, y, k.ink, 2.5);
        bead(c, u, v, 4, k.ink);
        bead(c, x, y, 6, k.a);
      });
    }
  );

  const commands = ["Pin", "Copy", "Save", "Share", "Move", "Edit"];
  const sector = (p, start) => {
    if (Math.hypot(p.x - 240, p.y - 150) < 31) return start;
    const n = Math.round((Math.atan2(p.x - 240, 150 - p.y) * 6) / tau);
    return ((n + 6) % 6) / 5;
  };
  const ray = i => [sin((i * PI) / 3), -cos((i * PI) / 3)];
  define(
    {
      id: "marking",
      name: "Marking menu",
      hint: "Flick toward a command",
      states: commands,
      position: ray,
      period: 380,
      jump: 1,
      signals: ["pressure"],
      channel: "Command sector",
      touch: "none",
      drag: sector,
      tap: (p, start, opt, v) =>
        Math.hypot(p.x - 240, p.y - 150) < 31 ? ((Math.round(v * 5) + 1) % 6) / 5 : sector(p, start),
      release: (t, p, v) => (Math.hypot(p.x - 240, p.y - 150) < 31 ? v : t),
      colors: ["Midnight", "Harbor"],
      knob: ["Reach", 96, 76, 109, 1, " px"],
      action:
        "Press near the center and drag toward a command. Return to the hub before release to cancel. Tap the center to cycle. The menu simulates commands locally.",
      use: "Choose a quick action with one directional movement while preserving an explicit cancellation zone.",
      principle:
        "Angles quantize into sixty-degree sectors. The highlighted ray is interpolated as a vector so the first and last directions meet. A radius gate cancels a returning stroke.",
    },
    (c, s, reach, k) => {
      const r = reach + 5 * s.p;
      const a = Math.atan2(s.v, s.u);
      c.save();
      c.lineCap = "butt";
      for (let i = 0; i < 6; i++) {
        const z = (i * PI) / 3 - PI / 2;
        arc(c, 240, 150, r - 4, z - 0.46, z + 0.46, k.paper, 42);
      }
      arc(c, 240, 150, r - 4, a - 0.46, a + 0.46, k.a, 42);
      c.restore();
      line(c, 240, 150, 240 + r * s.u, 150 + r * s.v, k.a, 4);
      function captions(color) {
        for (let i = 0; i < 6; i++) {
          const [dx, dy] = ray(i);
          label(c, commands[i], 240 + (r - 4) * dx, 150 + (r - 4) * dy, 15, color, 620);
        }
      }
      captions(k.ink);
      c.save();
      c.beginPath();
      c.moveTo(240, 150);
      c.arc(240, 150, r + 17, a - 0.46, a + 0.46);
      c.closePath();
      c.clip();
      captions(k.bottom);
      c.restore();
      bead(c, 240, 150, 33, k.b);
      at(c, 240, 150, a, () => {
        wire(
          c,
          [
            [-12, -11],
            [6, 0],
            [-12, 11],
          ],
          k.bottom,
          5
        );
        line(c, 6, 0, 12, 0, k.bottom, 4);
      });
    }
  );

  const planes = axis(123, 357);
  define(
    {
      id: "focus",
      name: "Rack focus",
      hint: "Shift the focus plane",
      states: ["Foreground", "Platform", "Skyline"],
      jump: 1,
      drag: planes,
      tap: planes,
      colors: ["Midnight", "Mulberry"],
      knob: ["Defocus", 11, 3, 18, 1, " px"],
      period: 680,
      channel: "Optical plane",
      fullBleed: true,
      action: "Choose near, middle or far along the bottom rail. Drag to split focus between planes.",
      use: "Emphasize one layer of a dense composition while retaining recognizable depth cues.",
      principle:
        "A circle of confusion grows with distance from the selected plane. Sharp points become translucent aperture discs, accompanied by a loss of high-frequency line detail.",
    },
    (c, s, blur, k) => {
      const q = 2 * s.f;
      box(c, 0, 0, 480, 300, 0, vertical(c, 0, 300, k.bottom, k.top, k.paper, k.bottom));
      const light = (x, y, z, color, r) => {
        const h = blur * abs(q - z);
        circle(c, x, y, r + h, alpha(color, 0.95 / (1 + h * 0.13)), alpha(color, 0.33), 1.1);
        if (h < 4) star(c, x, y, (4 - h) * 2 + r, k.ink);
      };
      const rng = seeded(134);
      for (let i = 0; i < 16; i++) {
        const x = i * 32,
          y = 38 + 70 * rng();
        box(c, x, y, 30, 206 - y, 1, alpha(k.bottom, 0.39));
        for (let j = 0; j < 3; j++)
          for (let n = 0; n < 6; n++) {
            if (rng() < 0.4) light(x + 5 + 9 * j, y + 9 + n * 13, 2, rng() < 0.5 ? k.b : k.d, 1.6);
          }
      }
      box(c, 0, 173, 480, 78, 0, alpha(k.bottom, 0.62));
      fade(c, 0.29 + 0.71 * (1 - abs(q - 1)), () => {
        for (let i = 0; i < 5; i++) {
          const x = 60 + i * 90;
          line(c, x, 113, x, 214, k.bottom, 6);
          line(c, x - 14, 112, x + 14, 112, k.bottom, 6);
        }
        for (let i = 0; i < 3; i++) line(c, 0, 193 + i * 10, 480, 193 + i * 10, k.ink, 1.3);
      });
      for (let i = 0; i < 5; i++) light(60 + i * 90, 121, 1, k.b, 6);
      wire(
        c,
        [
          [0, 32],
          [162, 188, 340, 14, 480, 92],
        ],
        alpha(k.ink, 0.5 - 0.18 * q),
        2
      );
      for (let i = 0; i < 9; i++) {
        const t = (i + 0.5) / 9,
          v = 1 - t;
        const x = 486 * v * v * t + 1020 * v * t * t + 480 * t * t * t;
        const y = 32 * v * v * v + 564 * v * v * t + 42 * v * t * t + 92 * t * t * t;
        light(x, y + 4, 0, [k.d, k.a, k.b][i % 3], 9);
      }
      box(c, 72, 240, 336, 42, 21, k.bottom);
      const tabs = color =>
        ["Near", "Middle", "Far"].forEach((text, i) => label(c, text, 128 + 112 * i, 261, 14, color, 590));
      tabs(k.ink);
      box(c, 76 + 112 * s.f * 2, 244, 104, 34, 17, k.ink);
      clip(c, 76 + 112 * s.f * 2, 244, 104, 34, 17, () => tabs(k.bottom));
    }
  );

  const sand = axis(61, 240, "y");
  define(
    {
      id: "hourglass",
      name: "Sand ledger",
      hint: "Pour the remaining time",
      max: 12,
      initial: 2,
      jump: 7,
      format: n => 5 * n + " min elapsed",
      channel: "Elapsed fraction",
      drag: sand,
      tap: sand,
      touch: "none",
      period: 940,
      damping: 0.97,
      colors: ["Midnight", "Harbor"],
      knob: ["Grains", 84, 28, 156, 4],
      action:
        "Drag downward to advance an hour in five-minute steps. Reverse to recover time. This study has no wall clock.",
      use: "Explore the relationship between elapsed and remaining time in an hourglass-shaped gauge.",
      principle:
        "The length of the upper sand column is proportional to the square root of the remaining fraction. A complementary lower trapezoid conserves drawn area. Discrete grains illustrate the transfer.",
    },
    (c, s, n, k) => {
      const t = s.f,
        r = Math.sqrt(1 - t),
        h = 86,
        w = 62;
      const outer = [
        [-73, -95],
        [73, -95],
        [3, 0],
        [73, 95],
        [-73, 95],
        [-3, 0],
      ];
      at(c, 191, 150, 0, () => {
        for (const x of [-88, 88]) line(c, x, -99, x, 99, k.ink, 4);
        path(c, outer, alpha(k.ink, 0.08), k.ink, 2);
        path(
          c,
          [
            [-r * w, -r * h],
            [r * w, -r * h],
            [0, 0],
          ],
          k.b
        );
        path(
          c,
          [
            [-r * w, r * h],
            [r * w, r * h],
            [w, h],
            [-w, h],
          ],
          k.b
        );
        const rnd = seeded(41);
        for (let i = 0; i < n; i++) {
          const v = Math.sqrt(rnd()),
            x = (2 * rnd() - 1) * w * v;
          circle(c, x, h * v * (v <= r ? -1 : 1), 1.1, k.paper);
        }
        if (t > 0 && t < 1) {
          for (let i = 0; i < 14; i++) {
            const u = (i / 14 + t * 4) % 1;
            circle(c, 0, u * r * h, 1.5, k.b);
          }
        }
        for (const j of [-1, 1])
          box(c, -104, j * 104 - 10, 208, 20, 8, vertical(c, j * 104 - 10, j * 104 + 10, k.ink, k.a));
        line(c, -56, -83, -20, -32, "#ffffff54", 4);
      });
      mono(c, String(60 - Math.round(t * 12) * 5).padStart(2, "0"), 376, 138, 52, k.ink);
      mono(c, "MIN LEFT", 376, 177, 13, k.b);
    }
  );

  const incline = axis(67, 413);
  define(
    {
      id: "level",
      name: "Spirit level",
      hint: "Find the horizontal",
      max: 30,
      initial: 6,
      jump: 9,
      format: n => (n === 15 ? "Level" : n - 15 + "°"),
      signals: ["follower"],
      channel: "Inclination",
      drag: incline,
      tap: incline,
      release: (t, p, v, settings) => (abs(t - 0.5) * 30 <= settings.detail ? 0.5 : t),
      period: 480,
      follow: 0.52,
      trail: 0.49,
      colors: ["Moss", "Sky"],
      knob: ["Snap zone", 2, 0, 4, 1, "°"],
      action:
        "Drag across the ruler. Release within the snap zone for a level surface. The moving bubble takes a moment to settle.",
      use: "Provide a forgiving reset to horizontal while preserving access to precise angles by keyboard.",
      principle:
        "Tilt and buoyancy use different springs. A slower bubble travels toward the high side. A symmetric dead zone snaps small deviations to zero on release.",
    },
    (c, s, zone, k) => {
      const a = ((s.phase - 0.5) * PI) / 6,
        x = -111 * clamp(2 * s.tail - 1, -1, 1);
      c.setLineDash([5, 6]);
      line(c, 28, 150, 452, 150, k.ink);
      c.setLineDash([]);
      at(c, 240, 150, a, () => {
        tile(c, -183, -47, 366, 94, 16, k.ink, 1.9);
        box(c, -146, -27, 292, 54, 27, k.paper);
        box(c, -140, -22, 280, 44, 22, vertical(c, -22, 22, k.a, k.b, k.a));
        for (let i = -9; i <= 9; i++) line(c, i * 16, 33, i * 16, i % 3 ? 38 : 42, k.paper, 1.3);
        for (const u of [-31, 31]) line(c, u, -26, u, 26, k.ink, 3);
        oval(c, x, 0, 24, 19, radial(c, x - 9, -8, 34, "#fffffffb", "#ffffff50", "#ffffffbd"), k.paper, 1.8);
        oval(c, x - 6, -8, 10, 4, k.paper);
        for (const side of [-1, 1]) bead(c, side * 164, 0, 7, k.paper);
      });
      const value = Math.round(s.f * 30) - 15;
      mono(c, value === 0 ? "LEVEL" : (value > 0 ? "+" : "") + value + "°", 240, 39, 21, k.ink);
      const w = (zone * 346) / 30;
      line(c, 67, 261, 413, 261, alpha(k.ink, 0.2), 3);
      line(c, 240 - w, 261, 240 + w, 261, k.a, 7);
      circle(c, 67 + s.f * 346, 261, 7, k.ink);
    }
  );

  const walk = axis(80, 400);
  function knee(x, y, u, v) {
    const dx = u - x,
      dy = v - y,
      d = Math.hypot(dx, dy);
    const h = Math.sqrt(Math.max(0, 25 * 25 - 0.25 * d * d));
    return [(x + u) / 2 + (h * dy) / d, (y + v) / 2 - (h * dx) / d];
  }
  AriaMotion.walkerKnee = knee;
  define(
    {
      id: "walker",
      name: "Wind-up walker",
      hint: "Walk through five stops",
      states: ["Inbox", "Plan", "Write", "Review", "Done"],
      drag: walk,
      tap: walk,
      jump: 3,
      period: 960,
      damping: 0.99,
      colors: ["Lagoon", "Linen"],
      knob: ["Step lift", 12, 6, 17, 1, " px"],
      channel: "Walking distance",
      action:
        "Walk the little courier between workflow stops. Reverse the drag mid-stride. The feet retrace the same ground contacts.",
      use: "Represent a process with several named handoffs and a small moving guide.",
      principle:
        "A root travels between stations. Each foot alternates a planted interval and a swing arc. A two-link construction finds a knee between the hip and ankle.",
    },
    (c, s, height, k) => {
      const u = s.f * 8,
        x = 80 + 40 * u,
        bounce = abs(sin(tau * u));
      const y = 154 - 4 * bounce;
      line(c, 36, 202, 444, 202, k.ink, 3);
      for (let i = 0; i < 5; i++) {
        const cx = 80 + 80 * i;
        circle(c, cx, 226, 8, i <= s.f * 4 ? k.a : k.paper, k.ink, 1.6);
        if (i < s.f * 4) tick(c, cx, 226, 4, k.paper);
      }
      mono(c, ["INBOX", "PLAN", "WRITE", "REVIEW", "DONE"][Math.round(4 * s.f)], x, 258, 14, k.ink);
      for (let i = 0; i < 2; i++) {
        const phase = u + i * 0.5,
          f = phase % 1;
        const base = 80 + (Math.floor(phase) - i * 0.5) * 40;
        const t = clamp((f - 0.5) * 2);
        const fx = base + 10 + 40 * smooth(t),
          fy = 194 - height * sin(t * PI);
        const hx = x + (i ? 6 : -6);
        const [qx, qy] = knee(hx, y, fx, fy);
        wire(
          c,
          [
            [hx, y],
            [qx, qy],
            [fx, fy],
          ],
          k.ink,
          7
        );
        circle(c, qx, qy, 5, k.a, k.ink, 1.5);
        box(c, fx - 9, fy - 4, 22, 10, 5, k.ink);
      }
      at(c, x, y, 0.08 * sin(tau * u), () => {
        line(c, 0, -67, 6, -100, k.ink, 3);
        bead(c, 6, -100, 9, k.d);
        tile(c, -36, -80, 72, 80, 23, k.a, 0.8);
        box(c, -28, -66, 62, 41, 16, k.ink);
        for (const xx of [-8, 17]) oval(c, xx, -46, 4, 7, k.paper);
        box(c, -8, -16, 16, 5, 2, k.b);
        at(c, -42, -39, tau * u, () => {
          line(c, 0, 0, 0, -25, k.ink, 4);
          for (const j of [-1, 1]) circle(c, j * 7, -28, 6, null, k.ink, 3);
        });
      });
    }
  );

  // Barycentric lattice. The three percentages remain non-negative and sum to 100.
  const chips = [];
  for (let r = 0; r <= 10; r++)
    for (let i = 0; i <= r; i++) {
      chips.push({ x: 166 + (i - r * 0.5) * 24, y: 46 + r * 20.5, w: [10 - r, r - i, i] });
    }
  const pick = p => {
    let best = Infinity,
      index = 0;
    chips.forEach(({ x, y }, i) => {
      const squared = (x - p.x) ** 2 + (y - p.y) ** 2;
      if (squared < best) {
        best = squared;
        index = i;
      }
    });
    return index / (chips.length - 1);
  };
  function mixInk(weights, k, contrast) {
    const inks = [k.a, k.b, k.d];
    return (
      "#" +
      [1, 3, 5]
        .map(j => {
          const part = inks.reduce((sum, color, i) => sum + (weights[i] * parseInt(color.slice(j, j + 2), 16)) / 10, 0);
          return Math.round(mix(255, part, contrast / 100))
            .toString(16)
            .padStart(2, "0");
        })
        .join("")
    );
  }
  AriaMotion.inkChips = chips;
  define(
    {
      id: "triad",
      name: "Three-ink mixer",
      hint: "Mix a color in two dimensions",
      max: 65,
      initial: 24,
      jump: 18,
      format: n => chips[n].w.map(v => v * 10).join(" / "),
      channel: "Swatch index",
      position: n => [chips[n].x, chips[n].y],
      drag: pick,
      tap: pick,
      touch: "none",
      period: 440,
      colors: ["Persimmon", "Iris"],
      knob: ["Ink strength", 100, 40, 100, 5, "%"],
      action:
        "Drag the selector through the triangular palette. Pick one of 66 mixtures. The sample reports a hex color and three percentages.",
      use: "Select a predictable theme accent from three known colors using a small, reproducible palette.",
      principle:
        "A triangular lattice enumerates all triples in ten percent steps. Pointer distance picks the nearest node. Separate horizontal and vertical springs move the marker directly between swatches.",
    },
    (c, s, strength, k) => {
      const q = clamp((s.v - 46) / 20.5, 0, 10);
      const r = clamp((s.u - 166) / 24 + q / 2, 0, q);
      const value = mixInk([10 - q, q - r, r], k, strength);
      for (const { x, y, w } of chips) circle(c, x, y, 10, mixInk(w, k, strength), alpha(k.paper, 0.61), 1);
      circle(c, s.u, s.v, 15, null, k.ink, 2.3);
      circle(c, s.u, s.v, 12, null, k.paper, 2.3);
      tile(c, 310, 54, 143, 195, 17, k.paper);
      box(c, 321, 65, 121, 89, 11, value);
      mono(c, value.toUpperCase(), 381, 174, 16, k.ink);
      const nearest = chips[Math.round(pick({ x: s.u, y: s.v }) * 65)];
      nearest.w.forEach((v, i) => {
        const y = 197 + i * 16;
        circle(c, 333, y, 5, [k.a, k.b, k.d][i]);
        box(c, 347, y - 3, Math.max(1, v * 4.7), 6, 3, [k.a, k.b, k.d][i]);
        mono(c, v * 10 + "%", 433, y, 11, k.ink, "right");
      });
    }
  );

  const outline = [
    [70, 151],
    [93, 115],
    [145, 92],
    [200, 98],
    [246, 124],
    [293, 147],
    [342, 135],
    [358, 91],
    [335, 66],
    [376, 73],
    [395, 96],
    [425, 80],
    [411, 114],
    [374, 125],
    [351, 173],
    [303, 201],
    [245, 212],
    [178, 200],
    [124, 194],
    [85, 179],
    [70, 151],
  ];
  const hops = outline.length - 1;
  const findStar = (p, start, settings, value) => {
    let closest = Infinity,
      index = 0;
    for (let i = 0; i < hops; i++) {
      const d = Math.hypot(p.x - outline[i][0], p.y - outline[i][1]);
      if (d < closest) {
        closest = d;
        index = i;
      }
    }
    if (closest > 29) return value === 1 ? 0 : 1;
    if (index === 0 && value > 0.5 && value < 1) return 1;
    return index / hops;
  };
  define(
    {
      id: "whale",
      name: "Starlight ferry",
      hint: "Connect a whale in the sky",
      max: hops,
      initial: 3,
      jump: hops,
      format: n => (n === hops ? "Whale complete" : n + " / " + hops + " links"),
      drag: axis(55, 425),
      tap: findStar,
      channel: "Connected stars",
      fullBleed: true,
      period: 980,
      damping: 1,
      colors: ["Midnight", "Harbor"],
      knob: ["Starlight", 65, 18, 95, 1, "%"],
      action:
        "Tap a star to connect up to it, or tap empty sky to complete the whale. Drag sideways to scrub the drawing. Tap the sky again to release the stars.",
      use: "An optional end-of-day illustration for finishing a collection of tasks. Each visible link can stand for one step.",
      principle:
        "A fixed ordered path connects the stars. A moving highlight illuminates one segment at a time. Closing the final links reveals translucent facets, a fin and a small eye. No particle persists after settlement.",
    },
    (c, s, brightness, k) => {
      const q = hops * s.f,
        n = Math.floor(q),
        f = q - n,
        light = brightness / 100;
      const complete = progress(s.f, 0.65, 1);
      box(c, 0, 0, 480, 300, 0, vertical(c, 0, 278, k.bottom, k.top, k.paper, k.a));
      glow(c, 252, 166, 188, k.a, 0.32 * complete);
      const rnd = seeded(1220);
      for (let i = 0; i < 136; i++) {
        const x = rnd() * 480,
          y = rnd() * 241;
        if (i % 16) circle(c, x, y, 0.32 + rnd() * 0.84, alpha(k.ink, rnd() * 0.77 + 0.14));
        else star(c, x, y, rnd() * 4 + 2, k.b);
      }
      fade(c, complete, () => {
        path(c, outline, alpha(k.a, 0.68));
        const center = [219, 150];
        for (let i = 0; i < outline.length - 1; i++) {
          if (i >= 6 && i < 13) continue;
          path(c, [center, outline[i], outline[i + 1]], alpha(i % 2 ? k.d : k.ink, 0.06 + 0.13 * (i % 3)));
        }
        path(
          c,
          [
            [70, 151],
            [121, 162],
            [217, 174],
            [298, 181],
            [245, 212],
            [178, 200],
            [124, 194],
            [85, 179],
          ],
          alpha(k.ink, 0.46)
        );
        path(
          c,
          [
            [193, 148],
            [250, 174],
            [207, 196],
            [167, 193],
          ],
          k.a,
          k.ink,
          1.25
        );
        circle(c, 120, 137, 7, k.bottom);
        circle(c, 122, 134, 2.7, k.ink);
        wire(
          c,
          [
            [78, 157],
            [100, 170, 136, 158],
          ],
          k.bottom,
          2.3
        );
        for (let i = 0; i < 3; i++)
          wire(
            c,
            [
              [161, 80],
              [164, 42, 141 + i * 24, 39 - (i % 2) * 12],
            ],
            k.d,
            2.3
          );
        star(c, 137, 34, 6, k.b);
      });
      if (n > 0) wire(c, outline.slice(0, n + 1), alpha(k.ink, light + 0.28), 2.1);
      for (let i = 0; i < hops; i++) {
        const [x, y] = outline[i];
        if (i <= n) glow(c, x, y, 14, k.d, light * 0.52);
        star(c, x, y, i <= n ? 5.5 : 3.5, i <= n ? k.ink : alpha(k.ink, 0.72));
      }
      if (n < hops) {
        const [x, y] = outline[n].map((v, j) => mix(v, outline[n + 1][j], f));
        line(c, ...outline[n], x, y, k.b, 2.4);
        glow(c, x, y, 27, k.b, light);
        star(c, x, y, 11, k.b);
      }
      for (let i = 0; i < 3; i++) {
        const wave = Array.from({ length: 61 }, (_, j) => [j * 8, 249 + 16 * i + sin(j / 6 + s.f * 4 + i * 3) * 9]);
        path(c, [...wave, [480, 300], [0, 300]], blend(k.paper, k.bottom, 0.25 + i * 0.37));
      }
      for (let i = 0; i < 17; i++) {
        const x = rnd() * 444,
          y = 264 + rnd() * 34;
        line(c, x, y, x + 9 + rnd() * 28, y, alpha(k.ink, 0.19), 1.1);
      }
      grain(c, 0.036);
    }
  );
})();
