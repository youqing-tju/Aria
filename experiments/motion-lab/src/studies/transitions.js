// Spatial continuity across local changes of view. All scenes are procedural.
(() => {
  "use strict";
  const { clamp, mix, smooth, tau, seeded } = AriaMotion;
  const { blend, alpha, ramp, vertical, radial, finish, box, oval, circle, line, label, glow, star, grain } =
    AriaMotion.paint;
  const { at, fade, clip, path, wire, arc, tile, bead, tick, mono, progress, axis, pull, radialInput } =
    AriaMotion.studio;
  const define = AriaMotion.studio.group("Transitions", "transitions");
  const { sin, cos, abs, PI } = Math;

  function horizon(c, x, y, w, h, r, k) {
    clip(c, x, y, w, h, r, () => {
      at(
        c,
        x,
        y,
        0,
        () => {
          box(c, 0, 0, 320, 200, 0, vertical(c, 0, 200, k.a, k.b, k.top));
          oval(c, 224, 67, (36 * h * 1.6) / w, 36, k.paper);
          for (let i = 0; i < 3; i++) {
            const points = Array.from({ length: 65 }, (_, n) => {
              const y = 110 + i * 28 + sin(n * 0.18 + i * 5) * 24 + cos(n * 0.24) * 7 + sin(n * 1.27 + i) * 3;
              return [5 * n, y];
            });
            path(c, [...points, [320, 200], [0, 200]], blend(k.a, k.ink, 0.25 + i * 0.35));
          }
          for (let j = 0; j < 3; j++) {
            const a = 55 + 24 * j,
              b = 44 - 14 * (j % 2);
            wire(
              c,
              [
                [a, b],
                [a + 6, b - 2, a + 9, b + 4],
                [a + 12, b - 2, a + 18, b],
              ],
              k.ink,
              1.8
            );
          }
        },
        w / 320,
        h / 200
      );
    });
  }

  define(
    {
      id: "hinge",
      name: "Hinge tile",
      hint: "Turn a weather tile",
      states: ["Forecast", "Details"],
      channel: "Turn angle",
      drag: pull(199),
      period: 640,
      damping: 0.95,
      colors: ["Sky", "Petal"],
      knob: ["Perspective", 17, 4, 30, 1, "°"],
      action: "Drag right to turn the tile over. Drag back to the forecast or tap either face.",
      use: "Reveal humidity and wind for a forecast without leaving the widget.",
      principle:
        "A cosine projection switches faces at the narrow edge. A traveling hinge, sheared edges and a ground shadow preserve the weight of the tile.",
    },
    (c, s, angle, k) => {
      const a = s.f * PI,
        u = cos(a),
        v = sin(a);
      const x = 240 + 23 * v,
        w = Math.max(0.001, abs(u));
      oval(c, x, 263, 96 * w + 11, 8 + v * 8, alpha(k.ink, 0.15));
      at(c, x, 151, 0, () => {
        c.transform(1, -0.006 * angle * v, 0, 1, 0, 0);
        box(c, -108 * w - 8 * v, -99, 216 * w + 16 * v, 198, 23, k.a);
        at(
          c,
          0,
          0,
          0,
          () => {
            box(c, -108, -99, 216, 198, 23, k.paper);
            if (u >= 0) {
              circle(c, 18, -38, 29, k.b);
              for (let i = 0; i < 10; i++) at(c, 18, -38, (i * tau) / 10, () => line(c, 0, -36, 0, -42, k.b, 3));
              for (const [x, y, r] of [
                [-34, -18, 21],
                [-8, -28, 27],
                [18, -14, 18],
              ])
                circle(c, x, y, r, k.a);
              box(c, -43, -21, 68, 25, 12, k.a);
              label(c, "21°", 0, 42, 47, k.ink, 660);
              mono(c, "MORNING", 0, 77, 12, k.ink);
            } else {
              mono(c, "FORECAST", 0, -70, 15, k.a);
              for (let i = 0; i < 3; i++) {
                const y = -23 + i * 40;
                line(c, -82, y - 19, 82, y - 19, k.bottom);
                label(c, ["Wind", "Humidity", "Rain"][i], -80, y, 15, k.ink, 500, "left");
                mono(c, ["7 km/h", "53%", "10%"][i], 80, y, 14, k.ink, "right");
              }
            }
            box(c, -108, -99, 216, 198, 23, alpha(k.ink, 0.24 * v));
          },
          w,
          1
        );
      });
    }
  );

  define(
    {
      id: "hero",
      name: "Shared horizon",
      hint: "Open the mountain photo",
      states: ["Library", "Reading"],
      signals: ["follower"],
      channel: "Image bounds",
      drag: pull(-128, "dy"),
      touch: "none",
      period: 680,
      damping: 0.92,
      colors: ["Persimmon", "Sky"],
      knob: ["Corner radius", 22, 4, 36, 2, " px"],
      action: "Tap the landscape to open a journal entry. Pull down to return to the same row.",
      use: "Maintain a visual anchor between a list and a full detail view.",
      principle:
        "One illustration belongs to both layouts. Its four bounds and corner radius interpolate independently from the moving heading, while sibling rows vacate the destination.",
    },
    (c, s, radius, k) => {
      const u = s.f,
        v = smooth(s.lag);
      tile(c, 39, 24, 402, 250, 24, k.paper, 1.2);
      fade(c, 1 - progress(u, 0, 0.22), () => {
        mono(c, "JOURNAL     /     03", 65, 51, 13, k.ink, "left");
        for (let i = 0; i < 2; i++) {
          const y = 139 + i * 58 + u * 65;
          box(c, 66, y, 90, 47, 10, i ? k.d : k.bottom);
          star(c, 111, y + 23, 18, k.paper);
          label(c, ["Botanical walk", "Studio"][i], 175, y + 18, 17, k.ink, 600, "left");
          box(c, 175, y + 33, 87, 5, 2, k.bottom);
        }
      });
      const w = mix(90, 402, progress(u, 0.37, 1)),
        h = mix(55, 144, u);
      horizon(c, mix(66, 39, u), mix(72, 24, u), w, h, radius, k);
      const tx = mix(175, 64, progress(u, 0.21, 0.93));
      const ty = mix(90, 197, progress(u, 0, 0.47));
      label(c, "North ridge", tx, ty, 17 + 8 * u, k.ink, 650, "left");
      mono(c, "05 MAY", tx, ty + 24, 11, k.ink, "left");
      fade(c, 1 - progress(u, 0, 0.25), () =>
        wire(
          c,
          [
            [390, 90],
            [399, 99],
            [390, 108],
          ],
          k.ink,
          2.5
        )
      );
      fade(c, progress(v, 0.33, 0.98), () => {
        for (let i = 0; i < 2; i++) box(c, 64, 238 + i * 12, 300 - i * 98, 5, 2, k.bottom);
        circle(c, 406, 55, 15, k.paper);
        wire(
          c,
          [
            [400, 53],
            [406, 59],
            [412, 53],
          ],
          k.ink,
          2.2
        );
      });
    }
  );

  define(
    {
      id: "portal",
      name: "Origin portal",
      hint: "Choose where to reveal",
      states: ["Linen", "Midnight"],
      channel: "Mask radius",
      period: 760,
      damping: 0.98,
      lockOrigin: true,
      colors: ["Iris", "Lagoon"],
      knob: ["Rim width", 13, 2, 22, 1, " px"],
      action:
        "Tap anywhere on the card. The new surface grows from the contact point. Tap during travel to reverse the same circle.",
      use: "Preview a presentation mode that preserves title position and remembers the source of the request.",
      principle:
        "Distance to the farthest corner gives a guaranteed covering radius. A circular clip reveals a second drawing of the same UI. Mid-flight reversal reuses the original center.",
    },
    (c, s, width, k) => {
      const light = k.paper,
        dark = k.ink;
      function scene(quiet) {
        const fg = quiet ? light : dark,
          bg = quiet ? dark : light;
        box(c, 0, 0, 480, 300, 0, bg);
        if (quiet) {
          const rnd = seeded(72);
          for (let i = 0; i < 67; i++) {
            const x = rnd() * 480,
              y = rnd() * 300;
            if (x > 317 || y < 70 || y > 233) star(c, x, y, rnd() * 4 + 1, alpha(fg, 0.68));
          }
        }
        mono(c, "STUDIO  /  04", 46, 88, 14, fg, "left");
        label(c, "Quiet hours", 44, 134, 40, fg, 650, "left");
        box(c, 46, 183, 164, 37, 19, fg);
        mono(c, quiet ? "NIGHT READING" : "DAY READING", 128, 202, 13, bg);
        if (quiet) {
          circle(c, 364, 145, 53, k.b);
          circle(c, 387, 126, 47, bg);
          star(c, 405, 107, 12, k.b);
        } else {
          circle(c, 364, 145, 37, k.b);
          for (let i = 0; i < 12; i++) at(c, 364, 145, (i * PI) / 6, () => line(c, 0, -49, 0, -63, k.b, 5));
        }
      }
      scene(false);
      const r = (Math.hypot(Math.max(s.x, 480 - s.x), Math.max(s.y, 300 - s.y)) + width + 3) * s.f;
      if (r > 0) {
        c.save();
        circle(c, s.x, s.y, r);
        c.clip();
        scene(true);
        c.restore();
        if (s.f < 1) circle(c, s.x, s.y, r, null, alpha(k.a, 0.55 * sin(PI * s.f)), width);
      }
    }
  );

  define(
    {
      id: "shutter",
      name: "Shutter change",
      hint: "Spin the display slats",
      states: ["Departure", "Arrival"],
      channel: "Shutter sweep",
      drag: pull(185),
      period: 700,
      damping: 0.97,
      colors: ["Harbor", "Charcoal"],
      knob: ["Slats", 12, 6, 20],
      action: "Sweep right across the board or tap. Drag back to check the departure.",
      use: "Switch a shared departure board between the two ends of a journey.",
      principle:
        "Thin vertical slats flip in a staggered wave. Each shows just one slice of the full alternate face, with a shared edge highlight as the strips turn.",
    },
    (c, s, n, k) => {
      tile(c, 33, 55, 414, 190, 22, k.bottom, 1.8);
      const w = 382 / n;
      for (let i = 0; i < n; i++) {
        const delay = (0.46 * i) / (n - 1);
        const t = progress(s.f, delay, delay + 0.54),
          u = cos(PI * t),
          x = 49 + (i + 0.5) * w;
        const color = u > 0 ? k.a : k.b;
        at(
          c,
          x,
          150,
          0,
          () => {
            clip(c, -w / 2 + 0.4, -78, w - 0.8, 156, 3, () => {
              box(c, -w / 2, -78, w, 156, 0, k.paper);
              mono(c, u > 0 ? "DEPARTURE" : "ARRIVAL", 240 - x, -47, 15, color);
              mono(c, u > 0 ? "08 45" : "11 20", 240 - x, 5, 66, k.ink);
              circle(c, 240 - x, -3, 4, color);
              circle(c, 240 - x, 14, 4, color);
              mono(c, u > 0 ? "MEADOW" : "BAY", 240 - x, 54, 14, color);
              box(
                c,
                -w / 2,
                -78,
                w,
                156,
                0,
                ramp(c, -w / 2, 0, w / 2, 0, alpha(k.ink, (1 - abs(u)) * 0.37), alpha(k.bottom, (1 - abs(u)) * 0.82))
              );
            });
          },
          Math.max(0.026, abs(u)),
          1
        );
      }
      for (const sign of [-1, 1]) for (let i = 0; i < 3; i++) circle(c, 240 + sign * 183 + i * 4, 232, 1.1, k.ink);
    }
  );

  define(
    {
      id: "peel",
      name: "Layer peel",
      hint: "Lift the lower corner",
      states: ["Memo", "Breakdown"],
      channel: "Peel diagonal",
      touch: "none",
      period: 660,
      damping: 0.95,
      drag: (p, start) => start - (p.dx + p.dy) / 342,
      colors: ["Moss", "Petal"],
      knob: ["Curl width", 32, 9, 48, 1, " px"],
      action:
        "Drag the bottom-right corner toward the upper left, or tap. Reverse the diagonal to lay the sheet back down.",
      use: "Check supporting numbers under a brief summary while keeping the original card in place.",
      principle:
        "A diagonal half-plane clips a moving top sheet. A second parallel edge casts a gradient on the page below. The resting corner stays slightly raised as a handle.",
    },
    (c, s, width, k) => {
      const x = 83,
        y = 39,
        w = 314,
        h = 222;
      tile(c, x, y, w, h, 16, k.ink, 1.9);
      clip(c, x, y, w, h, 16, () => {
        mono(c, "FOCUS  /  WEEK", 111, 76, 15, k.paper, "left");
        const values = [0.3, 0.72, 0.46, 0.68, 1, 0.43, 0.18];
        values.forEach((v, i) => {
          box(c, 111 + i * 38, 219 - v * 110, 23, v * 110, 6, i === 4 ? k.b : k.paper);
          mono(c, "MTWTFSS"[i], 123 + i * 38, 236, 12, k.paper);
        });
        const d = 636 - (636 - 116 + width) * s.f;
        c.save();
        path(
          c,
          [
            [0, 0],
            [d, 0],
            [0, d],
          ],
          k.paper
        );
        c.clip();
        mono(c, "SUMMARY", 111, 76, 14, k.ink, "left");
        label(c, "12 h 45 m", 110, 130, 44, k.ink, 640, "left");
        label(c, "Friday was your best day.", 111, 170, 16, k.ink, 500, "left");
        for (let i = 0; i < 5; i++) {
          circle(c, 123 + 32 * i, 219, 11, i < 4 ? k.a : k.bottom);
          if (i < 4) tick(c, 123 + 32 * i, 219, 5, k.paper);
        }
        c.restore();
        path(
          c,
          [
            [d, 0],
            [0, d],
            [0, d - width],
            [d - width, 0],
          ],
          ramp(c, d / 2, d / 2, (d - width) / 2, (d - width) / 2, k.a, k.bottom, k.top)
        );
        line(c, d, 0, 0, d, alpha("#110e22", 0.22), 4);
        line(c, d - width, 0, 0, d - width, alpha(k.ink, 0.12), 2);
      });
    }
  );

  define(
    {
      id: "glyph",
      name: "Stroke grammar",
      hint: "Cycle menu, back and close",
      states: ["Menu", "Back", "Close"],
      signals: ["follower", "pressure"],
      channel: "Glyph pose",
      period: 420,
      damping: 0.8,
      colors: ["Linen", "Sky"],
      knob: ["Stroke", 7, 4, 12, 1, " px"],
      action: "Tap through three navigation depths. Use an arrow key to move back one level.",
      use: "Give a changing navigation button a stable center and a readable exit symbol.",
      principle:
        "Three line segments keep their identity. Endpoints interpolate through a shared left-facing chevron. The central line retracts inside the cross instead of fading.",
    },
    (c, s, weight, k) => {
      const poses = [
        [
          [-44, -31, 44, -31],
          [-44, 0, 44, 0],
          [-44, 31, 44, 31],
        ],
        [
          [-5, -37, -42, 0],
          [-42, 0, 43, 0],
          [-42, 0, -5, 37],
        ],
        [
          [37, -37, -37, 37],
          [0, 0, 0, 0],
          [-37, -37, 37, 37],
        ],
      ];
      const u = s.f * 2,
        i = Math.min(1, Math.floor(u)),
        v = smooth(u - i);
      const color = blend(i ? k.ink : k.a, i ? k.d : k.ink, v);
      for (let j = 2; j >= 0; j--) {
        const a = clamp(s.lag * 2 - j + 1);
        at(c, 240 + j * a * 19, 147 + j * a * 8, 0.08 * j * a, () => {
          tile(c, -86, -86, 172, 172, 44, j === 0 ? color : blend(k.paper, k.bottom, j * 0.27), 1);
        });
      }
      at(
        c,
        240,
        147,
        0.24 * sin(tau * s.f),
        () => {
          poses[i].forEach((row, j) => {
            const points = row.map((v0, l) => mix(v0, poses[i + 1][j][l], v));
            line(c, ...points, k.paper, weight);
          });
        },
        1 - 0.09 * s.p
      );
      for (let n = 0; n < 3; n++) circle(c, 220 + 20 * n, 268, 3, n === s.value ? k.ink : alpha(k.ink, 0.3));
    }
  );

  define(
    {
      id: "fan",
      name: "Swatch fan",
      hint: "Fan a deck open",
      states: ["Stacked", "Spread"],
      signals: ["follower"],
      channel: "Fan opening",
      drag: pull(160),
      period: 600,
      damping: 0.81,
      colors: ["Iris", "Persimmon"],
      knob: ["Spread", 53, 32, 62, 1, "°"],
      action: "Pull the deck open to compare samples, or tap. Reverse before it settles to re-stack the same cards.",
      use: "Expand a tiny stack of style samples into a side-by-side palette preview.",
      principle:
        "Five rectangles share a fixed pin. Offset delays and different angular distances unfold a stack into a fan. Each card casts its own shadow on the previous one.",
    },
    (c, s, spread, k) => {
      const colors = [k.d, k.ink, k.a, k.b, k.paper];
      for (let i = 0; i < 5; i++) {
        const q = progress(s.f, abs(i - 2) * 0.085, 0.78 + abs(i - 2) * 0.1);
        const theta = (i - 2) * (0.028 + (q * spread * PI) / 360) + (s.phase - s.tail) * 0.32;
        at(c, 240, 221, theta, () => {
          tile(c, -43, -174, 86, 199, 11, k.paper, 0.95);
          box(c, -38, -169, 76, 120, 7, colors[i], k.bottom);
          const contrast = i === 4 ? k.ink : k.paper;
          if (i === 4) {
            for (let n = 0; n < 4; n++) box(c, -30, -151 + n * 22, 60, 16, 5, colors[n]);
          } else {
            star(c, 0, -117, 24, contrast);
            mono(c, "0" + (i + 1), 0, -78, 12, contrast);
          }
          box(c, -26, -35, 51, 4, 2, k.bottom);
        });
      }
      bead(c, 240, 221, 10, k.ink);
      circle(c, 240, 221, 3, k.paper);
    }
  );

  const seam = axis(45, 435);
  define(
    {
      id: "compare",
      name: "Ripple compare",
      hint: "Part the two drawings",
      max: 100,
      initial: 30,
      jump: 45,
      format: n => n + "% color",
      signals: ["follower"],
      channel: "Reveal edge",
      drag: seam,
      tap: seam,
      period: 560,
      follow: 0.6,
      trail: 0.55,
      colors: ["Persimmon", "Lagoon"],
      knob: ["Wave depth", 36, 8, 68, 2, " px"],
      action:
        "Slide the boundary to compare a line drawing to the finished illustration. Release anywhere to hold a partial reveal.",
      use: "Compare two renderings of one design without changing scale or alignment.",
      principle:
        "A path sampled down the divider offsets a paired clip. The difference between the thumb and a delayed spring drives the wave. The line becomes straight at rest.",
    },
    (c, s, depth, k) => {
      const x = 45 + s.f * 390;
      const edge = Array.from({ length: 61 }, (_, i) => {
        const t = (i - 30) / 30;
        return [x + depth * sin(PI * t * 2.3) * cos(t * 1.5) * clamp(4 * (s.phase - s.tail), -1, 1), 5 * i];
      });
      function plant(color) {
        box(c, 45, 31, 390, 238, 0, color ? k.ink : k.paper);
        const lineColor = color ? k.paper : k.ink;
        for (let i = 0; i < 5; i++) {
          const d = i - 2,
            y = 76 + abs(d) * 32,
            u = 240 + d * 66;
          wire(
            c,
            [
              [240, 253],
              [240 + 37 * d, 197, u + 6 * d, y + 32, u, y],
            ],
            color ? k.d : k.ink,
            3
          );
          for (const j of [-1, 1]) {
            const t = j < 0 ? 0.26 : 0.4,
              v = 1 - t;
            const cx = 240 * v ** 3 + (240 + 37 * d) * 3 * v * v * t + (u + 6 * d) * 3 * v * t * t + u * t ** 3;
            const cy = 253 * v ** 3 + 197 * 3 * v * v * t + (y + 32) * 3 * v * t * t + y * t ** 3;
            oval(c, cx + 16 * j, cy - 12, 21, 9, color ? k.d : k.paper, k.ink, 1.5, j * -0.68);
          }
          for (let n = 0; n < 6; n++)
            at(c, u, y, (n * tau) / 6, () => {
              oval(c, 0, -15, 9, 15, color ? (i % 2 ? k.b : k.a) : k.paper, k.ink, 1.4);
            });
          circle(c, u, y, 9, lineColor, k.ink, 1);
        }
        box(c, 200, 226, 80, 52, 10, color ? k.paper : k.top, k.ink, 2);
      }
      clip(c, 45, 31, 390, 238, 22, () => {
        plant(false);
        c.save();
        path(c, [[0, 0], ...edge, [0, 300]]);
        c.clip();
        plant(true);
        c.restore();
        wire(c, edge, k.a, 3);
      });
      circle(c, x, 150, 21, k.a, k.paper, 2);
      for (const j of [-1, 1])
        wire(
          c,
          [
            [x + j * 6, 144],
            [x + j * 11, 150],
            [x + j * 6, 156],
          ],
          k.paper,
          2.2
        );
    }
  );

  define(
    {
      id: "concertina",
      name: "Concertina map",
      hint: "Unfold the route",
      states: ["Stop card", "Route map"],
      channel: "Panel extension",
      drag: pull(205),
      period: 640,
      damping: 0.95,
      colors: ["Moss", "Sky"],
      knob: ["Fold depth", 20, 8, 32, 1, " px"],
      action: "Drag the compact pass to the right. Four pleats flatten into a walking route. Pull left to collapse.",
      use: "Expand a destination into a small route preview while preserving the starting point.",
      principle:
        "Each fold is an affine strip. Alternating shears meet at shared seam heights. One repeated route is clipped into the strips and stays continuous.",
    },
    (c, s, depth, k) => {
      const f = progress(s.f, 0.05, 0.98),
        w = 11 + 82 * f;
      const x = 240 - 2 * w;
      oval(c, 240, 258, 2 * w + 15, 9, alpha(k.ink, 0.12));
      for (let i = 0; i < 4; i++) {
        const side = i % 2 ? 1 : -1,
          d = (1 - f) * depth;
        c.save();
        c.transform(w / 93, (side * d) / 93, 0, 1, x + i * w, 57 + (0.5 - (i % 2)) * d);
        clip(c, 0, 0, 93.5, 183, 0, () => {
          c.translate(-93 * i, 0);
          box(c, 0, 0, 373, 183, 0, k.paper);
          for (let n = 0; n < 6; n++)
            for (let j = 0; j < 3; j++) {
              box(c, 5 + n * 62, 5 + j * 61, 52, 51, 5, (n + j) % 4 === 0 ? alpha(k.a, 0.38) : k.top);
            }
          wire(
            c,
            [
              [234, -10],
              [138, 58, 269, 101, 193, 193],
            ],
            k.bottom,
            22
          );
          const route = [
            [32, 111],
            [92, 111],
            [92, 44],
            [149, 44],
            [149, 139],
            [281, 139],
            [281, 78],
            [337, 78],
          ];
          wire(c, route, k.d, 6);
          for (const j of [0, 3, 5, 7]) circle(c, ...route[j], 7, k.paper, k.ink, 2);
          star(c, 337, 48, 17, k.d);
          box(c, i * 93, 0, 94, 183, 0, alpha(k.ink, (i % 2 ? 0.14 : 0.37) * (1 - f)));
          line(c, i * 93, 0, i * 93, 183, alpha(k.ink, 0.15));
        });
        c.restore();
      }
      const cover = 1 - progress(s.f, 0.08, 0.58);
      fade(c, cover, () => {
        at(
          c,
          240 - 100 * (1 - cover),
          148,
          -0.05 * cover,
          () => {
            tile(c, -70, -98, 140, 196, 14, k.a, 1.4);
            circle(c, 0, -23, 26, k.paper);
            path(
              c,
              [
                [-23, -10],
                [0, 23],
                [23, -10],
              ],
              k.paper
            );
            circle(c, 0, -23, 11, k.a);
            mono(c, "GARDEN", 0, 51, 16, k.paper);
            mono(c, "12 MIN", 0, 72, 11, k.paper);
          },
          Math.max(0.06, cover),
          1
        );
      });
    }
  );

  define(
    {
      id: "cohort",
      name: "Cohort morph",
      hint: "Reshape 60 sessions",
      states: ["Bars", "Ring", "Calendar"],
      channel: "Layout mix",
      period: 740,
      damping: 0.94,
      drag: pull(274),
      colors: ["Midnight", "Harbor"],
      knob: ["Arc lift", 25, 0, 48, 1, " px"],
      action: "Tap to move from session counts to a ring and then a calendar. Drag sideways to compare layouts.",
      use: "Switch a report between distribution and time without losing the identity of each session.",
      principle:
        "Each session keeps its color and index. Three coordinate functions describe the layouts. An alternating arc separates neighbors while their positions exchange.",
    },
    (c, s, lift, k) => {
      const phase = s.f * 2,
        row = Math.min(1, Math.floor(phase));
      const titles = ["SESSIONS BY TYPE", "SHARE OF TIME", "SESSION LOG"];
      const counts = [8, 13, 6, 14, 10, 9];
      let n = 0;
      for (let i = 0; i < 6; i++) {
        for (let j = 0; j < counts[i]; j++, n++) {
          const a = (n / 60) * tau - PI / 2,
            r = 84 + 7 * (n % 2);
          const coords = [
            [105 + 54 * i, 229 - j * 12],
            [240 + r * cos(a), 143 + r * sin(a)],
            [96 + (n % 12) * 26, 73 + Math.floor(n / 12) * 36],
          ];
          const t = progress(phase - row, n / 400, 0.85 + n / 400);
          const x = mix(coords[row][0], coords[row + 1][0], t);
          const y = mix(coords[row][1], coords[row + 1][1], t) + (j % 2 ? 1 : -1) * lift * sin(PI * t);
          const color = [k.a, k.b, k.d, k.ink, blend(k.a, k.b, 0.5), blend(k.a, k.d, 0.54)][i];
          const ring = 1 - abs(phase - 1);
          const w = mix(mix(15, 10, phase / 2), 4.6, ring);
          box(c, x - w, y - 5, w * 2, 10, 2 + ring * 3, color);
        }
      }
      fade(c, 1 - smooth(abs(phase - 1) * 3), () => label(c, "60", 240, 144, 36, k.ink, 650));
      mono(c, titles[Math.round(phase)], 240, 267, 14, k.ink);
    }
  );
})();
