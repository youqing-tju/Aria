// Reading position, wayfinding and reversible movement through local documents.
(() => {
  "use strict";
  const { clamp, mix, smooth, tau, seeded } = AriaMotion;
  const { blend, alpha, ramp, vertical, radial, finish, box, oval, circle, line, label, glow, star, grain } =
    AriaMotion.paint;
  const { at, fade, clip, path, wire, arc, tile, bead, tick, mono, progress, axis, pull, radialInput } =
    AriaMotion.studio;
  const define = AriaMotion.studio.group("Navigation", "navigation");
  const { sin, cos, abs, PI } = Math;

  const tabs = axis(96, 384);
  const destinations = ["Start", "Garden", "River", "Home"];
  define(
    {
      id: "direction",
      name: "Direction ribbon",
      hint: "Follow a folded route",
      states: destinations,
      drag: tabs,
      tap: tabs,
      jump: 2,
      period: 580,
      channel: "Waypoint",
      colors: ["Sky", "Moss"],
      knob: ["Ribbon width", 14, 6, 24, 1, " px"],
      action: "Pick a stop or move horizontally. Follow the arrow as it changes heading at each corner.",
      use: "Give a short, non-linear route a visible direction of travel and persistent stops.",
      principle:
        "Arc length along each straight segment is mapped to one navigation step. The arrow blends adjacent headings near bends. The ribbon retains the previously covered path.",
    },
    (c, s, width, k) => {
      const points = [
        [96, 186],
        [192, 79],
        [288, 177],
        [384, 85],
      ];
      const q = 3 * s.f,
        i = Math.min(2, Math.floor(q)),
        f = q - i;
      const [x, y] = points[i].map((v, j) => mix(v, points[i + 1][j], f));
      tile(c, 36, 29, 408, 242, 22, k.paper);
      clip(c, 36, 29, 408, 242, 22, () => {
        for (let j = 0; j < 12; j++) line(c, 15 + j * 44, 30, j * 44 - 82, 270, k.top, 14);
        wire(
          c,
          [
            [268, 12],
            [353, 133, 184, 122, 240, 298],
          ],
          k.bottom,
          30
        );
        wire(c, points, alpha(k.ink, 0.13), width + 9);
        wire(c, points, k.paper, width + 3);
        wire(c, [...points.slice(0, i + 1), [x, y]], k.a, width);
        for (let j = 0; j < 4; j++) {
          const [u, v] = points[j];
          circle(c, u, v, 11, j <= q ? k.a : k.bottom, k.paper, 3);
          label(c, destinations[j], u, v + (j % 2 ? -29 : 30), 14, k.ink, 610);
        }
        const heading = j => Math.atan2(points[j + 1][1] - points[j][1], 96);
        const a =
          heading(0) +
          (heading(1) - heading(0)) * progress(q, 0.8, 1.2) +
          (heading(2) - heading(1)) * progress(q, 1.8, 2.2);
        at(c, x, y, a, () => {
          circle(c, 0, 0, 22, k.ink, k.paper, 3);
          path(
            c,
            [
              [-10, -11],
              [15, 0],
              [-10, 11],
              [-5, 0],
            ],
            k.paper
          );
        });
      });
    }
  );

  const chapters = ["Prologue", "Sowing", "Roots", "Leaves", "Flower", "Seed"];
  const chapter = p => clamp(Math.floor((p.x - 62) / 58) / 5);
  define(
    {
      id: "chapter",
      name: "Pixel chapter map",
      hint: "Jump between chapters",
      states: chapters,
      initial: 1,
      jump: 2,
      drag: chapter,
      tap: chapter,
      period: 540,
      signals: ["follower"],
      channel: "Reading stop",
      colors: ["Midnight", "Harbor"],
      knob: ["Pixel gap", 2, 0, 5, 1, " px"],
      action:
        "Tap a cluster or drag across all six. The lit cells mark reading progress and the flag names the active chapter.",
      use: "Show chapter length as a count of units and provide larger jump targets than a thin scrollbar.",
      principle:
        "Five pixel columns form each chapter. A continuous cursor propagates through the current group. The flag follows the group center on a separate spring.",
    },
    (c, s, gap, k) => {
      const q = s.f * 5,
        current = Math.round(q);
      const heights = [3, 6, 9, 5, 8, 4];
      const x = 94 + s.lag * 290;
      for (let i = 0; i < 6; i++) {
        const h = heights[i];
        for (let row = 0; row < h; row++)
          for (let j = 0; j < 5; j++) {
            const n = (row * 5 + j) / (h * 5);
            const t = progress(q - i + 1, n - 0.12, n + 0.08);
            const pulse = sin(t * PI) * 5;
            const color = blend(k.paper, i === current ? k.b : k.a, t);
            box(c, 70 + 58 * i + j * 10, 208 - row * 11 - pulse, 10 - gap, 10 - gap, 1, color);
          }
        mono(c, "0" + (i + 1), 94 + i * 58, 242, 13, i === current ? k.b : k.ink);
      }
      const flagY = 55 + abs(s.f - s.lag) * 24;
      line(c, x, flagY, x, 205 - 11 * (heights[current] - 1), k.b, 1.8);
      box(c, x - 52, flagY - 17, 104, 34, 7, k.b);
      label(c, chapters[current], x, flagY, 15, k.bottom, 620);
      star(c, x, flagY + 28, 8, k.b);
    }
  );

  const tide = axis(236, 77, "y");
  define(
    {
      id: "tide",
      name: "Scroll tide",
      hint: "Raise the reading tide",
      max: 100,
      initial: 16,
      jump: 47,
      format: n => n + "% read",
      signals: ["follower"],
      channel: "Waterline",
      drag: tide,
      tap: tide,
      touch: "none",
      period: 660,
      follow: 0.62,
      trail: 0.56,
      colors: ["Lagoon", "Sky"],
      knob: ["Wave height", 16, 3, 28, 1, " px"],
      action: "Drag upward through the page gauge. Choose a height to jump to that percentage.",
      use: "Represent saved reading progress with a quiet waterline. The percentage stays readable above and below it.",
      principle:
        "An incoming wave and a delayed counter-wave enclose the fill. The same text is painted twice through complementary masks, preserving contrast as the water rises.",
    },
    (c, s, height, k) => {
      const level = 236 - s.f * 159;
      const wave = (x, lag) =>
        level + height * (0.15 + clamp(abs(s.phase - s.tail) * 3)) * sin((x - 90) * 0.026 + lag * tau);
      const surface = lag => [
        [91, 260],
        ...Array.from({ length: 76 }, (_, j) => [91 + 4 * j, wave(91 + 4 * j, lag)]),
        [391, 260],
      ];
      tile(c, 92, 35, 296, 230, 32, k.paper, 1.8);
      function reading(color) {
        label(c, Math.round(s.f * 100) + "%", 240, 145, 63, color, 670);
        mono(c, "READING", 240, 191, 14, color);
        for (let i = 0; i <= 10; i++) {
          const y = 236 - 15.9 * i;
          line(c, 110, y, i % 5 ? 117 : 126, y, color, 1.7);
        }
      }
      clip(c, 96, 39, 288, 222, 29, () => {
        reading(k.ink);
        path(c, surface(s.tail + 0.43), alpha(k.a, 0.26));
        c.save();
        path(c, surface(s.f), k.a);
        c.clip();
        reading(k.paper);
        c.restore();
        const x = 346,
          y = wave(x, s.f);
        at(c, x, y - 5, 0.34 * cos(x * 0.026 + s.f * tau), () => {
          path(
            c,
            [
              [-18, 0],
              [18, 0],
              [10, 9],
              [-10, 9],
            ],
            k.ink
          );
          path(
            c,
            [
              [0, -25],
              [0, -3],
              [-15, -3],
            ],
            k.b
          );
          line(c, 1, 0, 1, -27, k.ink, 1.6);
        });
      });
    }
  );

  define(
    {
      id: "pendulum",
      name: "Pendulum bookmark",
      hint: "Mark either page",
      states: ["Left page", "Right page"],
      signals: ["follower"],
      channel: "Spine attachment",
      drag: pull(164),
      tap: (p, start, opt, v) => (abs(p.x - 240) < 20 ? 1 - v : +(p.x > 240)),
      period: 480,
      follow: 0.67,
      trail: 0.46,
      colors: ["Petal", "Linen"],
      knob: ["Cord length", 141, 96, 145, 1, " px"],
      action: "Move the page marker horizontally. Let go to pin it on the nearer side and watch the weight catch up.",
      use: "Keep a physical cue for the last marked page when a two-page reading view is open.",
      principle:
        "The pin follows the selected page. Its delayed displacement drives a bounded swing angle. A rigid cord computes the charm position, including its vertical lift.",
    },
    (c, s, length, k) => {
      tile(c, 53, 49, 374, 211, 12, k.ink, 2);
      for (const j of [-1, 1])
        at(
          c,
          240,
          148,
          0,
          () => {
            path(
              c,
              [
                [0, -85],
                [75, -110, 120, -103, 173, -92],
                [173, 94],
                [73, 79, 33, 93, 0, 101],
              ],
              ramp(c, 0, 0, 170, 0, k.bottom, k.paper, k.paper)
            );
            for (let n = 0; n < 10; n++) {
              const y = -54 + n * 13;
              wire(
                c,
                [
                  [18, y],
                  [63, y - 9, 110, y - 11, n % 4 === 3 ? 121 : 151, y - 7],
                ],
                alpha(k.ink, 0.17),
                3.5
              );
            }
          },
          j,
          1
        );
      for (const j of [-1, 1]) mono(c, j === -1 ? "34" : "35", 240 + j * 90, 224, 13, k.ink);
      const x = 155 + 170 * s.f;
      at(c, x, 54, clamp((s.phase - s.tail) * 1.25, -0.88, 0.88), () => {
        line(c, 0, 0, 0, length, alpha(k.ink, 0.15), 13);
        line(c, 0, 0, 0, length, k.a, 8);
        at(c, 0, length, 0.72, () => {
          box(c, -15, -15, 30, 30, 6, k.b, k.ink, 1.4);
          star(c, 0, 0, 10, k.ink);
        });
      });
      bead(c, x, 54, 8, k.a);
    }
  );

  const headings = ["A", "B", "C", "D", "E"];
  const directory = [
    ["Acorn", "Air", "April"],
    ["Bay", "Birch", "Brook"],
    ["Cedar", "Clay", "Cloud"],
    ["Dawn", "Dew", "Dune"],
    ["Earth", "Elm", "Ember"],
  ];
  const thumb = axis(63, 237, "y");
  define(
    {
      id: "alphabet",
      name: "Alphabet rail",
      hint: "Scrub the right margin",
      states: headings.map(x => "Section " + x),
      drag: thumb,
      tap: thumb,
      touch: "none",
      signals: ["pressure"],
      channel: "Letter index",
      period: 360,
      damping: 0.81,
      colors: ["Iris", "Moss"],
      knob: ["Thumb reach", 56, 20, 83, 1, " px"],
      action: "Slide vertically along the rail or tap a letter. Type A through E to jump to a section.",
      shortcut: key => (headings.includes(key.toUpperCase()) ? headings.indexOf(key.toUpperCase()) : null),
      use: "Jump through a short directory without repeated swipes or an onscreen keyboard.",
      principle:
        "A letter bubble leans away from the finger. The rail locally expands near it. A clipped vertical stack streams whole sections past the reading slot.",
    },
    (c, s, reach, k) => {
      const q = 4 * s.f;
      tile(c, 65, 24, 350, 252, 19, k.paper, 1.4);
      clip(c, 81, 39, 220, 222, 15, () => {
        for (let i = 0; i < 5; i++) {
          const y = 60 + (i - q) * 222;
          if (y > 270 || y < -180) continue;
          mono(c, headings[i], 99, y, 20, k.a, "left");
          for (let j = 0; j < 3; j++) {
            const cy = y + 50 + 55 * j;
            circle(c, 116, cy, 17, [k.b, k.a, k.d][j]);
            star(c, 116, cy, 8, k.paper);
            label(c, directory[i][j], 147, cy, 18, k.ink, 560, "left");
            line(c, 147, cy + 26, 268, cy + 26, k.bottom);
          }
        }
      });
      box(c, 365, 43, 32, 214, 16, k.top);
      for (let i = 0; i < 5; i++) {
        const delta = i - q;
        const y = 63 + 43.5 * i + 7 * sin(clamp(delta, -1, 1) * PI) * s.p;
        mono(c, headings[i], 381, y, 14, k.ink);
      }
      const y = 63 + q * 43.5,
        x = 343 - reach * s.p;
      path(
        c,
        [
          [x, y - 18],
          [359, y - 7],
          [366, y],
          [359, y + 7],
          [x, y + 18],
        ],
        k.a
      );
      circle(c, x, y, 22 + 6 * s.p, k.a);
      mono(c, headings[Math.round(q)], x, y, 21, k.paper);
    }
  );

  const topic = axis(101, 379);
  define(
    {
      id: "underline",
      name: "Elastic underline",
      hint: "Skip across the tabs",
      states: ["Notes", "Today", "Saved", "More"],
      initial: 0,
      jump: 2,
      drag: topic,
      tap: topic,
      period: 360,
      follow: 0.53,
      trail: 0.65,
      signals: ["follower"],
      channel: "Active tab",
      colors: ["Linen", "Sky"],
      knob: ["Tail length", 87, 10, 110, 1, "%"],
      action:
        "Tap a tab several positions away or drag directly between them. Reverse while the underline is stretched.",
      use: "Help the eye follow a large tab jump without moving the navigation labels.",
      principle:
        "One end follows the lead spring. A second spring follows behind. Sorting their coordinates allows direction changes without a negative width.",
    },
    (c, s, tail, k) => {
      const topics = ["Notes", "Today", "Saved", "More"];
      tile(c, 48, 62, 384, 176, 22, k.paper, 1.3);
      line(c, 49, 128, 431, 128, k.bottom);
      const x = 101 + s.phase * 278,
        b = x + (278 * (s.tail - s.phase) * tail) / 100;
      const stretch = abs(x - b);
      const h = 6 - 2.5 * clamp(stretch / 120);
      box(c, Math.min(x, b) - 24, 128 - h / 2, stretch + 48, h, 3, k.a);
      for (let i = 0; i < 4; i++) {
        const u = 101 + (i * 278) / 3,
          strength = 1 - clamp(abs(s.f * 3 - i));
        label(c, topics[i], u, 96, 16, blend(k.ink, k.a, strength), 590);
      }
      const index = Math.round(3 * s.f);
      circle(c, 98, 182, 24, [k.a, k.b, k.d, k.ink][index]);
      mono(c, ["12", "04", "07", "03"][index], 98, 182, 15, k.paper);
      label(c, ["Recent drafts", "Due today", "Bookmarked", "Collections"][index], 140, 170, 19, k.ink, 600, "left");
      box(c, 140, 191, [127, 92, 189, 157][index], 7, 3, k.bottom);
    }
  );

  const viewport = axis(70, 230, "y");
  define(
    {
      id: "minimap",
      name: "Document minimap",
      hint: "Drag the overview window",
      max: 35,
      initial: 4,
      jump: 15,
      format: n => "Lines " + (n + 1) + "–" + (n + 10),
      channel: "First line",
      drag: viewport,
      tap: viewport,
      touch: "none",
      period: 460,
      damping: 0.94,
      colors: ["Charcoal", "Midnight"],
      knob: ["Column gap", 13, 4, 22, 1, " px"],
      action:
        "Move the highlighted window in the overview. Arrow keys move by one line. The main pane shows ten lines at a time.",
      use: "Seek within a long structured note. Nearby highlights in the overview indicate where a new section starts.",
      principle:
        "A single logical first-line offset drives two scales. The miniature outline and the full view share seeded indentation and line lengths.",
    },
    (c, s, gap, k) => {
      const offset = s.f * 35;
      tile(c, 40, 32, 400, 236, 20, k.bottom, 1.2);
      const random = seeded(47);
      const lines = Array.from({ length: 45 }, (_, i) => [
        i % 8 ? 17 + Math.round(random() * 2) * 13 : 0,
        i % 8 ? 38 + random() * 111 : 124,
      ]);
      function contents(x, y, scale, full) {
        lines.forEach(([inset, w], i) => {
          const color = i % 8 ? (i % 4 ? k.ink : k.b) : k.d;
          const top = y + i * 20 * scale;
          if (full) mono(c, String(i + 1).padStart(2, "0"), x - 18, top + 4, 11, alpha(k.ink, 0.6), "right");
          box(c, x + inset * scale, top, w * scale, 7 * scale, 2 * scale, alpha(color, i % 8 ? 0.68 : 1));
          if (i % 3 === 1) box(c, x + (inset + w + 7) * scale, top, 34 * scale, 7 * scale, 2 * scale, k.a);
        });
      }
      clip(c, 55, 50, 286, 200, 5, () => contents(98, 57 - 20 * offset, 1, true));
      const x = 352 + gap;
      line(c, 345, 49, 345, 251, alpha(k.ink, 0.23));
      contents(x, 49, 0.225, false);
      const top = 47 + 4.5 * offset;
      box(c, x - 6, top, 62, 48, 6, alpha(k.a, 0.21), k.a, 2);
      for (const y of [top, top + 48]) line(c, x + 18, y, x + 32, y, k.a, 3);
    }
  );

  const folders = ["Library", "Studio", "Sketches", "Iris"];
  define(
    {
      id: "tunnel",
      name: "Folder tunnel",
      hint: "Step into a folder",
      states: folders,
      period: 620,
      damping: 0.98,
      drag: pull(-234),
      channel: "Hierarchy depth",
      colors: ["Harbor", "Mulberry"],
      knob: ["Depth ratio", 45, 34, 58, 1, "%"],
      action:
        "Tap to enter the next folder. Drag left to descend or right to step back. Use Home to return to the root.",
      use: "Navigate a shallow file tree while preserving where a child sits inside its parent.",
      principle:
        "Each depth has an exponential scale around the same vanishing point. Passing a depth promotes the child frame to the viewport and updates the breadcrumb.",
    },
    (c, s, ratio, k) => {
      const q = s.f * 3;
      box(c, 34, 27, 412, 245, 22, k.bottom);
      clip(c, 44, 76, 392, 186, 14, () => {
        for (let i = 0; i < 4; i++) {
          const r = (ratio / 100) ** (i - q);
          if (r > 3.8 || r < 0.06) continue;
          const fg = [k.a, k.b, k.d, k.ink][i];
          at(
            c,
            240,
            171,
            0,
            () => {
              box(c, -181, -83, 362, 166, 15, blend(k.paper, k.bottom, (i % 2) * 0.6), fg, 2.7);
              for (let j = 0; j < 3; j++)
                for (const sign of [-1, 1]) {
                  const u = sign * 144,
                    v = -45 + j * 46;
                  box(c, u - 16, v - 12, 32, 24, 4, alpha(fg, 0.48));
                  box(c, u - 16, v - 16, 13, 7, 2, fg);
                }
              mono(c, folders[i].toUpperCase(), 0, -64, 14, fg);
              if (i === 3) {
                for (let n = 0; n < 6; n++) at(c, 0, 4, (tau * n) / 6, () => oval(c, 0, -23, 10, 24, k.d));
                circle(c, 0, 4, 12, k.b);
              }
            },
            r
          );
        }
      });
      const active = Math.round(q);
      label(c, folders.slice(0, active + 1).join("  /  "), 56, 52, 15, k.ink, 550, "left");
      mono(c, active + 1 + "/4", 421, 52, 14, k.b, "right");
    }
  );

  const phrases = [
    "At first light",
    "the path turns",
    "toward the lake.",
    "A small boat",
    "waits beside",
    "the quiet reeds.",
    "We step in.",
  ];
  const focus = axis(61, 239, "y");
  define(
    {
      id: "line",
      name: "Reading lens",
      hint: "Guide the next line",
      states: phrases.map((_, i) => "Line " + (i + 1) + " of 7"),
      initial: 2,
      jump: 2,
      drag: focus,
      tap: focus,
      touch: "none",
      period: 460,
      channel: "Line focus",
      colors: ["Linen", "Petal"],
      knob: ["Type lift", 9, 3, 13, 1, " px"],
      action: "Drag downward through a passage. Use the arrow keys to move one line at a time.",
      use: "Emphasize a single line of a short note while retaining surrounding words for context.",
      principle:
        "A Gaussian weight raises type size locally. A smooth displacement pushes neighboring baselines apart. The first and last baselines are bounded by the page.",
    },
    (c, s, lift, k) => {
      const q = 6 * s.f;
      tile(c, 68, 16, 344, 268, 13, k.paper, 1.2);
      line(c, 117, 17, 117, 283, alpha(k.a, 0.27));
      const y = 61 + (q * 178) / 6;
      box(c, 126, y - 19, 265, 38, 9, alpha(k.b, 0.25));
      path(
        c,
        [
          [89, y - 6],
          [101, y],
          [89, y + 6],
        ],
        k.a
      );
      for (let i = 0; i < 7; i++) {
        const d = i - q,
          emphasis = Math.exp(-d * d * 1.4);
        const baseline = 61 + (i * 178) / 6 + Math.tanh(d * 1.5) * lift * 0.84;
        // Use a bounded set of font sizes during travel.
        const size = 16 + Math.round(4 * lift * emphasis) / 4;
        label(c, phrases[i], 135, baseline, size, blend(k.ink, k.a, emphasis), 550, "left");
      }
    }
  );
})();
