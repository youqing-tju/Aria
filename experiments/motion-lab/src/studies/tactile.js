// Press, latch, peel and pull. Each control owns its visible contact geometry.
(() => {
  "use strict";
  const { clamp, mix, smooth, tau, seeded } = AriaMotion;
  const { blend, alpha, ramp, vertical, radial, finish, box, oval, circle, line, label, glow, star, grain } =
    AriaMotion.paint;
  const { at, fade, clip, path, wire, arc, tile, bead, tick, mono, progress, axis, pull, radialInput } =
    AriaMotion.studio;
  const define = AriaMotion.studio.group("Tactile", "tactile");
  const { sin, cos, abs, PI } = Math;

  define(
    {
      id: "seal",
      name: "Ink seal",
      hint: "Press to stamp the note",
      states: ["Draft", "Sealed"],
      signals: ["pressure", "impact"],
      channel: "Ink coverage",
      period: 580,
      damping: 0.94,
      action: "Press the note and release to stamp it. Release outside to keep the draft. Tap again to lift the seal.",
      use: "Mark a note as reviewed. Leave an unambiguous printed mark after the brief impact.",
      principle:
        "The handle descends first. A compressed foot touches the page, then a scalloped mask floods radially. A seeded pattern takes tiny bites out of the ink.",
      colors: ["Persimmon", "Lagoon"],
      knob: ["Ink flecks", 90, 0, 160, 5],
    },
    (c, s, count, k) => {
      const t = progress(s.f, 0.16, 0.79);
      at(c, 237, 150, -0.075, () => {
        tile(c, -155, -91, 310, 182, 9, k.paper, 1.9);
        mono(c, "FIELD NOTES", -127, -59, 13, k.ink, "left");
        mono(c, "Nº 08", 128, -59, 13, k.ink, "right");
        line(c, -127, -38, 128, -38, alpha(k.ink, 0.25));
        for (let i = 0; i < 4; i++) box(c, -127, -12 + i * 19, [106, 138, 84, 115][i], 5, 2, alpha(k.ink, 0.18));
        at(c, 81, 22, -0.15, () => {
          if (t > 0) {
            c.save();
            circle(c, 0, 0, 55 * t);
            c.clip();
            path(
              c,
              Array.from({ length: 64 }, (_, i) => {
                const r = i % 2 ? 44 : 48;
                return [r * cos((i * tau) / 64), r * sin((i * tau) / 64)];
              }),
              k.a
            );
            circle(c, 0, 0, 39, null, k.paper, 1.6);
            tick(c, 0, -5, 17, k.paper);
            mono(c, "FILED", 0, 19, 10, k.paper);
            const rnd = seeded(128);
            for (let i = 0; i < count; i++)
              circle(c, 94 * rnd() - 47, 94 * rnd() - 47, rnd() * 1.2, alpha(k.paper, 0.72));
            c.restore();
          }
        });
      });
      const pressure = clamp(0.56 * s.p + sin(smooth(s.f) * PI) + 0.46 * s.kick);
      const away = progress(s.f, 0.55, 1);
      at(c, 320 + 74 * away, 165 + 3 * away, 0.21 * away, () => {
        oval(c, 3, 11, 55 + 10 * (1 - pressure), 15, alpha(k.ink, 0.12 + 0.13 * pressure));
        at(
          c,
          0,
          -36 + 34 * pressure,
          -0.06 * (1 - pressure),
          () => {
            box(c, -51, -14, 102, 21, 6, k.a);
            box(c, -54, -26, 108, 23, 5, vertical(c, -26, -3, "#daaa65", "#965733"));
            line(c, -49, -21, 48, -21, "#f3cc77", 2);
            path(
              c,
              [
                [-26, -25],
                [-10, -46, -18, -57, -24, -71],
                [24, -71],
                [18, -57, 10, -46, 26, -25],
              ],
              ramp(c, -24, 0, 24, 0, k.ink, "#96624b", k.ink)
            );
            bead(c, 0, -76, 30, k.ink);
            oval(c, 0, -24, 26, 4, "#b0793d");
          },
          1 + 0.05 * pressure,
          1 - 0.09 * pressure
        );
      });
    }
  );

  define(
    {
      id: "rocker",
      name: "Rocker relay",
      hint: "Press either end",
      role: "switch",
      states: ["Offline", "Online"],
      signals: ["pressure"],
      channel: "Pivot angle",
      period: 300,
      damping: 0.58,
      action: "Choose the left or right end. Press the fulcrum to reverse the relay.",
      tap: (p, start, opt, value) => (Math.abs(p.x - 240) < 24 ? 1 - value : +(p.x > 240)),
      use: "Switch a device between offline and online. The pressed side stays flush with the bezel.",
      principle:
        "Two planes rotate around a shared hinge. Edge heights trade places while a recessed indicator opens as the contacts meet.",
      colors: ["Charcoal", "Harbor"],
      knob: ["Travel", 19, 8, 28, 1, " px"],
    },
    (c, s, depth, k) => {
      const u = (s.phase - 0.5) * 2,
        light = progress(s.f, 0.44, 0.76);
      tile(c, 80, 63, 320, 174, 36, vertical(c, 63, 237, "#646665", "#333435"), 2.2);
      box(c, 88, 71, 304, 158, 30, vertical(c, 71, 227, "#353737", "#4c4d4d"), "#242527", 2);
      box(c, 106, 96, 268, 116, 22, "#141719", "#777873", 2);
      for (const i of [-1, 1]) {
        const end = 240 + i * 124;
        const mid = 137 + s.p * 5;
        const lift = i * u * depth;
        const y = mid + lift;
        const pad = 45 - i * u * 2;
        path(
          c,
          [
            [240, mid + 45],
            [end, y + pad],
            [end, 194, end - 11 * i, 202],
            [240, 201],
          ],
          "#232626"
        );
        path(
          c,
          [
            [240, mid - 45],
            [end - i * 15, y - pad],
            [end, y - pad, end, y - pad + 14],
            [end, y + pad - 14],
            [end, y + pad, end - i * 15, y + pad],
            [240, mid + 45],
          ],
          vertical(c, y - pad, y + pad, blend("#636868", "#a5a5a0", (1 - i * u) / 2), "#373d40"),
          "#151919",
          1.5
        );
        line(c, 243 + (i < 0 ? -6 : 0), mid - 42, end - i * 13, y - pad + 3, "#ffffff54", 1.7);
        if (i === -1) oval(c, 164, mid + lift * 0.6, 10, 12, null, "#fafaf6", 3);
        else line(c, 316, mid + lift * 0.6 - 12, 316, mid + lift * 0.6 + 12, "#fafaf6", 3);
      }
      box(c, 215, 78, 50, 6, 3, "#141414");
      fade(c, light, () => {
        glow(c, 240, 81, 46, k.d, 0.46);
        box(c, 216, 79, 48, 4, 2, k.d);
      });
      for (let i = -1; i <= 1; i++) line(c, 240 + i * 5, 119 + s.p * 5, 240 + i * 5, 156 + s.p * 5, "#222626", 1.5);
    }
  );

  define(
    {
      id: "zip",
      name: "Privacy zip",
      hint: "Unzip to reveal a code",
      states: ["Concealed", "Revealed"],
      signals: ["follower", "pressure"],
      channel: "Zipper head",
      drag: pull(270),
      period: 520,
      action: "Drag the zipper toward the right to reveal a sample code, or tap. Slide back to close.",
      use: "Preview a playful privacy affordance for a share code. The sample has no security function.",
      principle:
        "A moving slider splits two fabric lips. Each tooth follows its own socket, closing only after the slider has crossed it.",
      colors: ["Midnight", "Harbor"],
      knob: ["Opening", 52, 39, 68, 1, " px"],
    },
    (c, s, width, k) => {
      const x = 104 + 272 * s.f;
      tile(c, 51, 48, 378, 204, 33, k.paper, 1.4);
      clip(c, 51, 48, 378, 204, 33, () => {
        for (let n = -40; n < 560; n += 9) line(c, n, 42, n - 83, 258, alpha(k.ink, 0.032), 2);
        const edge = (u, i) => [u, 150 + i * (4 + width * smooth((x - u) / 103) * smooth((u - 42) / 76))];
        const strip = sign => Array.from({ length: 86 }, (_, j) => edge(28 + j * 5, sign));
        path(c, [...strip(1), ...strip(-1).reverse()], k.bottom);
        c.save();
        c.clip();
        clip(c, 50, 60, Math.max(0, x - 64), 180, 0, () => {
          mono(c, "8 4 2 · 9 6", 204, 151, 24, k.ink);
        });
        c.restore();
        for (const i of [-1, 1]) {
          wire(c, strip(i), alpha(k.ink, 0.27), 4);
          for (let n = 0; n < 32; n++) {
            const [u, v] = edge(n * 12 + 54 + i * 3, i);
            box(c, u - 3, v + (i < 0 ? -8 : -5), 6, 13, 2, k.ink);
          }
        }
      });
      at(c, x, 150, 0, () => {
        tile(c, -20, -19, 40, 38, 11, k.b, 1.2);
        at(c, 0, 0, clamp((s.f - s.lag) * 4, -1, 1) + 0.2 - 0.32 * s.p, () => {
          box(c, -10, 1, 20, 56, 9, k.b, k.bottom, 2);
          box(c, -5, 30, 10, 19, 4, k.paper);
        });
        circle(c, 0, -3, 6, k.bottom);
      });
      mono(c, "PRIVATE", 240, 72, 11, alpha(k.ink, 0.77));
    }
  );

  const radio = axis(132, 348);
  define(
    {
      id: "membrane",
      name: "Soft radio",
      hint: "Pick a scene or glide",
      states: ["Rain", "Sun", "Moon"],
      signals: ["follower", "pressure"],
      channel: "Selected stop",
      tap: radio,
      drag: radio,
      period: 420,
      follow: 0.48,
      damping: 0.72,
      trail: 0.84,
      action: "Drag through the three weather icons or tap a stop. Release to select the closest scene.",
      use: "Select one of three focus backgrounds. A moving color boundary makes it easy to track the active choice.",
      principle:
        "A slower droplet stays connected to the leading disc by a pair of quadratic curves. The three glyphs are drawn again inside that moving clip.",
      colors: ["Iris", "Petal"],
      knob: ["Neck width", 19, 5, 32, 1, " px"],
    },
    (c, s, neck, k) => {
      const glyphs = color => {
        for (let i = 0; i < 3; i++)
          at(c, 132 + 108 * i, 148, 0, () => {
            if (!i) {
              wire(
                c,
                [
                  [-18, 3],
                  [-32, 0, -26, -16, -15, -13],
                  [-10, -31, 14, -27, 14, -12],
                  [28, -14, 30, 4, 17, 4],
                  [-18, 3],
                ],
                color,
                3
              );
              for (const u of [-12, 0, 12]) line(c, u, 13, u - 3, 20, color, 3);
            } else if (i === 1) {
              circle(c, 0, 0, 12, null, color, 3);
              for (let j = 0; j < 8; j++) {
                const a = (j * PI) / 4;
                line(c, cos(a) * 20, sin(a) * 20, cos(a) * 25, sin(a) * 25, color, 3);
              }
            } else {
              path(
                c,
                [
                  [-4, -19],
                  [-14, 3, 7, 14, 21, 5],
                  [15, 27, -13, 27, -20, 6],
                  [-25, -9, -13, -18, -4, -19],
                ],
                null,
                color,
                3
              );
              star(c, 11, -12, 9, color);
            }
          });
      };
      tile(c, 71, 88, 338, 120, 60, k.paper, 1.4);
      glyphs(k.ink);
      const a = 132 + s.phase * 216,
        b = 132 + s.tail * 216;
      const x = Math.min(a, b),
        y = Math.max(a, b),
        w = neck + 8 * s.p;
      const goo = new Path2D();
      for (const [u, r] of [
        [a, 45 - 4 * s.p],
        [b, 43 - 7 * clamp(abs(a - b) / 70)],
      ]) {
        goo.moveTo(u + r, 148);
        goo.arc(u, 148, r, 0, tau);
      }
      goo.moveTo(x, 148 - 32);
      goo.quadraticCurveTo((x + y) / 2, 148 - 2 * w + 32, y, 148 - 32);
      goo.lineTo(y, 148 + 32);
      goo.quadraticCurveTo((x + y) / 2, 148 + 2 * w - 32, x, 148 + 32);
      goo.closePath();
      c.fillStyle = k.a;
      c.fill(goo);
      c.save();
      c.clip(goo);
      glyphs(k.paper);
      c.restore();
      for (let i = 0; i < 3; i++) {
        const z = 1 - clamp(abs(2 * s.f - i));
        circle(c, 132 + i * 108, 234, 2.6 + 1.8 * z, blend(k.bottom, k.a, z));
      }
    }
  );

  define(
    {
      id: "cord",
      name: "Night pull",
      hint: "Tug and release the cord",
      states: ["Asleep", "Reading"],
      role: "switch",
      signals: ["follower", "pressure"],
      channel: "Light circuit",
      period: 620,
      follow: 0.66,
      trail: 0.55,
      touch: "none",
      drag: (p, start, opt, value) => mix(value, 1 - value, clamp(p.dy / 68)),
      release: (t, p, value) => (p.dy >= 39 ? 1 - value : value),
      action: "Pull down at least 39 pixels, then let go. A short tug springs back. Tap for an alternate switch.",
      use: "Offer a deliberate reading-light toggle within easy reach at the screen edge.",
      principle:
        "A pull stretches the braid against a threshold. The weight swings on a delayed return while the light spreads in a clipped cone.",
      colors: ["Midnight", "Mulberry"],
      knob: ["Light spread", 138, 86, 194, 2, " px"],
    },
    (c, s, radius, k) => {
      const light = smooth(s.f);
      fade(c, light, () => {
        path(
          c,
          [
            [165, 98],
            [315, 98],
            [240 + radius, 300],
            [240 - radius, 300],
          ],
          vertical(c, 97, 300, alpha(k.b, 0.69), alpha(k.b, 0.04))
        );
        glow(c, 240, 116, 155, k.b, 0.56);
        const rnd = seeded(55);
        for (let i = 0; i < 24; i++) circle(c, 151 + 178 * rnd(), 130 + 154 * rnd(), rnd() * 1.6, alpha(k.b, 0.7));
      });
      const pull = Math.min(1, abs(s.value - s.f));
      const wave = (s.phase - s.tail) * 32;
      const x = 291 + wave,
        y = 196 + 48 * pull * s.p + s.p * 12 + wave * 0.42;
      wire(
        c,
        [
          [291, 93],
          [291, 139, 291 + wave * 0.13, 163, x, y],
        ],
        k.ink,
        1.8
      );
      bead(c, x, y, 13, k.b);
      line(c, 240, -4, 240, 48, k.ink, 4);
      box(c, 225, 35, 30, 23, 9, k.b);
      bead(c, 240, 107, 27, blend(k.paper, k.b, light));
      fade(c, light, () => {
        glow(c, 240, 114, 72, k.b, 0.91);
        oval(c, 240, 112, 19, 16, "#fff5d6");
      });
      path(
        c,
        [
          [150, 107],
          [187, 54, 203, 49, 211, 48],
          [269, 48],
          [279, 49, 293, 54, 330, 107],
        ],
        ramp(c, 150, 48, 330, 48, k.a, k.ink, k.a),
        k.bottom,
        2
      );
      box(c, 145, 103, 190, 10, 5, k.ink);
      line(c, 156, 110, 324, 110, blend(k.paper, k.b, light), 3);
      for (let i = 0; i < 3; i++) {
        const u = i * 7,
          d = 6 + (i % 2) * 7;
        box(c, 116, 265 - u, 82 + d, 7, 3, [k.a, k.b, k.d][i]);
      }
      box(c, 65, 272, 350, 7, 4, alpha(k.ink, 0.4));
    }
  );

  define(
    {
      id: "guard",
      name: "Safety hatch",
      hint: "Lift, arm, then cover",
      states: ["Guarded", "Ready", "Armed"],
      channel: "Interlock stage",
      period: 480,
      action:
        "Tap once to lift the cover. Tap again to arm the switch. A third tap returns it to safety. Home always resets.",
      use: "Preview a two-step lock for an action with consequences. No actual task is deleted.",
      principle:
        "A foreshortened lid has a fixed top hinge. The toggle travels only after the lid clears its path. The inverse sequence lowers the switch before closing.",
      colors: ["Linen", "Sky"],
      knob: ["Hinge rise", 60, 35, 77, 1, " px"],
    },
    (c, s, height, k) => {
      const f = progress(s.f, 0, 0.48),
        u = progress(s.f, 0.51, 1);
      tile(c, 127, 78, 226, 170, 23, k.ink, 1.7);
      for (const x of [144, 336])
        for (const y of [96, 229]) {
          circle(c, x, y, 6, alpha(k.paper, 0.26));
          line(c, x - 2, y - 2, x + 2, y + 2, k.ink, 2);
        }
      box(c, 168, 100, 144, 119, 11, alpha(k.paper, 0.13));
      circle(c, 240, 157, 32, "#141619", "#767b7c", 4);
      const ty = 191 - u * 67,
        dx = sin(PI * u) * 6;
      line(c, 240, 157, 240 + dx, ty, "#b6b9b7", 19);
      line(c, 236, 157, 236 + dx, ty, "#fdfdf6", 4);
      bead(c, 240 + dx, ty, 20, k.a);
      const h = mix(137, -height, f),
        w = sin(f * PI) * 18;
      path(
        c,
        [
          [161, 91],
          [319, 91],
          [319 + w, 91 + h],
          [161 - w, 91 + h],
        ],
        vertical(c, 91, 91 + h, alpha(k.a, 0.86), k.a),
        k.ink,
        2
      );
      line(c, 163 - w, 92 + h, 317 + w, 92 + h, blend(k.ink, k.a, 0.52), 8);
      if (h > 0)
        at(
          c,
          240,
          91 + h * 0.53,
          0,
          () => {
            for (let i = -2; i <= 2; i++) line(c, 21 * i - 9, 25, 21 * i + 9, -25, alpha(k.paper, 0.56), 7);
            box(c, -34, -14, 68, 28, 5, k.ink);
            mono(c, "SAFE", 0, 0, 15, k.paper);
          },
          1,
          Math.max(0.01, h / 137)
        );
      for (const x of [183, 242]) box(c, x, 85, 55, 13, 5, vertical(c, 85, 98, "#b9bcbe", "#686870", "#3b3b45"));
      box(c, 209, 231, 62, 6, 3, blend(k.paper, k.d, u));
      glow(c, 240, 234, 38, k.d, 0.55 * u);
    }
  );

  define(
    {
      id: "ticket",
      name: "Tear ticket",
      hint: "Tear down the seam",
      states: ["Available", "Redeemed"],
      channel: "Perforation",
      period: 580,
      drag: pull(120, "dy"),
      touch: "none",
      release: t => +(t > 0.68),
      action: "Pull down through two thirds of the perforation to tear off the stub. Drag back up or tap to restore.",
      use: "Claim a break voucher with an explicit pull. A partial tear remains a preview.",
      principle:
        "The free edge opens tooth by tooth. A piecewise shear keeps the unbroken end attached. The serial stays on the surviving half.",
      colors: ["Cobalt", "Harbor"],
      knob: ["Tooth count", 12, 7, 20],
    },
    (c, s, count, k) => {
      const x = 288,
        top = 73,
        h = 154;
      const gap = q => 27 * progress(s.f, q * 0.66, q * 0.66 + 0.34);
      const seam = free =>
        Array.from({ length: count * 2 + 1 }, (_, i) => {
          const q = i / (count * 2);
          return [x + (i % 2 ? 5 : 0) + (free ? gap(q) : 0), top + h * q];
        });
      const t = progress(s.f, 0.66, 1);
      at(c, 231, 151, -0.06, () => {
        c.translate(-231, -151);
        path(
          c,
          [
            [69, top],
            ...seam(false),
            [69, top + h],
            [57, top + h, 57, top + h - 12],
            [57, top + 12],
            [57, top, 69, top],
          ],
          k.ink
        );
        mono(c, "ADMIT ONE", 83, 103, 14, k.bottom, "left");
        label(c, "Tea break", 83, 146, 33, k.bottom, 700, "left");
        line(c, 83, 173, 252, 173, alpha(k.bottom, 0.25));
        mono(c, "15 MIN   /   0127", 83, 197, 14, k.bottom, "left");
        at(c, 364, 215 + 16 * t, 0.18 * t, () => {
          c.translate(-364, -215);
          path(
            c,
            [
              ...seam(true),
              [416 + 16 * t, 227],
              [428 + 16 * t, 227, 428 + 16 * t, 215],
              [428 + 16 * t, 85],
              [428 + 16 * t, 73, 416 + 16 * t, 73],
            ],
            k.b
          );
          const rnd = seeded(905);
          for (let i = 0; i < 28; i++) {
            const j = i / 27;
            const y = 99 + 102 * j;
            line(c, 320 + gap(j), y, 398 + 16 * t, y, k.bottom, 0.7 + 2.1 * rnd());
          }
        });
        for (let i = 0; i < count; i++) circle(c, x + 2, top + ((i + 0.5) * h) / count, 2.3, k.bottom);
        fade(c, t, () => {
          circle(c, 243, 104, 16, k.d);
          tick(c, 243, 104, 9, k.bottom);
        });
      });
    }
  );

  define(
    {
      id: "clasp",
      name: "Magnet clasp",
      hint: "Bring two ends together",
      role: "switch",
      states: ["Separate", "Linked"],
      signals: ["impact"],
      channel: "Magnetic gap",
      period: 460,
      damping: 0.57,
      drag: (p, start, opt, v, down) => start + p.dx / (down.x < 240 ? 87 : -87),
      release: (t, p, v, opt) => +(t >= (v ? 0.3 : 1 - opt.detail / 100)),
      action:
        "Drag either tip toward the other. Inside the attraction zone, release to snap together. Pull apart or tap to unlink.",
      use: "Pair two schedule blocks while showing how far to pull to detach them.",
      principle:
        "Both poles share one gap. The release threshold is different when linked. Arcing field lines contract as the poles snap together.",
      colors: ["Lagoon", "Iris"],
      knob: ["Capture zone", 48, 20, 65, 1, "%"],
    },
    (c, s, zone, k) => {
      const u = 1 - s.f,
        dist = 87 * u;
      for (let i = -1; i <= 1; i += 2) {
        const x = 240 + i * (dist + 1);
        const col = i < 0 ? k.a : k.d;
        wire(
          c,
          [
            [240 + i * 270, 177],
            [240 + i * 177, 96, x + 101 * i, 151, x + 58 * i, 151],
          ],
          alpha(k.ink, 0.14),
          19
        );
        wire(
          c,
          [
            [240 + i * 270, 173],
            [240 + i * 177, 92, x + 101 * i, 146, x + 58 * i, 146],
          ],
          k.ink,
          15
        );
        at(
          c,
          x,
          148,
          0,
          () => {
            box(c, 0, -23, 91, 46, 19, col);
            box(c, 0, -29, 28, 58, 6, vertical(c, -29, 29, k.paper, k.bottom, k.paper), k.ink, 1);
            box(c, 24, -29, 30, 58, 6, vertical(c, -29, 29, k.paper, col, col));
            for (let v = 0; v < 3; v++) line(c, 61 + v * 6, -11, 61 + v * 6, 11, alpha(k.ink, 0.38), 2);
            line(c, 9, 0, 19, 0, k.ink, 2.5);
            if (i < 0) line(c, 14, -5, 14, 5, k.ink, 2.5);
          },
          i,
          1
        );
      }
      fade(c, smooth(u * 4), () => {
        for (const j of [-1, 1])
          for (let i = 0; i < 3; i++) {
            const q = j * (20 + i * 24) * u;
            wire(
              c,
              [
                [240 - dist, 148 + 8 * j],
                [240 - dist / 2, 148 + q, 240 + dist / 2, 148 + q, 240 + dist, 148 + 8 * j],
              ],
              alpha(k.ink, 0.34 - i * 0.07),
              1.7
            );
          }
        for (const j of [-1, 1]) line(c, 240 + 0.87 * j * zone, 213, 240 + 0.87 * j * zone, 224, k.ink, 2);
      });
      for (const j of [-1, 1]) {
        const burst = clamp((s.phase - 0.85) * 4) * s.kick;
        fade(c, burst, () => star(c, 240, 148 + 53 * j, 18 * burst, k.a));
      }
      mono(c, s.value ? "LINKED" : "PAIR", 240, 60, 13, k.ink);
    }
  );

  define(
    {
      id: "heart",
      name: "Origami heart",
      hint: "Fold a bookmark",
      states: ["Flat", "Saved"],
      signals: ["pressure", "impact"],
      channel: "Crease angle",
      period: 680,
      damping: 0.93,
      drag: pull(-125, "dy"),
      touch: "none",
      action: "Drag upward to fold a heart. Drag down to flatten it or press to reverse the fold.",
      use: "Turn a saved reading position into a tactile bookmark. The final silhouette is legible at small sizes.",
      principle:
        "A paper diamond contracts at its top crease. Two mirrored flaps turn out at slightly different times, retaining the same lower corner.",
      colors: ["Petal", "Persimmon"],
      knob: ["Wing span", 96, 78, 118, 2, " px"],
    },
    (c, s, span, k) => {
      const f = s.f,
        bottom = 229 + 9 * f - s.p * 6;
      oval(c, 240, 253, 70 + f * 21, 8, alpha(k.ink, 0.09));
      for (const i of [-1, 1]) {
        const u = progress(f, i < 0 ? 0.03 : 0.12, i < 0 ? 0.87 : 0.98);
        const w = mix(86, span, u);
        const notch = mix(57, 98, u),
          x = mix(0, span * 0.3, u);
        const middle = 144 + sin(u * PI) * 19 - 17 * u;
        at(
          c,
          240,
          0,
          0,
          () => {
            path(
              c,
              [
                [0, notch],
                [w, middle],
                [0, bottom],
              ],
              i < 0 ? k.a : blend(k.a, k.ink, 0.18)
            );
            path(
              c,
              [
                [0, notch],
                [x, notch - 30 * u],
                [w * 0.77, notch - 30 * u + 66 * (1 - u)],
                [w, notch - 7 * u + 87 * (1 - u)],
                [w, middle],
              ],
              i < 0 ? blend(k.a, k.paper, 0.32) : k.a
            );
            path(
              c,
              [
                [0, notch],
                [w, middle],
                [0, 154 + u * 12],
              ],
              alpha(k.ink, 0.12 + 0.13 * sin(u * PI))
            );
            path(
              c,
              [
                [0, bottom],
                [w * 0.51, mix(186, 134, u)],
                [w, middle],
              ],
              alpha(k.paper, 0.21)
            );
            line(c, 0, bottom, w, middle, alpha(k.ink, 0.22), 1);
          },
          i,
          1
        );
      }
      line(c, 240, mix(57, 98, progress(f, 0.04, 0.9)), 240, bottom, alpha(k.paper, 0.35), 1.5);
      fade(c, 1 - progress(f, 0, 0.39), () => {
        wire(
          c,
          [
            [225, 141],
            [240, 126],
            [255, 141],
          ],
          k.paper,
          4
        );
        line(c, 240, 127, 240, 164, k.paper, 4);
      });
      fade(c, s.kick, () => star(c, 358, 84 - 28 * s.f, 18 * s.kick, k.ink));
    }
  );
})();
