// Nine interactions with local skies, materials and surfaces. No ambient loop.
(() => {
  "use strict";
  const { clamp, mix, smooth, tau, seeded } = AriaMotion;
  const { blend, alpha, ramp, vertical, radial, finish, box, oval, circle, line, label, glow, star, grain } =
    AriaMotion.paint;
  const { at, fade, clip, path, wire, arc, tile, bead, tick, mono, progress, axis, pull, radialInput } =
    AriaMotion.studio;
  const define = AriaMotion.studio.group("Atmosphere", "atmosphere");
  const { sin, cos, abs, PI } = Math;

  function stars(c, k, amount, seed = 109) {
    const random = seeded(seed);
    fade(c, amount, () => {
      for (let i = 0; i < 86; i++) {
        const x = 480 * random(),
          y = 192 * random();
        if (i % 11 === 0) star(c, x, y, 2 + random() * 3, k.ink);
        else circle(c, x, y, random() * 1.15 + 0.27, alpha(k.ink, random() * 0.7 + 0.25));
      }
    });
  }
  function hills(c, level, amp, color, offset) {
    const pts = Array.from({ length: 81 }, (_, i) => {
      const t = 6 * i + offset;
      return [6 * i, level + amp * (sin(t / 61) + 0.44 * cos(t / 29) + 0.13 * sin(t / 4) + 0.09 * sin(t / 2))];
    });
    path(c, [...pts, [480, 302], [0, 302]], color);
  }

  define(
    {
      id: "weather",
      name: "Weather postcard",
      hint: "Pull the rain across town",
      states: ["Sunny", "Shower"],
      channel: "Weather front",
      drag: pull(236),
      period: 860,
      damping: 0.96,
      colors: ["Sky", "Lagoon"],
      knob: ["Rain streaks", 64, 12, 112, 4],
      action:
        "Drag horizontally from sunshine into a passing shower. Release to settle on a forecast or tap to reverse.",
      use: "Switch between two sample forecasts in a small scenic card. No live weather is fetched.",
      principle:
        "Cloud, sun, hillside and roof colors respond to one weather front. Seeded streaks move only while the user changes the forecast. Windows turn warm as the light falls.",
    },
    (c, s, count, k) => {
      const t = s.f;
      tile(c, 28, 19, 424, 262, 19, k.paper, 1.3);
      clip(c, 37, 28, 406, 212, 12, () => {
        box(c, 37, 28, 406, 212, 0, vertical(c, 28, 240, blend(k.a, k.ink, t), blend(k.paper, k.bottom, t)));
        glow(c, 335 - 21 * t, 83, 88, k.sun, 0.64 * (1 - t));
        circle(c, 335 - 21 * t, 83, 29, blend(k.sun, k.bottom, t));
        const cloud = blend(k.paper, k.top, t);
        for (let j = 0; j < 5; j++)
          at(
            c,
            -43 + j * 122 + t * 169,
            64 + (j % 2) * 34 - t * 9,
            0,
            () => {
              for (let i = 0; i < 5; i++)
                circle(c, -42 + i * 21, -(i % 4) * 4, 17 + sin((i * PI) / 4) * 10 + t * 9, cloud);
              box(c, -51, -4, 103, 20, 10, cloud);
            },
            0.61 + t * 0.53
          );
        hills(c, 144, 23, blend(k.bottom, k.ink, t * 0.55), 83);
        hills(c, 176, 21, blend(k.b, k.a, 0.58 + t * 0.39), -4);
        for (let j = 0; j < 7; j++) {
          const x = 39 + 64 * j,
            y = 160 + sin(j * 2.4) * 13;
          const paint = blend(j % 2 ? k.paper : k.top, k.ink, 0.59 * t);
          box(c, x, y, 54, 60, 2, paint);
          path(
            c,
            [
              [x - 5, y],
              [x + 27, y - 28],
              [x + 59, y],
            ],
            j % 3 ? k.d : k.ink
          );
          for (let m = 0; m < 3; m++) box(c, x + 6 + m * 16, y + 10, 9, 16, 1, blend(k.ink, k.sun, t));
        }
        hills(c, 218, 16, k.ink, 316);
        const random = seeded(981);
        fade(c, progress(t, 0.31, 0.82), () => {
          for (let i = 0; i < count; i++) {
            const u = random() * 480,
              v = (random() * 255 + 172 * t) % 255;
            line(c, u, v, u - 7, v + 16, alpha(k.paper, 0.55), 1.3);
          }
        });
        grain(c, 0.05);
      });
      mono(c, "WINDOW SEAT", 55, 260, 13, k.ink, "left");
      mono(c, s.value ? "SHOWERS   16°" : "CLEAR   22°", 424, 260, 14, k.ink, "right");
    }
  );

  const evening = axis(60, 420);
  define(
    {
      id: "lantern",
      name: "Lantern hours",
      hint: "Light one lamp per hour",
      max: 6,
      initial: 1,
      jump: 4,
      format: n => String(n + 17) + ":00",
      signals: ["follower"],
      channel: "Evening hour",
      drag: evening,
      tap: evening,
      period: 860,
      damping: 0.92,
      follow: 0.74,
      trail: 0.6,
      fullBleed: true,
      colors: ["Mulberry", "Midnight"],
      knob: ["Light radius", 75, 48, 96, 1, " px"],
      action:
        "Select an hour between 17:00 and 23:00. Move through dusk and watch the paper lanterns light in sequence.",
      use: "Choose an evening quiet-hour boundary without presenting a full clock face.",
      principle:
        "A parabolic cable supports seven paper lanterns. Each has a local ignition threshold. A small spring difference swings the frames while the number of lit lamps tracks the hour.",
    },
    (c, s, radius, k) => {
      const f = s.f;
      box(
        c,
        0,
        0,
        480,
        300,
        0,
        vertical(c, 0, 285, blend(k.top, k.bottom, f), blend(k.a, k.paper, f), blend(k.b, k.top, f))
      );
      stars(c, k, f * 0.93);
      hills(c, 220, 21, alpha(k.bottom, 0.58), 52);
      hills(c, 253, 18, k.bottom, 295);
      const cable = x => 35 + 49 * (1 - ((x - 240) / 253) ** 2);
      wire(
        c,
        Array.from({ length: 61 }, (_, i) => [i * 8, cable(i * 8)]),
        k.bottom,
        3
      );
      for (let i = 0; i < 7; i++) {
        const x = 60 + 60 * i,
          y = cable(x),
          u = progress(f * 6, i - 0.78, i);
        at(c, x, y, (s.phase - s.tail) * 0.57 * sin(0.4 + i), () => {
          line(c, 0, 0, 0, 26, k.bottom, 2);
          const col = blend(k.paper, k.b, u);
          glow(c, 0, 52, radius, k.b, u * 0.55);
          oval(c, 0, 52, 23, 30, radial(c, -3, 48, 34, blend(k.top, k.ink, u), col, k.a));
          for (let j = 0; j < 5; j++) {
            const v = 33 + j * 9.5,
              w = 22 * Math.sqrt(1 - ((v - 52) / 30) ** 2);
            wire(
              c,
              [
                [-w, v],
                [0, v + 4, w, v],
              ],
              alpha(k.bottom, 0.3),
              1.3
            );
          }
          for (const py of [21, 78]) box(c, -12, py, 24, 6, 2, k.bottom);
          line(c, 0, 85, 0, 98, k.b, 2.4);
        });
      }
      box(c, 177, 220, 126, 48, 24, alpha(k.bottom, 0.81));
      mono(c, 17 + Math.round(f * 6) + ":00", 240, 245, 27, k.ink);
      grain(c, 0.035);
    }
  );

  define(
    {
      id: "aurora",
      name: "Aurora curtain",
      hint: "Steer the northern lights",
      max: 100,
      initial: 14,
      jump: 57,
      format: n => n + "% east",
      signals: ["follower"],
      channel: "Curtain phase",
      drag: axis(40, 440),
      tap: axis(40, 440),
      fullBleed: true,
      period: 920,
      damping: 0.95,
      colors: ["Harbor", "Midnight"],
      knob: ["Curtain depth", 79, 38, 103, 1, " px"],
      action: "Choose a position in the sky. Drag slowly to steer the folds or quickly for a delayed trail.",
      use: "Offer a quiet background whose composition can be adjusted without continuous animation.",
      principle:
        "Two sampled waves modulate the lower edge of a luminous curtain. Thin slanted emission strokes have independent heights. Layers use screen compositing and a delayed second phase.",
    },
    (c, s, depth, k) => {
      box(c, 0, 0, 480, 300, 0, vertical(c, 0, 265, k.bottom, k.top, k.paper));
      stars(c, k, 0.92, 16);
      c.save();
      c.globalCompositeOperation = "screen";
      for (let layer = 0; layer < 2; layer++) {
        const u = layer ? s.lag : s.f,
          a = u * tau * 0.72;
        const tint = layer ? k.d : k.a;
        const ridge = x => 122 + 21 * layer + 33 * sin(0.012 * x + a + 0.7 * layer) + 14 * sin(0.029 * x + a * 1.5);
        const points = Array.from({ length: 91 }, (_, i) => [i * 6 - 30, ridge(i * 6 - 30)]);
        for (let i = 0; i < 6; i++) wire(c, points, alpha(tint, 0.035), 14 + i * 8);
        // Reuse one unit gradient per layer. Each transform places its top at the ridge.
        c.fillStyle = ramp(c, 0, 0, 0, -1, alpha(tint, 0.51), [0.31, alpha(tint, 0.21)], alpha(tint, 0));
        for (let x = -10; x < 500; x += 3) {
          const y = ridge(x);
          const h = (0.83 + 0.27 * sin(0.019 * x - a) + 0.12 * cos(1.7 * x)) * depth;
          const dx = 19 * cos(x * 0.017 + a);
          c.save();
          c.transform(1, 0, -dx, h, x, y);
          c.fillRect(-1.5, -1, 3, 1);
          c.restore();
        }
        wire(c, points, alpha(k.ink, 0.41), 1.3);
      }
      c.restore();
      hills(c, 213, 16, k.paper, 135);
      hills(c, 238, 16, k.bottom, 230);
      const rnd = seeded(327);
      c.beginPath();
      for (let j = 0; j < 70; j++) {
        const x = rnd() * 480,
          y = 253 + rnd() * 28,
          h = 21 + 32 * rnd();
        for (let i = 0; i < 3; i++) {
          const b = y - i * h * 0.23,
            w = 0.19 * h - i * 1.8;
          c.moveTo(x - w, b);
          c.lineTo(x, b - h * 0.66);
          c.lineTo(x + w, b);
          c.closePath();
        }
      }
      finish(c, k.bottom);
      box(c, 0, 263, 480, 37, 0, k.bottom);
      mono(c, "N   ·   68°", 240, 273, 13, k.ink);
      grain(c, 0.035);
    }
  );

  define(
    {
      id: "wiper",
      name: "Mist wiper",
      hint: "Clear the fogged window",
      states: ["Fogged", "Clear arc"],
      channel: "Blade angle",
      drag: pull(276),
      period: 720,
      damping: 0.98,
      fullBleed: true,
      colors: ["Sky", "Lagoon"],
      knob: ["Condensation", 90, 40, 140, 5],
      action: "Sweep horizontally from left to right, or tap to clear the window. Reverse to watch the mist return.",
      use: "Reveal a short destination hint inside a seasonal background.",
      principle:
        "The clear region is an angular sector around the wiper pivot. A circular mask retains droplets outside the sweep. The blade tip follows exactly the same angle.",
    },
    (c, s, count, k) => {
      box(c, 0, 0, 480, 300, 0, vertical(c, 0, 300, k.a, k.top, k.b));
      circle(c, 335, 81, 38, k.sun);
      hills(c, 153, 31, k.d, 341);
      hills(c, 193, 19, k.ink, 90);
      box(c, 0, 202, 480, 98, 0, k.a);
      path(
        c,
        [
          [162, 202],
          [171, 116],
          [194, 116],
          [203, 202],
        ],
        k.paper
      );
      box(c, 164, 130, 37, 13, 0, k.d);
      box(c, 163, 160, 39, 14, 0, k.d);
      box(c, 163, 105, 39, 13, 2, k.ink);
      box(c, 173, 87, 19, 18, 0, k.b);
      path(
        c,
        [
          [164, 89],
          [182, 70],
          [201, 89],
        ],
        k.d
      );
      for (let i = 0; i < 12; i++) {
        const x = 55 + ((i * 125) % 343),
          y = 207 + i * 3;
        line(c, x, y, x + 38, y, alpha(k.paper, 0.6), 2);
      }
      const a = PI + 0.17 + s.f * (PI - 0.34);
      c.save();
      c.beginPath();
      c.rect(0, 0, 480, 300);
      c.moveTo(240, 293);
      c.arc(240, 293, 258, PI + 0.17, a);
      c.closePath();
      c.clip("evenodd");
      box(c, 0, 0, 480, 300, 0, alpha(k.top, 0.81));
      const rnd = seeded(904);
      for (let j = 0; j < count; j++) {
        const x = rnd() * 480,
          y = rnd() * 300,
          r = 1 + rnd() * 4;
        oval(c, x, y, r, r * 1.4, alpha(k.a, 0.18), alpha(k.paper, 0.65), 1);
        circle(c, x - 0.22 * r, y - 0.55 * r, r * 0.42, k.paper);
      }
      c.restore();
      at(c, 240, 293, a, () => {
        line(c, 0, 0, 253, 0, k.ink, 7);
        line(c, 75, 0, 252, 0, k.ink, 15);
        line(c, 78, -3, 248, -3, k.paper, 2);
      });
      box(c, 0, 269, 480, 31, 0, k.ink);
      mono(c, s.value ? "HARBOR LIGHT" : "COAST ROAD", 240, 285, 12, k.paper);
    }
  );

  const sunlight = axis(60, 420);
  define(
    {
      id: "sunroom",
      name: "Sunroom desk",
      hint: "Move the window light",
      max: 10,
      initial: 1,
      jump: 6,
      format: n => String(n + 7).padStart(2, "0") + ":00",
      channel: "Light direction",
      drag: sunlight,
      tap: sunlight,
      period: 800,
      damping: 0.97,
      fullBleed: true,
      colors: ["Linen", "Persimmon"],
      knob: ["Slat opening", 22, 8, 32, 1, " px"],
      action: "Drag across the desk to explore the direction of light from 07:00 to 17:00.",
      use: "Evaluate a time-of-day surface behind a small reading widget.",
      principle:
        "Slats project parallel bands over the desk. Cast shadows shift in the opposite direction to the sun. An overhead light shortens shadows near noon.",
    },
    (c, s, opening, k) => {
      const u = s.f * 2 - 1,
        x = u * 32,
        y = 9 + u * u * 17;
      box(c, 0, 0, 480, 300, 0, vertical(c, 0, 300, k.bottom, k.top));
      for (let i = 0; i < 9; i++) line(c, i * 93, -6, i * 93 - 79, 305, alpha(k.ink, 0.045), 2);
      oval(c, 364 + x, 89 + y, 58, 57, alpha(k.ink, 0.2));
      at(c, 188, 166, -0.13, () => {
        box(c, -107 + x * 0.24, -102 + y * 0.48, 214, 204, 9, alpha(k.ink, 0.21));
        box(c, -110, -103, 220, 206, 10, k.d);
        box(c, -108, -99, 212, 195, 9, k.paper);
        for (let i = 0; i < 6; i++) {
          circle(c, -105, -75 + 29 * i, 5, k.ink);
          line(c, -115, -75 + 29 * i, -105, -75 + 29 * i, k.bottom, 3);
        }
        mono(c, "DAILY NOTES", -79, -72, 14, k.ink, "left");
        for (let i = 0; i < 7; i++) line(c, -79, -41 + i * 18, 82, -41 + i * 18, k.bottom, 1.5);
        label(c, String(7 + Math.round(s.f * 10)).padStart(2, "0") + ":00", 1, 5, 44, k.ink, 660);
        box(c, 70, -103, 12, 220, 2, k.a);
        path(
          c,
          [
            [70, 115],
            [76, 108],
            [82, 115],
          ],
          k.bottom
        );
      });
      circle(c, 365, 89, 55, k.paper, k.bottom, 2);
      oval(c, 410, 90, 17, 13, null, k.paper, 8);
      circle(c, 365, 89, 41, radial(c, 365, 95, 49, "#4a281f", "#6b3924", "#c7914d"), k.paper, 8);
      arc(c, 365, 89, 35, -1.9 + u * 0.3, -1 + u * 0.3, "#fddc9f", 2.5);
      at(c, 382, 218, 0.65, () => {
        box(c, -4 + x * 0.15, -66 + y * 0.32, 11, 127, 3, alpha(k.ink, 0.18));
        box(c, -5, -65, 11, 130, 3, k.b);
        box(c, -5, -66, 11, 20, 2, k.a);
        path(
          c,
          [
            [-5, 64],
            [6, 64],
            [0, 83],
          ],
          k.ink
        );
      });
      c.save();
      c.globalCompositeOperation = "multiply";
      for (let i = -5; i < 12; i++) {
        const a = 49 * i + u * 85;
        path(
          c,
          [
            [a, 0],
            [a + 49 - opening, 0],
            [a + 49 - opening + u * 175, 300],
            [a + u * 175, 300],
          ],
          alpha(k.ink, 0.17 + 0.05 * abs(u))
        );
      }
      c.restore();
      grain(c, 0.065);
    }
  );

  define(
    {
      id: "vista",
      name: "Passing coast",
      hint: "Slide the train window",
      max: 100,
      initial: 4,
      jump: 77,
      format: n => n + "% of trip",
      channel: "Track distance",
      drag: pull(-280),
      period: 980,
      damping: 0.98,
      colors: ["Lagoon", "Sky"],
      knob: ["Parallax", 90, 40, 120, 2, "%"],
      action:
        "Swipe left to travel along the coast. Reverse to return to the same stretch of track. Tap for a longer journey.",
      use: "A distance preview for a commute card. The fixed window gives the viewer a stable frame.",
      principle:
        "A finite camera translation samples four layers at different depths. A foreground post crosses faster than the village. No layer drifts after release.",
    },
    (c, s, ratio, k) => {
      const u = (s.f * ratio) / 100;
      tile(c, 32, 21, 416, 244, 46, k.ink, 1.7);
      box(c, 39, 28, 402, 230, 42, k.bottom);
      clip(c, 47, 36, 386, 214, 36, () => {
        box(c, 0, 0, 480, 300, 0, vertical(c, 36, 195, k.a, k.paper));
        circle(c, 348 - 48 * u, 94, 32, k.sun);
        hills(c, 123, 17, k.bottom, 60 * u);
        hills(c, 147, 12, k.d, 160 * u + 13);
        box(c, 0, 164, 480, 103, 0, vertical(c, 164, 255, k.a, k.bottom));
        for (let i = 0; i < 14; i++) {
          const x = 12 + 76 * i - 412 * u;
          if (x < -12 || x > 440) continue;
          const y = 154 - 4 * (i % 3);
          box(c, x, y - 17, 37, 27, 0, k.paper);
          path(
            c,
            [
              [x - 4, y - 17],
              [x + 18, y - 34],
              [x + 41, y - 17],
            ],
            k.ink
          );
          for (let j = 0; j < 3; j++) box(c, x + 4 + j * 11, y - 12, 6, 10, 0, k.d);
        }
        for (let i = 0; i < 28; i++) {
          const x = ((i * 127 + 966 - 235 * u) % 493) - 25;
          line(c, x, 179 + (i % 6) * 6, x + 31, 179 + (i % 6) * 6, alpha(k.paper, 0.41), 1.6);
        }
        for (let i = -1; i < 7; i++) {
          const x = 115 + 318 * i - 1020 * u;
          box(c, x, 37, 12, 225, 1, k.ink);
          line(c, x - 16, 67, x + 28, 67, k.ink, 6);
          wire(
            c,
            [
              [x, 65],
              [x + 158, 102, x + 318, 65],
            ],
            k.ink,
            1.8
          );
        }
        box(c, 0, 227, 480, 33, 0, k.ink);
        path(
          c,
          [
            [89, 36],
            [168, 36],
            [62, 243],
            [-17, 243],
          ],
          "#ffffff1b"
        );
      });
      line(c, 117, 281, 363, 281, alpha(k.ink, 0.28), 3);
      circle(c, 117 + 246 * s.f, 281, 5, k.ink);
    }
  );

  const wind = axis(40, 440);
  define(
    {
      id: "breeze",
      name: "Reed breeze",
      hint: "Change the wind direction",
      max: 10,
      initial: 2,
      jump: 6,
      format: n => (n === 5 ? "Still" : Math.abs(n - 5) + " · " + (n < 5 ? "West" : "East")),
      signals: ["follower"],
      channel: "Wind",
      drag: wind,
      tap: wind,
      period: 660,
      follow: 0.72,
      trail: 0.52,
      fullBleed: true,
      colors: ["Moss", "Lagoon"],
      knob: ["Bend", 46, 12, 64, 2, "°"],
      action: "Pull the breeze from one side to the other. Stop at the central lull to let the reeds stand upright.",
      use: "Encode a signed, low-urgency environmental reading without leaving a running animation.",
      principle:
        "Every reed is a chain of equal-length segments. Bending accumulates toward the tip. A delayed spring and per-stem offsets create a gust while the roots stay fixed.",
    },
    (c, s, degrees, k) => {
      const delta = s.f * 2 - 1;
      box(c, 0, 0, 480, 300, 0, vertical(c, 0, 300, k.top, k.bottom, k.a));
      circle(c, 358, 77, 42, k.b);
      hills(c, 195, 13, alpha(k.a, 0.39), 11);
      hills(c, 221, 21, alpha(k.a, 0.65), 120);
      const rnd = seeded(831);
      for (let i = 0; i < 68; i++) {
        let x = rnd() * 550 - 36,
          y = 310,
          angle = 0;
        const length = 6 + rnd() * 13,
          turn = delta + (s.phase - s.tail) * sin(0.02 * x) * 1.7;
        const col = i < 26 ? blend(k.a, k.paper, 0.27) : blend(k.ink, k.a, rnd() * 0.8);
        const stalk = [[x, y]];
        const jitter = 0.18 * (rnd() - 0.5);
        for (let j = 0; j < 9; j++) {
          angle = ((j / 9) * turn * degrees * PI) / 180 + jitter;
          x += sin(angle) * length;
          y -= cos(angle) * length;
          stalk.push([x, y]);
        }
        wire(c, stalk, col, 1.8);
        at(c, x, y, angle, () => {
          oval(c, 0, -12, 4, 17, i % 3 ? col : k.b);
          for (let n = -1; n < 2; n += 2) line(c, n * 3, -22, n * 5, -35, col, 0.9);
        });
      }
      box(c, 36, 28, 135, 34, 17, alpha(k.paper, 0.87));
      mono(
        c,
        Math.round(abs(delta) * 5) === 0
          ? "CALM"
          : (delta < 0 ? "W" : "E") + "  " + Math.round(abs(delta) * 5) + " m/s",
        103,
        45,
        15,
        k.ink
      );
      grain(c, 0.052);
    }
  );

  // The undistorted contours depend on spacing alone. Keep one lattice per live study.
  function lattice(spacing) {
    const rings = [];
    for (let r = 13; r < 429; r += spacing) {
      const xy = new Float64Array(218);
      for (let j = 0; j <= 108; j++) {
        const a = (tau * j) / 108;
        const w = 1 + 0.095 * sin(3 * a + r * 0.012) + 0.079 * sin(5 * a - 0.018 * r);
        xy[2 * j] = 246 + cos(a) * r * w * 1.34;
        xy[2 * j + 1] = 150 + sin(a) * r * w;
      }
      rings.push({ r, xy });
    }
    return { spacing, rings };
  }

  const focusPoint = p => (Math.round(clamp((p.x - 75) / 330) * 4) + 5 * Math.round(clamp((p.y - 65) / 170) * 2)) / 14;
  const focusPos = i => [75 + (i % 5) * 82.5, 65 + Math.floor(i / 5) * 85];
  define(
    {
      id: "contours",
      name: "Contour field",
      hint: "Place a field source",
      max: 14,
      initial: 6,
      jump: 7,
      format: n => "Source " + ((n % 5) + 1) + " · " + (Math.floor(n / 5) + 1),
      drag: focusPoint,
      tap: focusPoint,
      touch: "none",
      position: focusPos,
      fullBleed: true,
      channel: "Source index",
      period: 580,
      colors: ["Midnight", "Harbor"],
      knob: ["Line spacing", 8, 5, 13, 1, " px"],
      action: "Touch a location to anchor the field. Drag it diagonally across the surface to bend the contour lines.",
      use: "Position a quiet zone in a decorative wallpaper. A fixed lattice makes a layout repeatable.",
      principle:
        "Concentric ellipses perturb according to a softened distance field. Two springs move the source. The curves approach a fixed shape once the source stops.",
    },
    (c, s, spacing, k, cache) => {
      if (cache.lattice?.spacing !== spacing) cache.lattice = lattice(spacing);
      box(c, 0, 0, 480, 300, 0, ramp(c, 0, 0, 480, 300, k.bottom, k.top, k.bottom));
      glow(c, s.u, s.v, 231, k.a, 0.34);
      for (const { r, xy } of cache.lattice.rings) {
        c.beginPath();
        for (let j = 0; j < xy.length; j += 2) {
          const x = xy[j], y = xy[j + 1];
          const dx = x - s.u, dy = y - s.v;
          const f = 5900 / (dx * dx + dy * dy + 2200);
          if (j) c.lineTo(x + dx * f, y + dy * f);
          else c.moveTo(x + dx * f, y + dy * f);
        }
        finish(c, null, blend(k.d, k.a, 0.5 + 0.5 * sin(r / 33)), r % 5 === 0 ? 1.8 : 0.95);
      }
      circle(c, s.u, s.v, 9, k.ink);
      circle(c, s.u, s.v, 3, k.bottom);
    }
  );

  const steep = axis(67, 221, "y");
  define(
    {
      id: "steep",
      name: "Tea infusion",
      hint: "Lower the tea bag",
      max: 5,
      initial: 0,
      jump: 4,
      format: n => (n === 0 ? "Fresh water" : n + " min"),
      drag: steep,
      tap: steep,
      touch: "none",
      period: 820,
      damping: 0.96,
      colors: ["Persimmon", "Moss"],
      signals: ["follower"],
      channel: "Infusion",
      knob: ["Diffusion", 73, 35, 97, 1, " px"],
      action: "Lower the tea bag by dragging down. Choose a steeping duration, or lift it to return to clear water.",
      use: "A tea break timer preview. The gesture sets a duration. No countdown starts.",
      principle:
        "A clipped liquid body mixes a depth gradient with a cluster of translucent plumes around the tea bag. The tag follows the free end of the string.",
    },
    (c, s, radius, k) => {
      const f = s.f,
        y = 66 + 123 * f;
      oval(c, 245, 253, 158, 20, alpha(k.ink, 0.12));
      oval(c, 240, 245, 151, 18, k.paper, k.bottom, 2);
      oval(c, 240, 245, 116, 12, k.bottom);
      oval(c, 341, 165, 48, 42, null, k.paper, 15);
      const glass = () =>
        path(
          c,
          [
            [117, 95],
            [140, 212, 140, 248, 208, 248],
            [254, 248],
            [315, 248, 323, 207, 338, 95],
          ],
          alpha(k.paper, 0.57)
        );
      glass();
      c.save();
      c.clip();
      box(c, 108, 129, 242, 122, 0, vertical(c, 129, 251, blend(k.paper, k.b, f), blend(k.top, k.a, f)));
      for (let j = 0; j < 7; j++) {
        const x = 221 + cos(1.81 * j + f) * 46 * f;
        glow(c, x, y + 18 + 23 * sin(j * 1.43 + f * 3), radius, k.a, 0.19 * f);
      }
      c.restore();
      wire(
        c,
        [
          [192, y],
          [173, y - 53, 144, 73, 114, 95],
          [93, 103, 91, 121, 83, 125],
        ],
        k.ink,
        1.8
      );
      at(c, 218, y, -0.16 + 0.38 * (s.f - s.lag), () => {
        path(
          c,
          [
            [-29, -13],
            [-14, -25],
            [12, -25],
            [27, -13],
            [27, 31],
            [-29, 31],
          ],
          alpha(k.paper, 0.7),
          k.ink,
          1.4
        );
        wire(
          c,
          [
            [-26, -13],
            [26, -13],
          ],
          alpha(k.ink, 0.53),
          1.5
        );
        const rnd = seeded(311);
        for (let j = 0; j < 65; j++) oval(c, -21 + rnd() * 41, 6 + rnd() * 20, 3.6, 1.4, k.ink, null, 1, rnd() * PI);
      });
      oval(c, 227, 130, 104, 13, alpha(k.b, 0.32), alpha(k.paper, 0.82), 2);
      oval(c, 227, 96, 111, 16, null, k.paper, 5);
      wire(
        c,
        [
          [118, 99],
          [141, 214, 140, 247, 208, 248],
          [254, 248],
          [315, 248, 323, 207, 338, 95],
        ],
        k.paper,
        5
      );
      wire(
        c,
        [
          [153, 124],
          [161, 196, 171, 207],
        ],
        alpha(k.paper, 0.67),
        7
      );
      at(c, 82, 146, 0.1, () => {
        box(c, -27, -18, 54, 36, 6, k.ink);
        mono(c, Math.round(5 * f) + " m", 0, 0, 14, k.paper);
      });
    }
  );
})();
