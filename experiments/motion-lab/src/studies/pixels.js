// Original cell graphics and bounded, deterministic lattice algorithms.
(() => {
  "use strict";
  const { clamp, mix, smooth, tau, seeded } = AriaMotion;
  const { blend, alpha, ramp, vertical, radial, finish, box, oval, circle, line, label, glow, star, grain } =
    AriaMotion.paint;
  const { at, fade, clip, path, wire, arc, tile, bead, tick, mono, progress, axis, pull, radialInput } =
    AriaMotion.studio;
  const define = AriaMotion.studio.group("Pixels", "pixels");
  const { sin, cos, abs, PI } = Math;

  function block(c, x, y, w, h, color) {
    c.fillStyle = color;
    c.fillRect(x, y, w, h);
  }
  function sprite(c, pattern, x, y, scale, colors) {
    pattern.forEach((row, j) =>
      [...row].forEach((symbol, i) => {
        if (colors[symbol]) block(c, x + i * scale, y + j * scale, scale, scale, colors[symbol]);
      })
    );
  }

  define(
    {
      id: "courier",
      name: "Pixel courier",
      hint: "Drive the dispatch van",
      states: ["Queued", "Delivered"],
      channel: "Route position",
      drag: pull(264),
      period: 880,
      damping: 0.96,
      colors: ["Sky", "Persimmon"],
      knob: ["Exhaust pixels", 9, 3, 16],
      action: "Drag the van across town or tap to dispatch the sample envelope. Reverse to bring it back.",
      use: "Make a fictional local delivery concrete without implying a real message was sent.",
      principle:
        "The van advances in quantized steps. Distant rooftops move at a smaller rate. The envelope switches from the cargo bed to the mailbox near arrival.",
    },
    (c, s, count, k) => {
      const x = 35 + Math.round(64 * s.f) * 4,
        y = 151 - (Math.round(s.f * 28) % 2) * 2;
      const rnd = seeded(44);
      for (let j = 0; j < 2; j++) {
        const dx = Math.floor(s.f * (j ? 53 : 25));
        for (let i = 0; i < 14; i++) {
          const u = -31 + i * 43 - dx,
            h = (4 + Math.floor(12 * rnd())) * 7;
          const color = blend(k.paper, k.a, j ? 0.28 : 0.12);
          block(c, u, 206 - h, 38, h, color);
          for (let n = 12; n < h; n += 15)
            for (let m = 0; m < 3; m++) {
              if (rnd() > 0.36) block(c, u + 5 + 10 * m, 206 - n, 5, 7, k.paper);
            }
        }
      }
      block(c, 0, 207, 480, 93, k.ink);
      block(c, 0, 207, 480, 7, k.a);
      for (let i = 0; i < 12; i++) block(c, i * 48 - 32 - Math.round(s.f * 41), 224, 22, 4, k.paper);
      for (let i = 0; i < count; i++) {
        const u = (i / count + s.f * 3) % 1;
        block(c, x - 8 - u * 56, 192 - u * 18, 6, 6, alpha(k.paper, sin(PI * s.f) * (1 - u)));
      }
      sprite(
        c,
        [
          "aaaaaaaaaaa......",
          "aaaaaaaaaaa......",
          "aaaaaaaaaaaddd...",
          "aaaaaaaaaaadwwd..",
          "aaaaaaaaaaadwwwd.",
          "aaaaaaaaaaadddddd",
          "aaaaaaaaaaadddddb",
          "kkkkkkkkkkkkkkkkk",
          "..kkk.......kkk..",
          "..kwk.......kwk..",
          "..kkk.......kkk..",
        ],
        x,
        y,
        5,
        { a: k.a, d: k.d, w: k.paper, b: k.b, k: k.ink }
      );
      block(c, 424, 133, 7, 74, k.ink);
      block(c, 404, 111, 47, 35, k.d);
      block(c, 411, 117, 33, 6, k.ink);
      const f = progress(s.f, 0.68, 0.98);
      const u = Math.floor(mix(x + 12, 411, f)),
        v = Math.floor(mix(y + 11, 122, f) - 63 * sin(f * PI));
      sprite(c, ["wwwwwwww", "wkkkkkkw", "wwkkkkww", "wwwkkwww", "wwwwwwww"], u, v, 4, { w: k.paper, k: k.a });
      mono(c, s.value ? "DELIVERED" : "DISPATCH", 240, 260, 16, k.paper);
    }
  );

  const expose = axis(56, 424);
  const bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  // Only dot pitch changes the landscape samples. Exposure shifts one threshold.
  function halftone(pitch) {
    const levels = new Float64Array(Math.ceil(374 / pitch) * Math.ceil(204 / pitch));
    let index = 0;
    for (let i = 0; i * pitch < 374; i++) {
      const x = i * pitch;
      const ridge = 108 + 18 * sin(0.029 * x) + 11 * cos(0.061 * x) + 6 * sin(0.11 * x);
      for (let j = 0; j * pitch < 204; j++) {
        const y = j * pitch;
        let l = 0.42 + (0.46 * y) / 204;
        if (Math.hypot(x - 249, y - 66) < 37) l = 1;
        if (y > ridge) l = 0.38;
        if (y > 142 + 15 * sin(0.021 * x)) l = 0.18;
        if (y > 162) l = 0.41 + 0.18 * sin(0.76 * y) + 0.26 * Math.exp(-(((x - 242) / 31) ** 2));
        levels[index++] = (bayer[(j % 4) * 4 + (i % 4)] + 0.5) / 16 - Math.round(l * 7) / 7;
      }
    }
    return { pitch, levels };
  }
  define(
    {
      id: "dither",
      name: "Two-ink press",
      hint: "Scrub the exposure",
      max: 20,
      initial: 6,
      jump: 9,
      format: n => n * 5 + "% exposure",
      channel: "Threshold",
      drag: expose,
      tap: expose,
      period: 580,
      colors: ["Linen", "Iris"],
      knob: ["Dot pitch", 4, 3, 7, 1, " px"],
      action: "Slide the exposure control. Watch how an eight-level landscape resolves using just two inks.",
      use: "Explore a low-color landscape for a small clock face or an e-paper theme.",
      principle:
        "An analytic landscape produces eight luminance levels. Each lattice sample compares brightness with a four-by-four ordered threshold. Both contrast extremes retain a visible horizon.",
      sources: [{ label: "Joel Yliluoma · Ordered dithering", url: "https://bisqwit.iki.fi/story/howto/dither/jy/" }],
    },
    (c, s, pitch, k, cache) => {
      if (cache.field?.pitch !== pitch) cache.field = halftone(pitch);
      const exposure = 0.48 * (s.f - 0.5);
      const { levels } = cache.field;
      tile(c, 43, 24, 394, 224, 15, k.paper, 1.1);
      clip(c, 53, 34, 374, 204, 8, () => {
        c.fillStyle = k.ink;
        let index = 0;
        for (let x = 0; x < 374; x += pitch)
          for (let y = 0; y < 204; y += pitch)
            if (exposure < levels[index++]) c.fillRect(53 + x, 34 + y, pitch, pitch);
      });
      line(c, 56, 270, 424, 270, k.paper, 5);
      line(c, 56, 270, 56 + 368 * s.f, 270, k.ink, 4);
      box(c, 49 + 368 * s.f, 259, 14, 22, 3, k.a);
    }
  );

  // Unit cost flood with predecessor links, evaluated once for this fixed map.
  function route() {
    const walls = new Set();
    const width = 25,
      height = 13;
    for (const [x, gap] of [
      [4, 2],
      [9, 10],
      [14, 4],
      [20, 9],
    ]) {
      for (let y = 0; y < height; y++) if (Math.abs(y - gap) > 1) walls.add(y * width + x);
    }
    const start = 6 * width + 1,
      goal = 6 * width + 23;
    const distance = new Map([[start, 0]]),
      parent = new Map(),
      queue = [start];
    for (const cell of queue) {
      const x = cell % width;
      for (const next of [cell + 1, cell - width, cell + width, cell - 1]) {
        if (
          next < 0 ||
          next >= width * height ||
          Math.abs((next % width) - x) > 1 ||
          walls.has(next) ||
          distance.has(next)
        )
          continue;
        distance.set(next, distance.get(cell) + 1);
        parent.set(next, cell);
        queue.push(next);
      }
    }
    if (!distance.has(goal)) throw new Error("Missing route");
    const cells = [goal];
    while (cells[0] !== start) cells.unshift(parent.get(cells[0]));
    return { walls, width, height, distance, cells };
  }
  const grid = route();
  AriaMotion.pixelRoute = grid;
  define(
    {
      id: "pathfinder",
      name: "Route finder",
      hint: "Sweep through a grid search",
      states: ["Unexplored", "Path found"],
      channel: "Search frontier",
      drag: pull(293),
      period: 900,
      damping: 0.96,
      colors: ["Harbor", "Midnight"],
      knob: ["Trail opacity", 45, 15, 80, 1, "%"],
      action:
        "Drag across the grid to advance the search. The wave explores reachable cells before highlighting the shortest route.",
      use: "Explain how a route suggestion was found. The separate frontier and path preserve context.",
      principle:
        "A breadth-first walk visits each open cell once. The wave uses graph distance. Backtracking the stored predecessor links supplies the solution path.",
      sources: [
        {
          label: "Red Blob Games · Graph search",
          url: "https://www.redblobgames.com/pathfinding/a-star/introduction.html",
        },
      ],
    },
    (c, s, alphaPct, k) => {
      const { width, height, walls, cells, distance } = grid;
      const visit = progress(s.f, 0, 0.7) * (cells.length - 1);
      const solution = progress(s.f, 0.66, 1);
      const pos = i => [53 + 15 * (i % width), 43 + 15 * Math.floor(i / width)];
      for (let i = 0; i < width * height; i++) {
        const [x, y] = pos(i),
          d = distance.get(i);
        const color = walls.has(i) ? k.ink : d <= visit ? alpha(k.d, alphaPct / 100) : k.paper;
        block(c, x, y, 12, 12, color);
        if (!walls.has(i) && abs(d - visit) < 0.7 && s.f < 0.7) block(c, x, y, 12, 12, k.d);
      }
      const steps = Math.round((cells.length - 1) * solution);
      for (let j = 0; j <= steps; j++) block(c, ...pos(cells[j]), 12, 12, k.b);
      for (const i of [cells[0], cells.at(-1)]) {
        const [x, y] = pos(i);
        box(c, x - 3, y - 3, 18, 18, 3, k.b, k.bottom, 2);
        block(c, x + 3, y + 3, 6, 6, k.bottom);
      }
      mono(c, solution === 1 ? cells.length - 1 + " STEPS" : "FIND A PATH", 240, 265, 14, k.ink);
    }
  );

  function evolve(rule, depth) {
    const rows = [new Set([0])];
    for (let i = 1; i <= depth; i++) {
      const parent = rows[i - 1],
        next = new Set();
      for (let x = -i; x <= i; x++) {
        const key = 4 * parent.has(x - 1) + 2 * parent.has(x) + Number(parent.has(x + 1));
        if ((rule >> key) & 1) next.add(x);
      }
      rows.push(next);
    }
    return rows;
  }
  AriaMotion.cellRows = evolve;
  const generation = axis(46, 238, "y");
  define(
    {
      id: "automaton",
      name: "Cell garden",
      hint: "Grow one generation at a time",
      max: 24,
      initial: 9,
      jump: 12,
      format: n => "Generation " + n,
      channel: "Generation",
      drag: generation,
      tap: generation,
      touch: "none",
      period: 720,
      colors: ["Midnight", "Cobalt"],
      knob: ["Even rule", 30, 18, 150, 2],
      action:
        "Drag down from the seed. Change the rule to 90 or 110 to compare structures. Go back a generation with the left arrow.",
      use: "Browse deterministic procedural textures with an exact rewind point.",
      principle:
        "A three-cell neighborhood selects one bit of the rule. The selected generation is a read head over a finite triangle. Only even rules are used so an empty background remains empty.",
      sources: [{ label: "MathWorld · Rule 30", url: "https://mathworld.wolfram.com/Rule30.html" }],
    },
    (c, s, rule, k) => {
      const rows = evolve(rule, 24),
        f = s.f * 24;
      for (let n = 0; n <= 24; n++) {
        const y = 43 + 8 * n;
        for (let i = -n; i <= n; i++) {
          const x = 237 + i * 8;
          if (rows[n].has(i) && n <= Math.ceil(f)) {
            const t = clamp(1 + f - n);
            block(c, x, y + 6 * (1 - t), 6, t * 6, blend(k.b, k.a, clamp((f - n) / 8)));
          } else block(c, x + 2, y + 2, 2, 2, k.paper);
        }
      }
      const y = 46 + 8 * f;
      path(
        c,
        [
          [22, y - 5],
          [31, y],
          [22, y + 5],
        ],
        k.d
      );
      mono(c, "RULE " + rule, 37, 265, 13, k.ink, "left");
      mono(c, "ROW " + String(Math.round(f)).padStart(2, "0"), 443, 265, 13, k.ink, "right");
    }
  );

  define(
    {
      id: "loom",
      name: "Pocket loom",
      hint: "Weave in the pattern",
      states: ["Warp", "Woven"],
      channel: "Shuttle position",
      drag: pull(236),
      period: 900,
      damping: 1,
      colors: ["Persimmon", "Lagoon"],
      knob: ["Weave repeat", 4, 2, 8],
      action: "Drag the shuttle to fill a miniature fabric. Reverse to pull the crossing threads back out.",
      use: "Preview a woven theme with a distinct over-under structure at the individual crossing level.",
      principle:
        "A serpentine scan inserts one weft at a time. A modular twill rule decides which strand covers each intersection. Backward travel removes exactly those crossings.",
    },
    (c, s, repeat, k) => {
      tile(c, 61, 32, 358, 234, 17, k.ink, 1.5);
      const colors = [k.b, k.d, k.paper, k.a],
        n = 20,
        u = s.f * n,
        row = Math.min(n - 1, Math.floor(u));
      for (let i = 0; i < 28; i++) {
        const x = 101 + i * 10;
        const warp = colors[Math.floor(i / repeat) % 4];
        block(c, x, 46, 7, 208, warp);
        block(c, x + 1, 46, 2, 208, "#ffffff40");
        for (let j = 0; j < n; j++) {
          const y = 52 + j * 10,
            index = j % 2 ? 27 - i : i;
          if (j + index / 28 >= u) continue;
          const weft = colors[(Math.floor(j / repeat) + 1) % 4];
          block(c, x - 2, y, 11, 8, weft);
          block(c, x - 2, y, 11, 2, "#ffffff44");
          if ((j + i) % repeat < repeat / 2) {
            block(c, x, y - 1, 7, 10, warp);
            block(c, x + 1, y - 1, 2, 10, "#ffffff3a");
          }
        }
      }
      for (let i = 0; i < 2; i++) box(c, 80, 36 + i * 214, 320, 15, 6, k.bottom);
      const x = 101 + 270 * (row % 2 ? 1 - u + row : u - row);
      fade(c, 1 - progress(s.f, 0.97, 1), () => {
        at(c, x, 56 + row * 10, 0, () => {
          path(
            c,
            [
              [-25, 0],
              [-10, -9],
              [12, -9],
              [25, 0],
              [12, 9],
              [-10, 9],
            ],
            k.paper,
            k.ink,
            2
          );
          box(c, -9, -4, 18, 8, 3, k.a);
        });
      });
    }
  );

  // Original five-column block lettering, encoded row by row.
  const letters = {
    O: [14, 17, 17, 17, 17, 17, 14],
    P: [30, 17, 17, 30, 16, 16, 16],
    E: [31, 16, 16, 30, 16, 16, 31],
    N: [17, 25, 25, 21, 19, 19, 17],
    A: [14, 17, 17, 31, 17, 17, 17],
    W: [17, 17, 17, 21, 21, 21, 10],
    Y: [17, 17, 10, 4, 4, 4, 4],
  };
  function bit(word, x, y) {
    if (x % 6 === 5) return false;
    return Boolean(letters[word[Math.floor(x / 6)]][y] & (1 << (4 - (x % 6))));
  }
  define(
    {
      id: "flipdot",
      name: "Flip-dot status",
      hint: "Change the matrix sign",
      states: ["Open", "Away"],
      channel: "Flip wave",
      role: "switch",
      drag: pull(220),
      period: 700,
      damping: 0.99,
      colors: ["Charcoal", "Harbor"],
      knob: ["Dot radius", 6, 4, 7, 1, " px"],
      action: "Tap to switch from OPEN to AWAY, or sweep sideways to inspect individual discs.",
      use: "A low-tech presence indicator. Only cells whose state changes need to turn.",
      principle:
        "Two hand-built masks identify differing dots. Phase delay combines row and column. Each dot projects to an ellipse and changes paint at its narrowest point.",
    },
    (c, s, r, k) => {
      tile(c, 35, 69, 410, 162, 16, k.paper, 1.4);
      box(c, 46, 81, 388, 137, 8, k.bottom);
      for (let y = 0; y < 7; y++)
        for (let x = 0; x < 23; x++) {
          const a = bit("OPEN", x, y),
            b = bit("AWAY", x, y);
          const offset = (x + y * 0.57) / 42;
          const t = a === b ? 0 : progress(s.f, offset, offset + 0.38);
          const u = 64 + 16 * x,
            v = 101 + 16 * y;
          circle(c, u, v, 7.4, "#08090c");
          oval(c, u, v, r, Math.max(0.6, abs(cos(t * PI)) * r), (t < 0.5 ? a : b) ? k.b : k.paper);
        }
      for (const x of [68, 412]) for (const y of [75, 225]) circle(c, x, y, 2.2, k.ink);
      mono(c, "PRESENCE", 240, 258, 12, k.ink);
    }
  );

  const week = axis(113, 366);
  define(
    {
      id: "voxel",
      name: "Isometric week",
      hint: "Extrude task totals",
      states: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
      jump: 4,
      channel: "Weekday",
      drag: week,
      tap: week,
      period: 620,
      colors: ["Iris", "Lagoon"],
      knob: ["Unit height", 10, 6, 13, 1, " px"],
      action:
        "Choose a day along the bottom strip. Each block grows to its sample total, preserving the same task position.",
      use: "Compare the distribution of activities across days using a fixed spatial key.",
      principle:
        "Cells are drawn from the far corner to the near edge in isometric order. Neighboring day counts interpolate in height while each top face retains its footprint.",
    },
    (c, s, height, k) => {
      function amount(i, j, d) {
        return 1 + ((17 * i + 9 * j + 3 * d + i * j * (d + 1)) % 7);
      }
      const q = s.f * 6,
        d = Math.floor(q);
      for (let n = 0; n <= 6; n++)
        for (let i = 0; i < 4; i++) {
          const j = n - i;
          if (j < 0 || j > 3) continue;
          const x = 240 + (i - j) * 42,
            y = 112 + n * 18;
          const h = mix(amount(i, j, d), amount(i, j, d + 1), q - d) * height;
          const col = [k.a, k.d, k.b, k.paper][i];
          path(
            c,
            [
              [x - 40, y - h],
              [x, y + 18 - h],
              [x, y + 18],
              [x - 40, y],
            ],
            blend(col, k.ink, 0.19)
          );
          path(
            c,
            [
              [x + 40, y - h],
              [x, y + 18 - h],
              [x, y + 18],
              [x + 40, y],
            ],
            blend(col, k.ink, 0.45)
          );
          path(
            c,
            [
              [x - 40, y - h],
              [x, y - 18 - h],
              [x + 40, y - h],
              [x, y + 18 - h],
            ],
            col,
            k.top,
            0.7
          );
          for (let v = height; v < h; v += height) line(c, x, y + 18 - v, x + 40, y - v, alpha(k.ink, 0.2), 0.6);
        }
      box(c, 91, 248, 298, 35, 18, k.paper);
      circle(c, 113 + q * 42, 265, 15, k.ink);
      for (let i = 0; i < 7; i++) mono(c, "MTWTFSS"[i], 113 + i * 42, 265, 13, i === Math.round(q) ? k.paper : k.ink);
    }
  );

  define(
    {
      id: "nap",
      name: "Cat nap",
      hint: "Wake the desk companion",
      states: ["Napping", "Available"],
      signals: ["follower"],
      channel: "Wake pose",
      role: "switch",
      period: 620,
      colors: ["Persimmon", "Iris"],
      knob: ["Tail reach", 52, 26, 64, 2, " px"],
      action:
        "Tap to wake the cat. Tap again to put it to bed. The ears, eyes and tail respond on different parts of the gesture.",
      use: "A lighthearted presence switch with a fully still resting pose.",
      principle:
        "A small original cell drawing combines an ear lift, a changing eye mask and a tail sampled along a bent arc. Quantized positions preserve the pixel silhouette.",
    },
    (c, s, reach, k) => {
      const t = s.f,
        x = 135,
        base = 214;
      const y = base - 88 - 8 * Math.round(6 * t);
      block(c, 93, 221, 302, 9, k.ink);
      block(c, 114, 230, 260, 7, k.a);
      const colors = { o: k.a, p: k.paper, d: k.ink, b: k.b };
      for (let i = 0; i <= 26; i++) {
        const a = i / 26;
        const u = 300 + a * 66 + reach * 0.36 * sin(2 * PI * a - 2 * s.lag);
        const v = 202 - a * reach * (0.64 + 1.22 * s.lag) + sin(a * PI) * 16;
        block(c, Math.round(u / 8) * 8, Math.round(v / 8) * 8, 24, 24, k.ink);
      }
      block(c, x, y + 32, 176, base - y - 24, k.ink);
      block(c, x + 8, y + 32, 160, base - y - 24, k.a);
      const ear = Math.round(4 * t);
      for (const u of [x + 8, x + 128]) {
        for (let i = 0; i <= ear; i++) {
          block(c, u + i * 4, y + 1 - i * 8, 40 - 8 * i, 12, k.ink);
          if (i < ear) block(c, u + i * 4 + 8, y + 8 - i * 8, 24 - 8 * i > 0 ? 24 - i * 8 : 0, 10, k.b);
        }
      }
      sprite(
        c,
        [
          ".dddddddddddddddddddd.",
          "ddoooooooobboooooooodd",
          "dooooboooobboooobooood",
          "dooooboooooooooobooood",
          "dooooooooooooooooooood",
          "dooooooooooooooooooood",
          "dooooooooooooooooooood",
          "doooooooppppppoooooood",
          "dooooooppppppppooooood",
          ".dooooooppppppooooood.",
          "..dooooooooooooooood..",
        ],
        x,
        y,
        8,
        colors
      );
      for (const i of [-1, 1]) {
        const u = x + 88 + i * 43;
        const open = progress(t, 0.34, 0.78);
        block(c, u - 12, y + 43, 24, 6, k.ink);
        if (open > 0.1) {
          block(c, u - 8, y + 43 - Math.round(14 * open), 16, Math.round(22 * open), k.ink);
          block(c, u - 4, y + 44 - Math.round(12 * open), 5, 5, k.paper);
        }
        block(c, u - 11, y + 58, 22, 7, k.b);
        sprite(c, ["ddddd", "dpppd", "dpppd", "ddddd"], x + 68 + i * 46, base - 20, 8, colors);
      }
      sprite(c, ["ddd", ".d."], x + 79, y + 59, 6, colors);
      fade(c, 1 - progress(t, 0, 0.48), () => {
        for (const [u, v, z] of [
          [316, 89, 4],
          [348, 49, 6],
        ])
          sprite(c, ["ddddd", "...d.", "..d..", ".d...", "ddddd"], u, v, z, colors);
      });
      fade(c, progress(t, 0.48, 0.95), () => {
        sprite(c, [".dd.dd.", "ddddddd", "ddddddd", ".ddddd.", "..ddd..", "...d..."], 346, 45, 7, { d: k.a });
      });
    }
  );

  function pond(x, y, k, spacing) {
    const u = x - 192,
      v = y - 109;
    const a = u * 0.94 - v * 0.34,
      b = v * 0.94 + u * 0.34;
    const angle = Math.atan2(y - 48, x - 48);
    if (Math.hypot(x - 48, y - 48) < 32 && abs(angle) > 0.33) return k.a;
    if (Math.hypot(x - 315, y - 176) < 27 && Math.atan2(y - 176, x - 315) > -2.24) return k.a;
    if (((a - 8) / 87) ** 2 + (b / 33) ** 2 < 1) {
      if ((a - 70) ** 2 + (b + 9) ** 2 < 22) return k.bottom;
      return sin(0.075 * a) + 0.65 * cos(0.117 * b + a * 0.052) > 0.37 ? k.b : k.ink;
    }
    if (a < -58 && a > -119 && abs(b) < (abs(a) - 57) * 0.64 && abs(b) > (abs(a) - 92) * 1.07) return k.b;
    if (abs(a - 12) < 25 && abs(b) < 49 - 0.86 * abs(a + 3) && abs(b) > 23) return k.ink;
    const dist = Math.hypot(u * 0.8, v);
    return dist % spacing < 3 ? k.paper : k.bottom;
  }
  const detail = axis(80, 400);
  define(
    {
      id: "mosaic",
      name: "Koi decoder",
      hint: "Resolve a tiled picture",
      states: ["32 px", "16 px", "8 px", "4 px"],
      jump: 2,
      drag: detail,
      tap: detail,
      channel: "Subdivision level",
      colors: ["Harbor", "Midnight"],
      knob: ["Ripple pitch", 30, 17, 44, 1, " px"],
      period: 620,
      damping: 0.94,
      action: "Scrub toward the right for progressively smaller tiles. Reverse to return to a low-detail preview.",
      use: "Explore a progressive thumbnail where more sampling resolution reveals a recognizable subject.",
      principle:
        "An analytic fish, two leaves and ripples form a color field. Each square splits into four using a stable local threshold, so adjacent blocks refine at slightly different moments.",
    },
    (c, s, pitch, k, cache) => {
      const level = s.f * 3;
      if (cache.pitch !== pitch) {
        cache.pitch = pitch;
        cache.blocks = [[], [], [], []];
      }
      function cell(x, y, size, depth) {
        const threshold = 0.5 + 0.34 * sin(x * 0.19 + y * 0.37);
        if (depth < 3 && level - depth > threshold) {
          const h = size / 2;
          for (let i = 0; i < 4; i++) cell(x + (i % 2) * h, y + Math.floor(i / 2) * h, h, depth + 1);
        } else {
          const index = x / size + (y / size) * (384 / size);
          const color = (cache.blocks[depth][index] ??= pond(x + size / 2, y + size / 2, k, pitch));
          block(c, 48 + x, 29 + y, size + 0.17, size + 0.17, color);
        }
      }
      clip(c, 48, 29, 384, 224, 12, () => {
        for (let j = 0; j < 7; j++) for (let i = 0; i < 12; i++) cell(32 * i, 32 * j, 32, 0);
      });
      for (let i = 0; i < 4; i++) box(c, 191 + i * 26, 268, 20, 6, 3, i <= Math.round(level) ? k.d : k.paper);
    }
  );
})();
