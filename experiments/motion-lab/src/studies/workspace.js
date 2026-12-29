// Preserve task identity while the surrounding layout makes room.
(() => {
  "use strict";
  const { clamp, mix, smooth, tau, seeded } = AriaMotion;
  const { blend, alpha, ramp, vertical, radial, finish, box, oval, circle, line, label, glow, star, grain } =
    AriaMotion.paint;
  const { at, fade, clip, path, wire, arc, tile, bead, tick, mono, progress, axis, pull, radialInput } =
    AriaMotion.studio;
  const define = AriaMotion.studio.group("Workspace", "workspace");
  const { sin, cos, abs, PI } = Math;

  const rows = ["Write", "Sketch", "Read", "Walk"];
  const order = axis(61, 241, "y");
  define(
    {
      id: "ribbon",
      name: "Ribbon reorder",
      hint: "Drag the Write row",
      states: rows.map((_, i) => "Write in slot " + (i + 1)),
      signals: ["follower", "pressure"],
      channel: "Insertion slot",
      drag: order,
      tap: order,
      touch: "none",
      period: 380,
      damping: 0.72,
      follow: 0.55,
      colors: ["Linen", "Sky"],
      knob: ["Lift", 20, 4, 32, 1, " px"],
      action: "Move Write up and down or choose a row. Drag back before release to restore the old order.",
      use: "Reprioritize one item while preserving the relative order of its neighbors.",
      principle:
        "The held ribbon traces a continuous position. Each displaced neighbor yields one slot only as its midpoint is crossed. A trailing lateral offset expresses tension.",
    },
    (c, s, lift, k) => {
      const u = 3 * s.f;
      for (let n = 0; n < 4; n++) {
        const y = 61 + n * 60;
        mono(c, String(n + 1).padStart(2, "0"), 69, y, 14, k.ink);
        box(c, 96, y - 24, 290, 48, 13, alpha(k.ink, 0.07));
      }
      function row(i, y, active) {
        const fg = active ? k.paper : k.ink;
        const gap = active ? clamp(s.p + abs(s.f - s.lag) * 5) : 0;
        at(c, 241 + gap * lift, y, active ? (s.f - s.lag) * 0.13 : 0, () => {
          tile(c, -145, -24, 290, 48, 13, active ? k.a : k.paper, 0.5 + gap);
          circle(c, -119, 0, 8, null, fg, 1.8);
          label(c, rows[i], -94, 1, 17, fg, 580, "left");
          for (let j = 0; j < 6; j++) circle(c, 115 + (j % 2) * 7, Math.floor(j / 2) * 6 - 6, 1.5, fg);
        });
      }
      for (let i = 1; i < 4; i++) row(i, 61 + 60 * (i - progress(u, i - 0.9, i - 0.1)), false);
      row(0, 61 + u * 60, true);
    }
  );

  define(
    {
      id: "handoff",
      name: "Window handoff",
      hint: "Cross the window boundary",
      states: ["Inbox", "Planner"],
      signals: ["follower", "pressure"],
      channel: "Transfer",
      period: 500,
      damping: 0.92,
      drag: pull(219),
      release: (t, p, origin) => +(origin ? t >= 0.43 : t > 0.57),
      colors: ["Midnight", "Harbor"],
      knob: ["Outline gap", 8, 2, 14, 1, " px"],
      action:
        "Drag the note between the two miniature windows. Release more than halfway into the other pane, or tap to transfer.",
      use: "Preview a cross-window move. Both mock windows live inside the canvas.",
      principle:
        "The original placeholder remains occupied during the drag. A dotted landing outline tightens on the receiver. A separate bridge follows the note across the gutter.",
    },
    (c, s, gap, k) => {
      const t = s.f,
        z = sin(t * PI);
      for (let i = 0; i < 2; i++) {
        const x = 29 + 221 * i;
        const focus = i ? t : 1 - t;
        tile(c, x, 53, 201, 194, 16, k.paper, 1);
        box(c, x, 53, 201, 194, 16, null, alpha(k.d, 0.18 + 0.67 * focus), 1 + focus);
        for (let j = 0; j < 3; j++) circle(c, x + 17 + j * 11, 72, 3, alpha(k.ink, 0.35));
        mono(c, i ? "PLANNER" : "INBOX", x + 184, 73, 12, k.ink, "right");
        line(c, x, 91, x + 201, 91, alpha(k.ink, 0.13));
        const offset = gap * (1 - focus);
        c.setLineDash([6, 5]);
        box(
          c,
          x + 26 - offset,
          124 - offset,
          149 + 2 * offset,
          73 + 2 * offset,
          12,
          alpha(k.d, 0.09),
          alpha(k.d, 0.43 + focus * 0.57),
          2
        );
        c.setLineDash([]);
        mono(c, i ? "DROP HERE" : "RETURN", x + 100, 161, 11, k.ink);
        if (i === s.value && s.p > 0) box(c, x + 27, 125, 147, 71, 10, alpha(k.b, s.p * 0.15));
      }
      fade(c, z, () => {
        const x = 129 + 221 * s.lag;
        wire(
          c,
          [
            [x, 160],
            [240, 73, 129 + 221 * t, 160 - 43 * z],
          ],
          alpha(k.b, 0.54),
          3
        );
      });
      at(
        c,
        129 + 221 * t,
        160 - 44 * z,
        -0.092 * z,
        () => {
          tile(c, -74, -36, 148, 72, 11, k.b, 1.4 + z);
          box(c, -58, -20, 6, 39, 3, k.bottom);
          label(c, "Plan trip", -40, -9, 17, k.bottom, 650, "left");
          mono(c, "FRI  09:30", -40, 12, 12, k.bottom, "left");
        },
        1 + 0.07 * z
      );
    }
  );

  const split = axis(144, 332);
  define(
    {
      id: "bento",
      name: "Bento resize",
      hint: "Slide the shared divider",
      states: ["Narrow", "Balanced", "Wide"],
      initial: 1,
      channel: "Split width",
      drag: split,
      tap: split,
      period: 460,
      colors: ["Lagoon", "Iris"],
      knob: ["Gutter", 12, 6, 26, 2, " px"],
      action: "Slide the central seam to resize both columns. Release to snap to one of three width presets.",
      use: "Test responsive panels. The chart, heading and compact task list must all fit after a resize.",
      principle:
        "One width owns both columns. Text switches at measured thresholds. Bar positions and the lower cards recompute from the same seam every frame.",
    },
    (c, s, gap, k) => {
      const x = 144 + 188 * s.f,
        w = x - 32 - gap / 2,
        u = x + gap / 2,
        r = 448 - u;
      tile(c, 32, 35, w, 230, 21, k.ink, 1);
      mono(c, "WEEK", 49, 62, 14, k.paper, "left");
      label(c, w < 144 ? "14 h" : "14 h 27 m", 48, 96, w < 175 ? 21 : 28, k.paper, 650, "left");
      const step = (w - 29) / 7;
      for (let i = 0; i < 7; i++) {
        const h = [47, 76, 65, 102, 71, 26, 42][i];
        box(c, 48 + i * step, 241 - h, step * 0.72, h, step * 0.36, i === 3 ? k.b : k.d);
      }
      tile(c, u, 35, r, 111, 18, k.paper);
      for (let i = 0; i < 3; i++) {
        const y = 63 + 27 * i;
        circle(c, u + 21, y, 6, i === 0 ? k.a : null, k.a, 1.6);
        if (!i) tick(c, u + 21, y, 3.4, k.paper);
        label(c, rows[i], u + 36, y, 14, k.ink, 550, "left");
        if (r > 152) mono(c, ["08:00", "11:15", "12:30"][i], 432, y, 12, k.ink, "right");
      }
      const y = 146 + gap;
      tile(c, u, y, r, 265 - y, 18, k.a);
      const cy = (265 + y) / 2;
      arc(c, u + 42, cy, 23, -PI / 2, PI * 1.03, k.paper, 5);
      mono(c, "76", u + 42, cy, 13, k.paper);
      fade(c, progress(r, 132, 178), () => label(c, "Goals", u + 83, cy, 17, k.paper, 600, "left"));
      box(c, x - 5, 125, 10, 50, 5, k.paper, k.ink, 1.5);
      line(c, x, 140, x, 160, k.ink, 2.3);
    }
  );

  define(
    {
      id: "receipt",
      name: "Reflow receipt",
      hint: "Pull out the breakdown",
      states: ["Total", "Itemized"],
      channel: "Paper feed",
      drag: pull(108, "dy"),
      touch: "none",
      period: 560,
      colors: ["Persimmon", "Moss"],
      knob: ["Line spacing", 26, 21, 30, 1, " px"],
      action: "Pull the receipt down to expose the entries. Push it back or tap to collapse.",
      use: "Offer an itemized focus report under a compact total. The total stays visible even when the list is closed.",
      principle:
        "The bottom edge advances with a spring. A clipped list emerges from the printer mouth as the total moves down. Perforations keep their size as the paper length changes.",
    },
    (c, s, spacing, k) => {
      const length = 78 + s.f * (spacing * 4 + 12),
        end = 65 + length;
      tile(c, 79, 25, 322, 61, 19, k.ink, 1.6);
      box(c, 101, 50, 278, 20, 10, "#110f12");
      circle(c, 366, 38, 3, k.b);
      path(
        c,
        [[110, 59], [370, 59], ...Array.from({ length: 53 }, (_, i) => [370 - 5 * i, end + (i % 2 ? 7 : 0)])],
        vertical(c, 57, end, blend(k.ink, k.paper, 0.55), [0.16, k.paper], k.paper)
      );
      clip(c, 110, 81, 260, length - 78, 0, () => {
        for (let i = 0; i < 4; i++) {
          const y = end - 74 - (3 - i) * spacing;
          label(c, rows[i], 131, y, 15, k.ink, 500, "left");
          mono(c, [45, 30, 25, 10][i] + " min", 349, y, 14, k.ink, "right");
        }
      });
      c.setLineDash([4, 4]);
      line(c, 129, end - 52, 351, end - 52, alpha(k.ink, 0.44), 1.6);
      c.setLineDash([]);
      mono(c, "TOTAL", 131, end - 30, 15, k.ink, "left");
      mono(c, "110 min", 349, end - 30, 19, k.ink, "right");
      line(c, 224, end - 10, 256, end - 10, k.a, 4);
    }
  );

  const duration = axis(131, 277);
  define(
    {
      id: "cascade",
      name: "Schedule cascade",
      hint: "Stretch the focus block",
      max: 6,
      initial: 1,
      jump: 4,
      format: n => 15 + n * 5 + " min",
      channel: "Focus duration",
      drag: duration,
      tap: duration,
      period: 480,
      colors: ["Sky", "Petal"],
      knob: ["Buffer", 5, 0, 9, 1, " px"],
      action:
        "Drag the right edge of Focus to extend it. Releases snap to five minutes. Follow the tasks below as their free gaps disappear.",
      use: "Preview the downstream effect of a longer session before requesting a schedule edit.",
      principle:
        "Each later block starts at the maximum of its preferred time and the previous block end plus a buffer. A residual marker shows each displacement. This is a local illustration.",
    },
    (c, s, buffer, k) => {
      tile(c, 28, 39, 424, 222, 19, k.paper);
      for (let i = 0; i <= 5; i++) {
        const x = 58 + 73 * i;
        mono(c, ["9:00", "9:15", "9:30", "9:45", "10:00", "10:15"][i], x, 65, 11, k.ink);
        line(c, x, 81, x, 243, alpha(k.ink, 0.13), 1);
      }
      const end = 131 + 146 * s.f;
      const first = Math.max(189, end + buffer),
        last = Math.max(276, first + 64 + buffer);
      for (const [i, x, w, title, col] of [
        [0, 58, end - 58, "Focus", k.a],
        [1, first, 64, "Walk", k.ink],
        [2, last, 73, "Read", k.d],
      ]) {
        const y = 90 + i * 52,
          start = [58, 189, 276][i];
        if (i) {
          box(c, start, y, w, 42, 11, alpha(k.ink, 0.065));
          if (x > start + 3) line(c, start, y + 21, x, y + 21, alpha(k.ink, 0.6), 1.8);
        }
        box(c, x, y, w, 42, 11, col);
        label(c, title, x + 11, y + 21, 14, k.paper, 600, "left");
        if (i === 0) {
          line(c, end - 9, y + 13, end - 9, y + 29, k.paper, 2.8);
          if (w > 138) mono(c, 15 + Math.round(6 * s.f) * 5 + "m", end - 22, y + 22, 13, k.paper, "right");
        }
      }
    }
  );

  const notePoints = [
    [104, 89],
    [235, 77],
    [352, 97],
    [145, 209],
    [279, 204],
  ];
  define(
    {
      id: "lasso",
      name: "Lasso bundle",
      hint: "Loop three notes together",
      states: ["Scattered", "Grouped"],
      channel: "Selection loop",
      drag: pull(235),
      period: 780,
      colors: ["Iris", "Lagoon"],
      knob: ["Stack offset", 13, 5, 22, 1, " px"],
      action:
        "Sweep right to trace a sample selection and group the left three notes. Reverse to return each note to its original location.",
      use: "Show why a subset of notes belongs in a group without hiding the other notes.",
      principle:
        "A progressively drawn loop marks the selection before any note moves. Stored origins and staggered targets let three paper squares stack and separate reversibly.",
    },
    (c, s, step, k) => {
      const gather = progress(s.f, 0.75, 0.98);
      const lineLength = progress(s.f, 0, 0.44);
      fade(c, lineLength * (1 - progress(s.f, 0.53, 0.85)), () => {
        c.save();
        c.beginPath();
        c.moveTo(44, 63);
        c.bezierCurveTo(77, 8, 302, -6, 287, 88);
        c.bezierCurveTo(244, 156, 228, 141, 207, 223);
        c.bezierCurveTo(187, 326, 35, 227, 44, 63);
        c.setLineDash([820 * lineLength, 1000]);
        finish(c, alpha(k.a, 0.09), k.ink, 2.2);
        c.restore();
      });
      const order = [2, 4, 0, 1, 3];
      order.forEach((i, j) => {
        const [x, y] = notePoints[i];
        const d = j - 3;
        const v = j < 2 ? 0 : progress(s.f, 0.28 + 0.065 * (j - 2), 0.84 + 0.07 * (j - 2));
        const col = [k.a, k.b, k.paper, k.d, k.paper][i];
        const fg = i === 0 || i === 3 ? k.paper : k.ink;
        at(c, mix(x, 151 + d * step, v), mix(y, 149 - d * step, v), mix((i % 2 ? 1 : -1) * 0.094, d * 0.03, v), () => {
          tile(c, -46, -37, 92, 74, 8, col, 1);
          mono(c, "0" + (i + 1), -31, -16, 12, fg, "left");
          box(c, -31, 0, 58, 5, 2, alpha(fg, 0.85));
          box(c, -31, 13, 39, 4, 2, alpha(fg, 0.44));
        });
      });
      fade(c, gather, () => {
        circle(c, 205, 109, 17, k.ink, k.paper, 2);
        mono(c, "3", 205, 109, 16, k.paper);
        mono(c, "BUNDLE", 153, 226, 13, k.ink);
      });
    }
  );

  define(
    {
      id: "archive",
      name: "Archive slot",
      hint: "Feed a page into the tray",
      states: ["Open note", "Archived"],
      channel: "Feed depth",
      drag: pull(133, "dy"),
      touch: "none",
      period: 660,
      colors: ["Cobalt", "Harbor"],
      knob: ["Lid travel", 22, 10, 35, 1, " px"],
      action: "Drag down to store the note. Pull up or tap the tray to return it. Nothing is deleted.",
      use: "Park a finished task, preserving its destination as a persistent undo affordance.",
      principle:
        "A rear rim and front lip mask a sliding card. The lid follows a bell-shaped excursion. Once the last edge crosses the rim, the tray count changes.",
    },
    (c, s, travel, k) => {
      const t = s.f,
        lift = sin(t * PI);
      const y = 181 - lift * travel;
      tile(c, 127, y - 5, 226, 65, 17, k.paper, 1.5);
      box(c, 136, y + 4, 208, 41, 12, k.bottom);
      clip(c, 100, 0, 280, 218, 0, () => {
        const cy = 106 + 185 * progress(t, 0.07, 0.9);
        at(
          c,
          240,
          cy,
          -0.065 * (1 - t),
          () => {
            tile(c, -74, -78, 148, 156, 10, k.ink, 1.2);
            box(c, -53, -56, 45, 26, 5, k.b);
            mono(c, "04", -30, -42, 15, k.bottom);
            for (let i = 0; i < 4; i++) box(c, -53, -10 + i * 17, [103, 88, 104, 58][i], 5, 2, alpha(k.bottom, 0.56));
          },
          1 - 0.06 * lift
        );
      });
      path(
        c,
        [
          [124, 188],
          [356, 188],
          [343, 252],
          [342, 264, 329, 264],
          [151, 264],
          [138, 264, 137, 252],
        ],
        vertical(c, 188, 264, k.a, blend(k.a, k.bottom, 0.24))
      );
      box(c, 119, 182, 242, 13, 6, k.ink);
      box(c, 185, 206, 110, 36, 10, k.bottom);
      mono(c, "FILED  0" + (t > 0.74 ? "4" : "3"), 240, 224, 14, k.ink);
      fade(c, progress(t, 0.67, 0.98), () => tick(c, 240, 105, 26, k.a));
    }
  );

  const dock = axis(90, 390);
  define(
    {
      id: "dock",
      name: "Magnetic dock",
      hint: "Glide over a tool",
      states: ["Notes", "Timer", "Focus", "Files", "Stats"],
      initial: 1,
      jump: 2,
      drag: dock,
      tap: dock,
      signals: ["follower"],
      channel: "Tool index",
      period: 400,
      damping: 0.72,
      colors: ["Midnight", "Mulberry"],
      knob: ["Magnification", 43, 16, 55, 1, "%"],
      action: "Slide horizontally or tap a tool. The selected tile enlarges while its neighbors shift to make room.",
      use: "Magnify a tightly packed launcher without letting the enlarged item overlap its neighbors.",
      principle:
        "A Gaussian weight scales five tools. Prefix sums of their actual widths solve the layout. Hit testing stays fixed so a moving icon cannot steal the selection.",
    },
    (c, s, scale, k) => {
      const center = 4 * s.f;
      const sizes = Array.from(
        { length: 5 },
        (_, i) => 59 * (1 + (scale / 100) * Math.exp(-((i - center) ** 2) / 0.66))
      );
      const total = sizes.reduce((a, b) => a + b, 0) + 40;
      let x = (480 - total) / 2;
      tile(c, x - 18, 120, total + 36, 112, 28, alpha(k.paper, 0.92), 1.4);
      sizes.forEach((w, i) => {
        const cx = x + w / 2,
          cy = 170 - (w - 59) * 1.6;
        const color = [k.b, k.a, k.d, k.ink, k.b][i];
        at(
          c,
          cx,
          cy,
          clamp((s.f - s.lag) * 0.15, -0.08, 0.08),
          () => {
            tile(c, -29, -29, 58, 58, 15, color, 1);
            const d = k.bottom;
            if (i === 0) {
              box(c, -12, -15, 24, 30, 4, null, d, 2.5);
              for (let j = -1; j < 2; j++) line(c, -6, j * 6, 6, j * 6, d, 2);
            } else if (i === 1) {
              circle(c, 0, 2, 13, null, d, 2.5);
              line(c, 0, 2, 7, -5, d, 2.6);
              line(c, -4, -15, 4, -15, d, 3);
            } else if (i === 2) {
              circle(c, 0, 0, 14, null, d, 2.5);
              circle(c, 0, 0, 6, d);
            } else if (i === 3) {
              path(
                c,
                [
                  [-16, -12],
                  [-2, -12],
                  [1, -7],
                  [16, -7],
                  [16, 12],
                  [-16, 12],
                ],
                d
              );
              line(c, -12, -3, 11, -3, color, 2);
            } else {
              for (let j = 0; j < 3; j++) line(c, -11 + j * 11, 11, -11 + j * 11, [0, -12, -5][j], d, 5);
            }
          },
          w / 59
        );
        const strength = 1 - smooth(abs(i - center));
        fade(c, strength, () => {
          circle(c, cx, 214, 3.5, k.ink);
          mono(c, ["NOTES", "TIMER", "FOCUS", "FILES", "STATS"][i], cx, cy - w / 2 - 24, 14, k.ink);
        });
        x += w + 10;
      });
    }
  );

  const imageX = axis(127, 353);
  define(
    {
      id: "wrap",
      name: "Flow around",
      hint: "Move the circular figure",
      max: 100,
      initial: 8,
      jump: 54,
      format: n => n + "% across",
      signals: ["pressure"],
      channel: "Figure position",
      drag: imageX,
      tap: imageX,
      period: 540,
      colors: ["Linen", "Sky"],
      knob: ["Clearance", 12, 3, 22, 1, " px"],
      action: "Move the illustration through a page. Pause at the middle to watch line lengths adapt on both sides.",
      use: "Preview text exclusion before placing a floating timer or embedded figure.",
      principle:
        "Each line samples the horizontal chord of a padded circle. Only the two complementary intervals may hold strokes. The illustration itself never masks a full line of text.",
    },
    (c, s, space, k) => {
      tile(c, 47, 24, 386, 252, 17, k.paper, 1.4);
      label(c, "Field report", 71, 58, 24, k.ink, 650, "left");
      mono(c, "05 / 12", 407, 57, 13, k.ink, "right");
      const x = 127 + 226 * s.f,
        y = 166 - 19 * sin(PI * s.f),
        radius = 52 + space;
      const rng = seeded(12);
      for (let n = 0; n < 12; n++) {
        const v = 83 + n * 15;
        const half = Math.sqrt(Math.max(0, radius ** 2 - (v - y) ** 2));
        function segment(a, b) {
          if (b - a > 8) box(c, a, v - 3, b - a, 6, 3, alpha(k.ink, 0.22 + 0.13 * rng()));
        }
        const end = [407, 403, 404, 368][n % 4];
        if (!half) segment(71, end);
        else {
          segment(71, Math.min(x - half, end));
          segment(Math.max(71, x + half), end);
        }
      }
      circle(c, x, y, 52, k.a);
      c.save();
      c.clip();
      circle(c, x + 18, y - 15, 18, k.b);
      path(
        c,
        [
          [x - 60, y + 20],
          [x - 17, y - 23],
          [x + 17, y + 13],
          [x + 37, y - 8],
          [x + 64, y + 17],
          [x + 57, y + 57],
          [x - 57, y + 57],
        ],
        k.ink
      );
      path(
        c,
        [
          [x - 60, y + 38],
          [x - 28, y + 6],
          [x + 5, y + 33],
          [x + 31, y + 8],
          [x + 58, y + 28],
          [x + 58, y + 60],
          [x - 58, y + 60],
        ],
        k.d
      );
      c.restore();
      fade(c, s.p, () => circle(c, x, y, radius - 1, null, k.a, 1.5));
    }
  );
})();
