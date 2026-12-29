// Feedback that resolves to an inspectable result. No timers, audio or network calls.
(() => {
  "use strict";
  const { clamp, mix, smooth, tau, seeded } = AriaMotion;
  const { blend, alpha, ramp, vertical, radial, finish, box, oval, circle, line, label, glow, star, grain } =
    AriaMotion.paint;
  const { at, fade, clip, path, wire, arc, tile, bead, tick, mono, progress, axis, pull, radialInput } =
    AriaMotion.studio;
  const define = AriaMotion.studio.group("Feedback", "feedback");
  const { sin, cos, abs, PI } = Math;

  define(
    {
      id: "echo",
      name: "Echo undo",
      hint: "Undo a dismissed task",
      states: ["Dismissed", "Restored"],
      channel: "Return path",
      drag: pull(-191),
      period: 620,
      damping: 0.93,
      colors: ["Linen", "Petal"],
      knob: ["Afterimages", 4, 1, 7],
      action: "Tap Undo or pull left to return the missing task. Tap again to dismiss it along the same path.",
      use: "Show exactly where a restored task belongs when undoing a dismissal.",
      principle:
        "A quadratic return path links the undo affordance and a reserved slot. A bounded set of time-offset silhouettes indicates where the item traveled.",
    },
    (c, s, n, k) => {
      for (let i = 0; i < 3; i++) {
        const y = 56 + i * 66;
        const name = ["Read", "Water lilies", "Sketch"][i];
        if (i === 1) {
          c.setLineDash([4, 6]);
          box(c, 59, y - 26, 238, 52, 12, null, alpha(k.ink, 0.29), 1.7);
          c.setLineDash([]);
        } else {
          tile(c, 59, y - 26, 238, 52, 12, k.paper, 0.7);
          circle(c, 84, y, 8, null, k.ink, 2);
          label(c, name, 105, y, 16, k.ink, 560, "left");
        }
      }
      const toast = 1 - progress(s.f, 0.04, 0.54);
      fade(c, toast, () => {
        tile(c, 142, 225, 287, 52, 16, k.ink);
        label(c, "Task dismissed", 162, 251, 15, k.paper, 500, "left");
        label(c, "Undo", 373, 251, 16, k.b, 640);
      });
      for (let i = n; i >= 0; i--) {
        const t = clamp(s.f - (i * 0.31) / n),
          a = sin(t * PI);
        const x = mix(373, 178, t) + 42 * a,
          y = mix(250, 122, t) - 70 * a;
        const opacity = i ? 0.27 * (1 - i / (n + 1)) * sin(PI * s.f) : progress(t, 0, 0.17);
        fade(c, opacity, () =>
          at(
            c,
            x,
            y,
            -0.14 * a,
            () => {
              if (i) box(c, -119, -26, 238, 52, 12, null, k.a, 2);
              else {
                tile(c, -119, -26, 238, 52, 12, k.a, 1 + a);
                circle(c, -94, 0, 8, null, k.paper, 2);
                label(c, "Water lilies", -73, 0, 16, k.paper, 620, "left");
              }
            },
            0.28 + 0.72 * t
          )
        );
      }
    }
  );

  const percent = axis(102, 378);
  define(
    {
      id: "finish",
      name: "Finish loop",
      hint: "Scrub through completion",
      max: 100,
      initial: 53,
      jump: 47,
      format: n => (n === 100 ? "Complete" : n + "%"),
      channel: "Completion",
      drag: percent,
      tap: percent,
      position: n => [+(n === 100), 0],
      period: 660,
      damping: 1,
      colors: ["Harbor", "Midnight"],
      knob: ["Loop weight", 10, 4, 18, 1, " px"],
      action: "Drag right to complete a batch or left to rewind. The finishing stroke is reserved for 100 percent.",
      use: "Confirm the transition from progress to success while leaving a persistent end state.",
      principle:
        "The progress arc contracts after reaching the top. A separate line draws the short and long legs of the check in order. Returning below completion restores the digits.",
    },
    (c, s, width, k) => {
      const done = progress(s.u, 0.57, 1);
      const t = Math.min(s.f, 0.999999),
        r = 83 - 14 * done;
      glow(c, 240, 141, 142, k.d, 0.14 * done);
      circle(c, 240, 141, r, null, alpha(k.ink, 0.12), width);
      if (t > 0) arc(c, 240, 141, r, -PI / 2, t * tau - PI / 2, blend(k.a, k.d, done), width);
      const a = t * tau - PI / 2;
      circle(c, 240 + r * cos(a), 141 + r * sin(a), width * 0.8, k.ink);
      fade(c, 1 - done, () => mono(c, Math.round(s.f * 100) + "%", 240, 141, 34, k.ink));
      tick(c, 240, 143, 34, k.d, done);
      line(c, 102, 258, 378, 258, alpha(k.ink, 0.16), 4);
      line(c, 102, 258, 102 + 276 * s.f, 258, k.a, 4);
      circle(c, 102 + 276 * s.f, 258, 7, k.ink);
    }
  );

  define(
    {
      id: "hush",
      name: "Hush bell",
      hint: "Silence the reminder",
      states: ["Alerts on", "Muted"],
      role: "switch",
      signals: ["follower"],
      channel: "Mute stroke",
      period: 440,
      follow: 0.66,
      trail: 0.39,
      colors: ["Sky", "Petal"],
      knob: ["Swing", 26, 5, 38, 1, "°"],
      action:
        "Tap to mute or restore a reminder. The bell and clapper move independently. The demonstration is silent.",
      use: "Give reminder settings a clear persistent mute mark with a restrained physical response.",
      principle:
        "A differential spring rocks the bell about its top. The clapper counter-rotates. A diagonal stripe progressively masks both while the sound waves collapse.",
    },
    (c, s, degrees, k) => {
      const a = ((s.phase - s.tail) * degrees * PI) / 95;
      const q = progress(s.f, 0.1, 0.9);
      for (const j of [-1, 1])
        for (let i = 0; i < 2; i++) {
          const radius = 84 + i * 19;
          fade(c, 1 - q, () =>
            at(
              c,
              240,
              143,
              0,
              () => {
                arc(c, 0, 0, radius, -0.35 * (1 - q), 0.35 * (1 - q), k.ink, 4);
              },
              j,
              1
            )
          );
        }
      at(c, 240, 68, a, () => {
        circle(c, 0, 0, 13, null, k.ink, 6);
        at(c, 0, 58, -2 * a, () => {
          line(c, 0, 0, 0, 71, k.ink, 5);
          bead(c, 0, 75, 18, k.ink);
        });
        path(
          c,
          [
            [-67, 113],
            [-40, 93, -60, 10, 0, 6],
            [60, 10, 40, 93, 67, 113],
          ],
          ramp(c, -60, 0, 60, 0, k.a, k.b, k.a),
          k.ink,
          3
        );
        box(c, -69, 109, 138, 14, 7, k.b, k.ink, 3);
        wire(
          c,
          [
            [-29, 50],
            [-29, 35, -19, 29, -13, 27],
          ],
          k.paper,
          5
        );
      });
      fade(c, q * 4, () => {
        line(c, 158, 58, 158 + 164 * q, 58 + 164 * q, k.top, 17);
        line(c, 158, 58, 158 + 164 * q, 58 + 164 * q, k.ink, 8);
      });
      mono(c, s.value ? "MUTED" : "ALERTS ON", 240, 254, 14, k.ink);
    }
  );

  const spots = [
    [133, 117],
    [324, 186],
    [287, 86],
    [183, 211],
  ];
  const nearest = p => {
    const distances = spots.map(([x, y]) => Math.hypot(p.x - x, p.y - y));
    return distances.indexOf(Math.min(...distances)) / 3;
  };
  define(
    {
      id: "beacon",
      name: "Find beacon",
      hint: "Ping a device on the map",
      states: ["Desk", "Keys", "Earbuds", "Bag"],
      signals: ["impact"],
      channel: "Signal target",
      tap: nearest,
      position: i => spots[i],
      period: 500,
      colors: ["Harbor", "Midnight"],
      knob: ["Ping radius", 78, 30, 110, 2, " px"],
      action: "Choose a point to locate a sample device. A wave marks the new target, then stops.",
      use: "Draw attention to one item among many without a permanent pulsing marker.",
      principle:
        "Target positions move in two dimensions. A release impulse defines a short-lived radial echo around the selected device. The final locator ring remains stationary.",
    },
    (c, s, radius, k) => {
      const rnd = seeded(12);
      for (let i = 0; i < 8; i++) {
        const points = [];
        for (let n = 0; n < 26; n++) {
          const x = n * 20;
          points.push([x, 40 * i + sin(x * 0.02 + i * 0.5) * 27 + 10 * rnd()]);
        }
        wire(c, points, alpha(k.ink, 0.09), 1.5);
      }
      wire(
        c,
        [
          [-10, 215],
          [161, 167, 155, 22, 250, -10],
        ],
        alpha(k.a, 0.21),
        13
      );
      wire(
        c,
        [
          [111, 300],
          [216, 45, 299, 286, 496, 75],
        ],
        alpha(k.a, 0.17),
        10
      );
      for (const [x, y] of spots) circle(c, x, y, 7, k.ink, k.bottom, 3);
      const [x, y] = spots[s.value];
      for (let i = 0; i < 3; i++) {
        const p = 1 - clamp((1 + i * 0.37) * s.kick);
        fade(c, s.kick, () => circle(c, x, y, 11 + p * radius, null, alpha(k.b, 0.8), 2.3));
      }
      glow(c, s.u, s.v, 47, k.b, 0.4);
      circle(c, s.u, s.v, 19, null, k.b, 3);
      box(c, s.u - 47, s.v - 59, 94, 29, 14, k.b);
      label(c, ["Desk", "Keys", "Earbuds", "Bag"][s.value], s.u, s.v - 44, 14, k.bottom, 650);
    }
  );

  const letters = ["M", "I", "N", "T"];
  define(
    {
      id: "validation",
      name: "Tag validation",
      hint: "Type MINT or tap",
      states: ["Empty", "M", "MI", "MIN", "Valid tag"],
      channel: "Validated prefix",
      reject: key => /^[a-z]$/i.test(key),
      period: 380,
      colors: ["Moss", "Sky"],
      knob: ["Join depth", 14, 4, 19, 1, " px"],
      shortcut: (key, n) =>
        key === "Backspace" ? Math.max(0, n - 1) : key.toUpperCase() === letters[n] ? n + 1 : null,
      action:
        "Type MINT in order, or tap once per letter. Backspace removes the last accepted letter. Unmatched keys leave the prefix intact.",
      use: "Preview a guided four-letter field. Only the fictional tag MINT is accepted.",
      principle:
        "A traveling thread stitches the cells into one tag. Each character rises from its own baseline as the pen passes. Deleting a letter unthreads the last joint.",
    },
    (c, s, depth, k) => {
      const phase = s.f * 4;
      mono(c, "SAMPLE TAG   /   MINT", 240, 56, 14, k.ink);
      for (let i = 0; i < 4; i++) {
        const u = progress(phase, i, i + 0.93),
          x = 114 + i * 84 + (i === s.value ? s.reject * 12 : 0);
        if (i < 3) {
          const v = progress(phase, i + 0.8, i + 1.34);
          wire(
            c,
            [
              [x + 26, 148],
              [x + 42, 148 + depth * 2, x + 58, 148],
            ],
            k.bottom,
            5
          );
          fade(c, v, () =>
            wire(
              c,
              [
                [x + 26, 148],
                [x + 42, 148 + depth * 2 * (1 - v), x + 58, 148],
              ],
              k.a,
              5
            )
          );
        }
        tile(c, x - 35, 100, 70, 92, 15, blend(k.paper, k.a, u), 0.86);
        if (i === s.value) fade(c, abs(s.reject) * 1.8, () => box(c, x - 35, 100, 70, 92, 15, null, k.d, 3));
        if (u < 1) line(c, x - 10, 168, x + 10, 168, alpha(k.ink, 0.35 * (1 - u)), 2);
        fade(c, u, () => mono(c, letters[i], x, 146 + (1 - u) * 24, 40, k.paper));
      }
      const ready = progress(phase, 3.55, 4);
      fade(c, 1 - ready, () => mono(c, Math.round(phase) + "  /  4", 240, 238, 15, k.ink));
      tick(c, 240, 237, 15, k.a, ready);
    }
  );

  const messages = ["Tea break", "Water plants", "Stretch"];
  define(
    {
      id: "notices",
      name: "Notice queue",
      hint: "Flick away one reminder",
      states: ["Tea break", "Water plants", "Stretch", "All clear"],
      channel: "Dismissal depth",
      period: 460,
      drag: (p, start) => start - p.dx / 660,
      release: (t, p) => t - clamp(p.vx / 7000, -0.1, 0.1),
      colors: ["Midnight", "Harbor"],
      knob: ["Card tilt", 12, 0, 20, 1, "°"],
      action:
        "Flick a notification to the left. Drag it back to restore or tap to advance. After the last item, tap to replay the queue.",
      use: "Review a queue one item at a time. Keep the next item visible before the current card leaves.",
      principle:
        "Fractional queue depth determines the dismissing card. A threshold promotes the card behind it. Earlier cards keep their offstage positions so a retreat restores them.",
    },
    (c, s, tilt, k) => {
      const q = 3 * s.f;
      fade(c, progress(q, 2.16, 2.72), () => {
        tick(c, 240, 137, 24, k.a);
        mono(c, "ALL CLEAR", 240, 192, 14, k.ink);
      });
      for (let i = 2; i >= 0; i--) {
        const gone = clamp(q - i),
          behind = clamp(i - q, 0, 2);
        const col = [k.b, k.d, k.a][i];
        at(
          c,
          240 - 460 * gone,
          167 - 26 * behind - 37 * gone,
          (tilt * gone * PI) / 180,
          () => {
            tile(c, -155, -64, 310, 128, 24, blend(k.paper, col, 0.12 + behind * 0.18), 1.6);
            line(c, -114, -47, 114, -47, col, 4);
            circle(c, -103, 1, 26, col);
            star(c, -103, 1, 15, k.bottom);
            label(c, messages[i], -60, -10, 22, k.ink, 610, "left");
            mono(c, ["10:15", "11:30", "14:00"][i], -60, 18, 14, k.ink, "left");
            wire(
              c,
              [
                [118, -6],
                [110, 1],
                [118, 8],
              ],
              k.ink,
              2
            );
          },
          1 - 0.073 * behind
        );
      }
      for (let i = 0; i < 3; i++) circle(c, 222 + i * 18, 258, 3.2, i < q ? k.bottom : k.ink);
    }
  );

  define(
    {
      id: "carbon",
      name: "Carbon copy",
      hint: "Copy a swatch",
      states: ["Original", "Copied"],
      channel: "Duplicate travel",
      period: 640,
      colors: ["Petal", "Lagoon"],
      knob: ["Arc height", 63, 10, 80, 1, " px"],
      action:
        "Tap the swatch to copy it to the sample board. Tap again to remove the duplicate. The system clipboard stays untouched.",
      use: "Confirm duplication by leaving both source and destination visible.",
      principle:
        "The original remains fixed. A duplicate peels away on a lifted trajectory. A second contact shadow grows under the new card after landing.",
    },
    (c, s, height, k) => {
      const t = s.f,
        z = sin(PI * t);
      function swatch(x, y, a) {
        at(c, x, y, a, () => {
          tile(c, -74, -69, 148, 138, 16, k.paper, 1.2);
          box(c, -65, -60, 130, 87, 10, k.a);
          circle(c, 0, -17, 26, k.b);
          star(c, 0, -17, 20, k.paper);
          mono(c, k.a.toUpperCase(), 0, 48, 15, k.ink);
        });
      }
      c.setLineDash([6, 6]);
      box(c, 261, 91, 148, 138, 16, null, alpha(k.ink, 0.53), 1.8);
      c.setLineDash([]);
      for (const a of [0, PI / 2]) at(c, 335, 160, a, () => line(c, -13, 0, 13, 0, k.ink, 3));
      swatch(145, 160, 0);
      oval(c, 145 + 190 * t, 234, 64 - 20 * z, 7, alpha(k.ink, 0.12 * t));
      swatch(145 + 190 * t, 160 - height * z, 0.21 * z);
      tick(c, 335, 260, 10, k.ink, progress(t, 0.78, 1));
    }
  );

  define(
    {
      id: "download",
      name: "Packet chute",
      hint: "Send a file to the tray",
      states: ["Local", "Stored"],
      channel: "Packet wave",
      drag: pull(140, "dy"),
      touch: "none",
      period: 820,
      damping: 0.99,
      colors: ["Midnight", "Harbor"],
      knob: ["Packet rows", 6, 3, 10],
      action:
        "Pull the file down into storage. Pull up to retrieve it. The small pieces are a visualization of one sample file.",
      use: "Distinguish a move to storage from a copy, using an intact destination indicator.",
      principle:
        "Columns of a file split into rows with different departure delays. Each packet travels through the same narrow throat and rebuilds a striped volume meter.",
    },
    (c, s, rows, k) => {
      const rng = seeded(603);
      path(
        c,
        [
          [100, 137],
          [170, 180],
          [179, 217],
          [301, 217],
          [310, 180],
          [380, 137],
        ],
        vertical(c, 137, 212, "#ffffff00", alpha(k.a, 0.15))
      );
      for (let i = 0; i < rows; i++)
        for (let j = 0; j < 8; j++) {
          const start = (rows - i - 1) * 0.024 + 0.23 * rng();
          const t = progress(s.f, start, start + 0.55);
          const bend = sin(t * PI);
          const x = mix(177 + j * 18, 142 + j * 28, t) + (3.5 - j) * 14 * bend;
          const y = mix(45 + (i * 86) / rows, 196 + (i * 38) / rows, t);
          const col = [k.a, k.b, k.d][(i + j) % 3];
          const w = 14 + 10 * t,
            h = mix(70 / rows, 29 / rows, t);
          box(c, x - w / 2, y, w, h, 2, col);
        }
      wire(
        c,
        [
          [111, 186],
          [111, 244],
          [111, 254, 122, 254],
          [358, 254],
          [369, 254, 369, 244],
          [369, 186],
        ],
        k.ink,
        5
      );
      fade(c, 1 - progress(s.f, 0, 0.3), () =>
        wire(
          c,
          [
            [228, 149],
            [240, 162],
            [252, 149],
          ],
          k.ink,
          3
        )
      );
      fade(c, progress(s.f, 0.62, 1), () => {
        label(c, "Stored", 240, 109, 28, k.ink, 620);
        mono(c, "64 KB", 240, 141, 14, k.d);
      });
    }
  );

  define(
    {
      id: "proof",
      name: "Proof mark",
      hint: "Accept the correction",
      states: ["Suggested", "Corrected"],
      channel: "Proofing stroke",
      period: 740,
      damping: 0.99,
      colors: ["Linen", "Petal"],
      knob: ["Annotation lift", 38, 25, 48, 1, " px"],
      action: "Tap to replace a misspelling. Tap again to inspect the original wording and suggestion.",
      use: "Let a writer verify a correction without losing the rest of the sentence.",
      principle:
        "A hand-shaped strike grows across the original. The proposed word moves down from the margin after the strike is complete. The old text leaves on its own baseline.",
    },
    (c, s, lift, k) => {
      const t = s.f,
        strike = progress(t, 0, 0.48),
        swap = progress(t, 0.38, 0.98);
      at(c, 240, 150, -0.035, () => {
        tile(c, -196, -103, 392, 206, 9, k.paper, 1.6);
        for (let i = 0; i < 4; i++) line(c, -170, -25 + i * 46, 170, -25 + i * 46, alpha(k.ink, 0.12));
        mono(c, "REVISION   01", -161, -75, 13, k.ink, "left");
        label(c, "A", -156, 6, 28, k.ink, 550, "left");
        label(c, "morning.", -5, 6, 28, k.ink, 550, "left");
        fade(c, 1 - swap, () => {
          label(c, "quite", -76, 6 + swap * 23, 28, k.ink, 560);
          const points = Array.from({ length: 25 }, (_, i) => [-113 + i * 3, 24 + sin(i * 1.4) * 2 + swap * 23]);
          wire(c, points, k.a, 2);
          if (strike > 0)
            wire(
              c,
              [
                [-118, 11 + swap * 23],
                [-118 + 84 * strike, 11 + swap * 23 - 10 * strike],
              ],
              k.a,
              3
            );
        });
        const y = 6 - lift * (1 - swap);
        label(c, "quiet", -76, y, 20 + 8 * swap, blend(k.d, k.ink, swap), 620);
        fade(c, 1 - swap, () =>
          wire(
            c,
            [
              [-125, -33],
              [-133, -27, -126, -10],
              [-122, -15],
            ],
            k.d,
            1.8
          )
        );
        box(c, -154, 62, 195, 7, 3, alpha(k.ink, 0.17));
        tick(c, 148, 62, 13, k.d, swap);
      });
    }
  );

  define(
    {
      id: "medal",
      name: "Milestone medal",
      hint: "Pin an achievement",
      states: ["In progress", "Awarded"],
      signals: ["follower"],
      channel: "Rosette opening",
      period: 680,
      damping: 0.76,
      colors: ["Cobalt", "Mulberry"],
      knob: ["Pleats", 16, 9, 25],
      action: "Tap to pin the milestone. Tap during the burst to fold it back into its progress badge.",
      use: "Reserve a more expressive, reversible reward for a meaningful milestone.",
      principle:
        "Two ribbons extend under the badge. Alternating folds grow along its perimeter. A short ballistic spray has fixed launch angles and no background particle simulation.",
    },
    (c, s, n, k) => {
      const t = s.f,
        r = 51 + 13 * t;
      const rng = seeded(728);
      for (let i = 0; i < 28; i++) {
        const a = rng() * tau,
          dist = 58 + rng() * 125,
          time = clamp((t - rng() * 0.2) / 0.78);
        const x = 240 + dist * cos(a) * time,
          y = 152 + dist * sin(a) * time - 73 * time + 111 * time * time;
        fade(c, sin(time * PI), () =>
          at(c, x, y, a + 5 * time, () => {
            box(c, -4, -2, 10, 5, 1, [k.b, k.a, k.d, k.ink][i % 4]);
          })
        );
      }
      for (const j of [-1, 1])
        at(c, 240, 138, j * 0.29, () => {
          path(
            c,
            [
              [-21, 0],
              [21, 0],
              [21, 133 * t],
              [0, 113 * t],
              [-21, 133 * t],
            ],
            k.d
          );
          line(c, 14, 0, 14, 122 * t, k.paper, 2);
        });
      at(c, 240, 151 - 21 * t, 0.31 * (s.phase - s.tail), () => {
        for (let i = 0; i < n; i++)
          at(c, 0, 0, (tau * i) / n, () => {
            const a = PI / n,
              h = r + 18 * t;
            path(
              c,
              [
                [0, 0],
                [-r * sin(a), -r * cos(a)],
                [0, -h],
                [r * sin(a), -r * cos(a)],
              ],
              k.b
            );
            path(
              c,
              [
                [0, 0],
                [0, -h],
                [r * sin(a), -r * cos(a)],
              ],
              alpha(k.bottom, 0.21)
            );
          });
        bead(c, 0, 0, r - 10, k.b);
        circle(c, 0, 0, r - 16, null, k.bottom, 2);
        fade(c, 1 - smooth(t * 2), () => mono(c, "9/10", 0, 0, 20, k.bottom));
        fade(c, progress(t, 0.34, 0.83), () => star(c, 0, 0, 36, k.bottom));
      });
    }
  );
})();
