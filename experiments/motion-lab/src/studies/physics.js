// Reversible geometric models. Their phase is a scrub coordinate, not wall time.
(() => {
  "use strict";
  const { clamp, mix, smooth, tau, seeded } = AriaMotion;
  const { blend, alpha, ramp, vertical, radial, finish, box, oval, circle, line, label, glow, star, grain } =
    AriaMotion.paint;
  const { at, fade, clip, path, wire, arc, tile, bead, tick, mono, progress, axis, pull, radialInput } =
    AriaMotion.studio;
  const define = AriaMotion.studio.group("Physics", "physics");
  const { sin, cos, abs, PI } = Math;

  // Normalized free fall from unit height under g=2. The first impact is at
  // time 1. Subsequent flight intervals are 2e, 2e^2, ... for restitution e.
  function flight(t, e) {
    let time = clamp(t) * (1 + (2 * e) / (1 - e));
    if (time <= 1) return 1 - time * time;
    time -= 1;
    for (let speed = e; speed > 0.0001; speed *= e) {
      if (time < 2 * speed) return Math.max(0, time * (2 * speed - time));
      time -= 2 * speed;
    }
    return 0;
  }
  // Solve 2a sinh(span / 2a) = length for equal-height cable supports.
  function cable(span, length) {
    let low = 1,
      high = 4096;
    for (let n = 0; n < 30; n++) {
      const a = (low + high) / 2;
      if (2 * a * Math.sinh(span / (2 * a)) > length) low = a;
      else high = a;
    }
    const a = (low + high) / 2;
    return x => a * (Math.cosh(span / (2 * a)) - Math.cosh(x / a));
  }
  function trough(t) {
    const delta = 54 * (t * 2 - 1);
    return [151 - delta, 151 + delta];
  }
  function lift(span, height) {
    return Math.sqrt(span * span - height * height);
  }
  function rotate([x, y, z], yaw, pitch) {
    const u = x * cos(yaw) - z * sin(yaw),
      d = x * sin(yaw) + z * cos(yaw);
    return [u, y * cos(pitch) - d * sin(pitch), y * sin(pitch) + d * cos(pitch)];
  }
  AriaMotion.mechanics = { flight, cable, trough, lift, rotate };

  define(
    {
      id: "gyro",
      name: "Paper gyroscope",
      hint: "Turn the three axes",
      states: ["Face", "Tilt", "Side", "Return"],
      channel: "Gimbal rotation",
      drag: pull(276),
      colors: ["Iris", "Lagoon"],
      knob: ["Axis tilt", 38, 18, 58, 1, "°"],
      period: 720,
      damping: 0.72,
      action:
        "Roll across the card to change the viewing angle. The inner paper indicator always has a visible front side.",
      use: "Explore orientation cues for rotating between modes without losing a center reference.",
      principle:
        "Sampled circles in three planes undergo rigid 3D rotations. Sorting short segments by depth separates their front and rear faces. A paper needle passes between them.",
    },
    (c, s, degrees, k) => {
      const angle = s.phase * PI * 1.36,
        pitch = (degrees * PI) / 180 + sin(angle) * 0.21;
      const segments = [];
      const project = ([x, y, z]) => [240 + (x * 560) / (560 - z), 146 + (y * 560) / (560 - z)];
      oval(c, 240, 264, 89, 11, alpha(k.ink, 0.1));
      for (let i = 0; i < 3; i++) {
        let last;
        const radius = 103 - i * 15;
        for (let j = 0; j <= 80; j++) {
          const t = (j * tau) / 80,
            x = radius * cos(t),
            y = radius * sin(t);
          const p = rotate(
            [
              [x, y, 0],
              [x, 0, y],
              [0, x, y],
            ][i],
            angle + i * 0.14,
            pitch
          );
          if (last) segments.push({ a: last, b: p, z: (p[2] + last[2]) / 2, i });
          last = p;
        }
      }
      segments.sort((a, b) => a.z - b.z);
      function wires(front) {
        for (const { a, b, z, i } of segments)
          if (z >= 0 === front) {
            line(
              c,
              ...project(a),
              ...project(b),
              blend([k.a, k.d, k.ink][i], k.paper, clamp(0.18 - z / 245)),
              7 + z / 42
            );
          }
      }
      wires(false);
      at(c, 240, 146, angle - 0.63, () => {
        path(
          c,
          [
            [0, -63],
            [31, 31],
            [0, 16],
            [-31, 31],
          ],
          k.paper,
          k.ink,
          2
        );
        path(
          c,
          [
            [0, -63],
            [0, 16],
            [-31, 31],
          ],
          k.b
        );
        path(
          c,
          [
            [0, -63],
            [31, 31],
            [0, 16],
          ],
          k.a
        );
      });
      bead(c, 240, 146, 9, k.ink);
      wires(true);
    }
  );

  define(
    {
      id: "globe",
      name: "Snow globe",
      hint: "Shake the glass",
      states: ["Dawn", "Dusk"],
      channel: "Shake path",
      drag: pull(167),
      colors: ["Midnight", "Harbor"],
      knob: ["Flakes", 82, 20, 130, 2],
      period: 980,
      damping: 0.99,
      action:
        "Tap or sweep right to shake the miniature. Reverse to pull the same flakes back to their original banks.",
      use: "A finite seasonal reward for resetting a focus session. It falls still without any particle timer.",
      principle:
        "Every flake has fixed departure and landing coordinates. A time-warped parabola lifts it over the village and returns it to a known resting place inside the glass.",
    },
    (c, s, n, k) => {
      const t = s.f,
        charge = sin(PI * t);
      oval(c, 240, 275, 112, 12, alpha(k.bottom, 0.56));
      at(c, 240 + 9 * sin(t * tau * 2) * charge, 136, 0.12 * sin(t * tau * 2) * charge, () => {
        circle(c, 0, 0, 111, vertical(c, -111, 112, blend(k.a, k.bottom, t), k.paper, k.b), alpha(k.ink, 0.8), 2);
        c.save();
        c.clip();
        circle(c, 43 + 12 * t, -53, 23, blend(k.b, k.ink, t));
        for (let i = 0; i < 3; i++) {
          const x = -70 + i * 30,
            y = 37 - 13 * (i % 2);
          for (let j = 0; j < 3; j++)
            path(
              c,
              [
                [x - 21 + j * 3, y - j * 20],
                [x, y - 45 - j * 20],
                [x + 21 - j * 3, y - j * 20],
              ],
              k.bottom
            );
        }
        box(c, 5, 5, 56, 53, 1, k.a);
        path(
          c,
          [
            [-6, 9],
            [33, -23],
            [72, 9],
          ],
          k.ink
        );
        box(c, 26, 25, 14, 28, 2, k.bottom);
        for (const x of [12, 45]) box(c, x, 17, 10, 13, 2, k.b);
        oval(c, 0, 93, 138, 54, k.ink);
        const rng = seeded(441);
        for (let i = 0; i < n; i++) {
          const x0 = rng() * 168 - 84,
            x1 = rng() * 168 - 84,
            h = 32 + rng() * 105;
          const u = progress(t, rng() * 0.18, 0.74 + rng() * 0.26);
          const x = mix(x0, x1, u) + 12 * sin(PI * u) * sin(i);
          const y = 47 + 18 * rng() - 4 * h * u * (1 - u);
          circle(c, x, y, 1 + rng() * 2.8, k.ink, alpha(k.a, 0.42), 0.6);
        }
        circle(c, 0, 0, 107, radial(c, -20, -25, 141, "#ffffff00", [0.65, "#ffffff06"], "#ffffff63"));
        arc(c, 0, 0, 97, 3.61, 4.33, "#ffffff9e", 7);
        c.restore();
        box(c, -83, 88, 166, 37, 12, vertical(c, 88, 125, k.b, blend(k.b, k.bottom, 0.33)));
        star(c, 0, 106, 10, k.bottom);
        line(c, -54, 106, -18, 106, k.bottom, 1.7);
        line(c, 18, 106, 54, 106, k.bottom, 1.7);
      });
    }
  );

  define(
    {
      id: "cradle",
      name: "Impulse relay",
      hint: "Pass the impulse",
      states: ["Left held", "Right held"],
      channel: "Impact phase",
      drag: pull(230),
      colors: ["Charcoal", "Harbor"],
      knob: ["Release angle", 44, 22, 52, 1, "°"],
      period: 760,
      damping: 1,
      action:
        "Pull horizontally to pass momentum through five equal balls. At halfway the outer balls both touch the row.",
      use: "Represent an exclusive left-to-right handoff with a single visible contact event.",
      principle:
        "Only the incoming ball moves before contact. Only the outgoing ball moves after it. Matched angular slopes at the bottom model an ideal equal-mass transfer along a fixed-length arc.",
    },
    (c, s, angle, k) => {
      const t = s.f;
      tile(c, 65, 245, 350, 19, 8, k.paper, 1.5);
      for (const x of [89, 391]) line(c, x, 247, x, 46, alpha(k.ink, 0.36), 7);
      box(c, 74, 41, 332, 12, 6, k.ink);
      for (let i = 0; i < 5; i++) {
        const u = i === 0 ? Math.min(0, t - 0.5) : i === 4 ? Math.max(0, t - 0.5) : 0;
        const a = ((angle * PI) / 180) * sin(PI * u),
          x = 152 + i * 44;
        const px = x + 141 * sin(a),
          py = 53 + 141 * cos(a);
        line(c, x, 53, px, py, k.ink, 1.5);
        circle(c, x, 53, 4, k.b);
        oval(c, px, 245, 20, 4, alpha(k.bottom, 0.4 * cos(a)));
        bead(c, px, py, 22, i === 0 || i === 4 ? k.b : k.ink);
      }
      fade(c, 1 - smooth(abs(t - 0.5) * 19), () => {
        for (let i = 0; i < 4; i++) star(c, 174 + i * 44, 194, 10, k.a);
      });
    }
  );

  const weight = axis(70, 225, "y");
  define(
    {
      id: "scale",
      name: "Spring scale",
      hint: "Load the hanging spring",
      max: 4,
      initial: 1,
      jump: 2,
      format: n => (n + 1) * 50 + " g",
      channel: "Elastic extension",
      drag: weight,
      tap: weight,
      touch: "none",
      period: 460,
      damping: 0.42,
      colors: ["Linen", "Iris"],
      knob: ["Compliance", 20, 11, 24, 1, " px"],
      action:
        "Drag downward or tap a level to choose a load. The spring length reflects both the load and the selected compliance.",
      use: "Teach a scale or show the relative cost of a task. The dial is illustrative.",
      principle:
        "A linear equilibrium extension increases by one compliance unit per load step. A damped solution oscillates about that equilibrium. The coil count is fixed as its pitch changes.",
    },
    (c, s, stiffness, k) => {
      const y = 102 + 4 * stiffness * s.phase;
      tile(c, 163, 26, 126, 17, 7, k.ink, 1);
      line(c, 226, 42, 226, 53, k.ink, 3);
      const curve = Array.from({ length: 99 }, (_, i) => {
        const a = i / 98;
        return [226 + 17 * sin(a * tau * 7), 53 + (y - 53) * a + 3 * sin(a * tau * 14)];
      });
      wire(c, curve, k.a, 4.5);
      line(c, 226, y, 226, y + 18, k.ink, 3);
      for (let i = 0; i < 5; i++) {
        const v = 102 + i * stiffness;
        line(c, 293, v, 310, v, k.ink, 2);
        if (stiffness >= 15 || i % 2 === 0) mono(c, String((1 + i) * 50), 322, v, 12, k.ink, "left");
      }
      path(
        c,
        [
          [272, y - 6],
          [287, y],
          [272, y + 6],
        ],
        k.a
      );
      tile(c, 164, y + 16, 124, 51, 13, k.ink, 1.3);
      mono(c, (Math.round(s.f * 4) + 1) * 50 + " g", 226, y + 42, 18, k.paper);
      for (let i = 0; i < 5; i++) circle(c, 126, 106 + i * 22, 6, i <= 4 * s.f ? k.a : k.paper, k.ink, 1);
    }
  );

  define(
    {
      id: "bounce",
      name: "Bounce drop",
      hint: "Land a fragile token",
      states: ["Raised", "Landed"],
      channel: "Flight time",
      drag: pull(306),
      period: 960,
      damping: 1,
      colors: ["Sky", "Petal"],
      knob: ["Restitution", 52, 25, 72, 1, "%"],
      action:
        "Drag left to right to scrub the impacts. Tap for a complete drop. Change restitution to compare the height of the rebounds.",
      use: "Study how much bounce is tolerable before a confirmation loses its sense of weight.",
      principle:
        "Each free-flight segment is a parabola. At a collision the vertical speed is multiplied by the restitution coefficient. The geometric series gives the total dimensionless duration.",
    },
    (c, s, factor, k) => {
      const e = factor / 100;
      const p = flight(s.f, e),
        x = 71 + 338 * s.f,
        y = 216 - 153 * p;
      box(c, 37, 238, 406, 13, 6, k.ink);
      c.setLineDash([3, 6]);
      wire(
        c,
        Array.from({ length: 161 }, (_, i) => [71 + (338 * i) / 160, 216 - 153 * flight(i / 160, e)]),
        alpha(k.ink, 0.35),
        1.6
      );
      c.setLineDash([]);
      const contact = 1 - smooth(p * 8);
      const squeeze = 0.13 * contact * clamp(6 * (1 - s.f)) * smooth(s.f * 3);
      oval(c, x, 238, 22 + 17 * p, 4 + 3 * p, alpha(k.ink, 0.26 - 0.16 * p));
      at(
        c,
        x,
        y + 22 * squeeze,
        0,
        () => {
          bead(c, 0, 0, 22, k.a);
          at(c, 0, 0, 9 * s.f, () => star(c, 0, 0, 13, k.paper));
        },
        1 + squeeze,
        1 - squeeze
      );
      mono(c, "e = " + e.toFixed(2), 409, 59, 14, k.ink, "right");
    }
  );

  const balance = axis(123, 357);
  define(
    {
      id: "vessels",
      name: "Linked vessels",
      hint: "Balance two reservoirs",
      max: 10,
      initial: 2,
      jump: 5,
      format: n => n * 10 + " / " + (10 - n) * 10,
      signals: ["follower"],
      channel: "Volume shift",
      drag: balance,
      tap: balance,
      period: 640,
      damping: 0.59,
      colors: ["Harbor", "Midnight"],
      knob: ["Surface tilt", 9, 0, 18, 1, " px"],
      action:
        "Slide toward the right to transfer the sample from the right cup into the left. Stop at the middle for equal levels.",
      use: "Adjust two complementary budgets with one input. Their sum must stay constant.",
      principle:
        "Percentages divide the usable volume above a fixed reserve. Equal cross sections give opposite changes of height. Surface slope decays with the difference between leading and trailing springs, preserving area under each straight waterline.",
    },
    (c, s, angle, k) => {
      const levels = trough(s.phase);
      const d = clamp(6 * (s.phase - s.tail), -1, 1) * angle;
      const points = [
        [122, 203],
        [122, 249, 168, 249],
        [312, 249],
        [358, 249, 358, 203],
      ];
      wire(c, points, alpha(k.ink, 0.26), 30);
      wire(c, points, k.a, 17);
      for (let i = 0; i < 2; i++) {
        const x = 122 + i * 236,
          y = levels[i];
        box(c, x - 62, 40, 124, 193, 18, k.bottom, k.ink, 2.5);
        clip(c, x - 57, 46, 114, 182, 15, () => {
          path(
            c,
            [
              [x - 57, y - d],
              [x + 57, y + d],
              [x + 57, 232],
              [x - 57, 232],
            ],
            vertical(c, y - 10, 234, k.d, k.a)
          );
          for (let j = 0; j < 5; j++) line(c, x - 55, 78 + j * 30, x - 44, 78 + j * 30, alpha(k.ink, 0.62), 1.5);
          line(c, x - 57, y - d, x + 57, y + d, k.ink, 2);
          box(c, x + 37, 58, 8, 149, 4, alpha(k.ink, 0.16));
          mono(c, (i ? 100 : 0) + (i ? -1 : 1) * Math.round(s.f * 10) * 10 + "%", x, 67, 18, k.ink);
        });
      }
      const a = sin(s.f * PI);
      circle(c, 240, 138, 34, k.paper, k.b, 2);
      at(c, 240, 138, PI * s.f, () => line(c, -19, 0, 19, 0, k.b, 7));
      fade(c, a, () => circle(c, 240, 138, 7, k.b));
    }
  );

  define(
    {
      id: "cable",
      name: "Slack line",
      hint: "Pull the supports apart",
      max: 20,
      initial: 2,
      jump: 12,
      format: n => 170 + 8 * n + " px",
      channel: "Support span",
      drag: (p, start, opt, v, down) => start + p.dx / (down.x < 240 ? -80 : 80),
      period: 600,
      damping: 0.77,
      colors: ["Mulberry", "Harbor"],
      knob: ["Cable length", 366, 340, 390, 2, " px"],
      action:
        "Drag either post outward to take up slack. Reverse slowly and watch how the center responds to the last few pixels.",
      use: "Design a connection between movable widgets with a stable visual length.",
      principle:
        "A bisection solve recovers the catenary parameter for a fixed cable length and a changing horizontal span. Evenly spaced arc-length samples carry the lights.",
      sources: [{ label: "MathWorld · Catenary", url: "https://mathworld.wolfram.com/Catenary.html" }],
    },
    (c, s, len, k) => {
      const span = 170 + 160 * s.f,
        sag = cable(span, len);
      const points = Array.from({ length: 101 }, (_, i) => {
        const x = span * (i / 100 - 0.5);
        return [240 + x, 72 + sag(x)];
      });
      const sums = [0];
      for (let i = 1; i < points.length; i++) {
        sums.push(sums[i - 1] + Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]));
      }
      for (const j of [-1, 1]) {
        const x = 240 + (j * span) / 2;
        line(c, x, 72, x, 253, k.paper, 10);
        box(c, x - 20, 250, 40, 11, 5, k.ink);
        bead(c, x, 72, 10, k.ink);
      }
      wire(c, points, k.ink, 2.5);
      for (let j = 1; j <= 9; j++) {
        const target = (j * len) / 10,
          i = sums.findIndex(u => u >= target);
        const t = (target - sums[i - 1]) / (sums[i] - sums[i - 1]);
        const [x, y] = points[i].map((v, n) => mix(points[i - 1][n], v, t));
        const col = [k.b, k.a, k.d][j % 3];
        glow(c, x, y + 13, 31, col, 0.56);
        line(c, x, y, x, y + 9, k.ink, 2);
        bead(c, x, y + 14, 6, col);
      }
      mono(c, 170 + 8 * Math.round(s.f * 20) + " px", 240, 43, 16, k.ink);
    }
  );

  define(
    {
      id: "gears",
      name: "Gear ratio",
      hint: "Drive the second wheel",
      max: 12,
      initial: 1,
      jump: 5,
      format: n => n * 30 + "° input",
      channel: "Input shaft",
      drag: pull(268),
      period: 700,
      colors: ["Charcoal", "Cobalt"],
      knob: ["Driven teeth", 22, 16, 26],
      action: "Drag sideways to rotate the small input wheel. Compare its index mark with the larger driven gear.",
      use: "Make a linked setting legible by showing how a small change propagates to a dependent quantity.",
      principle:
        "Pitch radii scale with tooth count. Angular displacement scales by the inverse ratio with a sign change. The alternating tooth profiles are illustrative.",
    },
    (c, s, n, k) => {
      const drive = 14,
        r = drive * 3.5,
        R = n * 3.5;
      const X = 240 - R,
        Y = 240 + r;
      function gear(x, y, size, teeth, a, color) {
        at(c, x, y, a, () => {
          const outline = [];
          for (let i = 0; i < teeth; i++) {
            for (const [p, d] of [
              [-0.5, -6],
              [-0.28, -6],
              [-0.16, 5],
              [0.16, 5],
              [0.28, -6],
            ]) {
              const z = (tau * (i + p)) / teeth;
              outline.push([(size + d) * cos(z), (size + d) * sin(z)]);
            }
          }
          path(c, outline, color, k.bottom, 1.5);
          circle(c, 0, 0, size * 0.67, k.bottom);
          for (let i = 0; i < 5; i++) at(c, 0, 0, (tau * i) / 5, () => line(c, 0, 0, 0, size * 0.72, color, 9));
          circle(c, 0, 0, 16, color);
          bead(c, 0, 0, 8, k.paper);
          circle(c, 0, -size + 12, 5, k.bottom, k.ink, 1.5);
        });
      }
      gear(X, 146, r, drive, tau * s.phase, k.b);
      gear(Y, 146, R, n, PI + PI / n - (tau * s.phase * drive) / n, k.a);
      mono(c, "14 : " + n, 240, 273, 16, k.ink);
      line(c, X, 146 - r - 22, X, 146 - r - 11, k.d, 3);
    }
  );

  const rise = axis(190, 70, "y");
  define(
    {
      id: "lift",
      name: "Scissor lift",
      hint: "Raise the toolbar",
      max: 6,
      initial: 1,
      jump: 4,
      format: n => "Level " + (n + 1),
      channel: "Platform height",
      drag: rise,
      tap: rise,
      touch: "none",
      period: 560,
      colors: ["Sky", "Linen"],
      knob: ["Bar length", 157, 134, 188, 1, " px"],
      action:
        "Drag the floating toolbar upward or choose a resting height. Follow the rolling ends of the paired struts.",
      use: "Explore a height adjustment with a visible relationship between vertical motion and the space occupied below.",
      principle:
        "Two crossed link pairs share the vertical rise. Solving the horizontal projection from a fixed diagonal prevents the bars from stretching.",
    },
    (c, s, span, k) => {
      const h = 26 + 60 * s.f,
        w = lift(span, h),
        left = 240 - w / 2,
        right = 240 + w / 2;
      tile(c, 119, 236, 242, 21, 9, k.ink);
      for (let i = 0; i < 2; i++) {
        const y = 239 - i * h;
        line(c, left, y, right, y - h, k.d, 11);
        line(c, left, y - h, right, y, k.a, 11);
        bead(c, 240, y - h / 2, 7, k.ink);
        for (const x of [left, right]) {
          bead(c, x, y, 7, k.ink);
          bead(c, x, y - h, 7, k.ink);
        }
      }
      const y = 239 - h * 2;
      tile(c, 120, y - 44, 240, 43, 14, k.paper, 1.3);
      for (let i = 0; i < 5; i++) {
        const x = 154 + 43 * i;
        if (i === 0) star(c, x, y - 22, 13, k.a);
        else if (i === 1) tick(c, x, y - 22, 9, k.ink);
        else if (i === 2) circle(c, x, y - 22, 9, null, k.ink, 2.5);
        else if (i === 3) box(c, x - 8, y - 30, 16, 16, 4, null, k.ink, 2);
        else for (let n = -1; n <= 1; n++) circle(c, x + n * 7, y - 22, 2.2, k.ink);
      }
    }
  );

  // Fixed iteration count and fixed seeds make both directions retrace the same packing.
  function cluster(t, gap) {
    const points = Array.from({ length: 10 }, (_, i) => {
      const a = (tau * i) / 10;
      return { x: 240 + 119 * cos(a), y: 151 + 75 * sin(a), r: 14 + 5 * (i % 3) };
    });
    points.push({ x: 240, y: 151, r: 16 + 55 * t });
    for (let pass = 0; pass < 12; pass++) {
      for (let i = 0; i < 10; i++)
        for (let j = i + 1; j < 11; j++) {
          const a = points[i],
            b = points[j],
            dx = a.x - b.x,
            dy = a.y - b.y;
          const dist = Math.max(0.0001, Math.hypot(dx, dy));
          const d = (Math.max(0, a.r + b.r + gap - dist) / dist) * (j === 10 ? 1 : 0.5);
          a.x += d * dx;
          a.y += d * dy;
          if (j !== 10) {
            b.x -= d * dx;
            b.y -= d * dy;
          }
        }
    }
    return points;
  }
  AriaMotion.mechanics.cluster = cluster;
  define(
    {
      id: "packing",
      name: "Breathing room",
      hint: "Expand the central task",
      states: ["Overview", "Focus"],
      channel: "Exclusion radius",
      period: 580,
      colors: ["Midnight", "Mulberry"],
      knob: ["Clearance", 11, 3, 15, 1, " px"],
      drag: pull(166),
      action: "Drag right or tap the central task to enlarge it. Pull back to undo the displacement.",
      use: "Expand one task while conserving neighboring targets and their identities.",
      principle:
        "A fixed central disc grows inside a ring. Twelve rounds of pairwise projection resolve overlaps. Starting from the same anchors each frame removes drift during repeated reversals.",
    },
    (c, s, gap, k) => {
      const points = cluster(s.f, gap);
      const node = points[10];
      glow(c, 240, 151, 139, k.a, 0.22);
      points.slice(0, 10).forEach((p, i) => {
        line(c, 240, 151, p.x, p.y, alpha(k.ink, 0.16), 1.6);
        bead(c, p.x, p.y, p.r, [k.b, k.a, k.d, k.ink][i % 4]);
        if (i % 3 === 2) star(c, p.x, p.y, 10, k.bottom);
      });
      bead(c, node.x, node.y, node.r, k.a);
      fade(c, 1 - progress(s.f, 0.15, 0.57), () => star(c, 240, 151, 11, k.bottom));
      fade(c, progress(s.f, 0.45, 0.93), () => {
        label(c, "Write", 240, 142, 26, k.bottom, 650);
        mono(c, "25 MIN", 240, 169, 14, k.bottom);
      });
    }
  );
})();
