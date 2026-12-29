// Run with node --test tests/models.test.cjs, without npm install.
const test = require("node:test");
const assert = require("node:assert/strict");
require("../src/motion.js");
require("../src/catalog.js");
require("../src/domain.js");
require("../src/models.js");
require("../src/skins.js");

const { Spring, models, catalog, skins, lens, inverseLens, elapsed, seeded, percentile } = AriaMotion;
function near(x, y, error = 1e-8) {
  assert.ok(Math.abs(x - y) < error, x + " is not close to " + y);
}
function create(id, settings = {}) {
  const spec = catalog.find(item => item.id === id);
  const params = Object.fromEntries(Object.entries(spec.parameters).map(([key, p]) => [key, p.initial]));
  const model = models.create(id, Object.assign(params, settings));
  model.tune();
  return model;
}
function finish(model) {
  for (let i = 0; i < 360; i++) {
    if (!model.advance(1 / 60, false)) return model.state();
  }
  assert.fail("Motion did not settle in six simulated seconds");
}

test("closed-form springs agree at 30, 60, 120 and 240 Hz", () => {
  for (const damping of [0.5, 0.78, 0.99999999, 1]) {
    const run = rate => {
      const s = new Spring(0.7, 1.8, damping);
      s.aim(-2.5);
      s.v = 3;
      for (let i = 0; i < rate / 5; i++) s.step(1 / rate);
      return s;
    };
    const reference = run(30);
    for (const rate of [60, 120, 240]) {
      const current = run(rate);
      near(current.x, reference.x);
      near(current.v, reference.v);
    }
  }
});

test("retargeting does not jump or discard momentum", () => {
  const s = new Spring(0);
  s.aim(1);
  s.step(0.05);
  const { x, v } = s;
  assert.ok(v > 0 && x > 0);
  s.aim(0);
  assert.equal(s.v, v);
  assert.equal(s.x, x);
  s.step(0.001);
  assert.ok(s.x > x);
  s.finish();
  assert.deepEqual([s.active, s.x, s.v], [false, 0, 0]);
});

test("time bounds protect resume and slow playback from a long gap", () => {
  assert.equal(elapsed(null, 100000, 1), 0);
  assert.equal(elapsed(220, 219, 0.5), 0);
  assert.equal(elapsed(10, 11000, 0.25), 0.016);
  assert.equal(elapsed(210, 230, 1), 0.02);
  assert.equal(percentile([], 0.95), null);
  assert.equal(percentile([2, 8, 1, 6], 0.95), 8);
});

test("all studies have bounded settings, clickable states and independent palettes", () => {
  const seen = new Set();
  for (const item of catalog) {
    assert.ok(!seen.has(item.id));
    seen.add(item.id);
    assert.ok(Object.keys(skins[item.id]).length >= 2);
    for (const p of Object.values(item.parameters)) {
      assert.ok(p.initial >= p.min && p.initial <= p.max && p.step > 0);
      assert.equal((p.initial - p.min) % p.step, 0);
    }
    const a = create(item.id), b = create(item.id);
    const before = item.status(a.state());
    a.activate();
    assert.notEqual(item.status(a.state()), before);
    assert.equal(item.status(b.state()), before);
    b.activate();
    assert.equal(b.advance(0, true), false);
    assert.deepEqual(finish(a), b.state());
  }
});

test("extreme settings and rapid retargets settle at the exact reduced endpoint", () => {
  const random = seeded(1001);
  for (const item of catalog) {
    for (const bound of ["min", "max"]) {
      const params = Object.fromEntries(Object.entries(item.parameters).map(([k, p]) => [k, p[bound]]));
      const model = create(item.id, params);
      const snap = create(item.id, params);
      for (let i = 0; i < 17; i++) {
        model.activate();
        snap.activate();
        model.advance(0.008 + random() * 0.05, false);
      }
      snap.advance(0, true);
      assert.deepEqual(finish(model), snap.state());
    }
  }
});

test("the magnifier is monotone, fixes the cursor and both ends, and inverts", () => {
  for (const focus of [0, 0.000001, 0.25, 0.69, 0.999999, 1]) {
    for (const strength of [0, 0.2, 1.75, 4, 5]) {
      near(lens(0, focus, strength), 0);
      near(lens(focus, focus, strength), focus);
      near(lens(1, focus, strength), 1);
      let prev = -1;
      for (let i = 0; i <= 200; i++) {
        const t = i / 200;
        const x = lens(t, focus, strength);
        assert.ok(x > prev);
        near(inverseLens(x, focus, strength), t);
        prev = x;
      }
    }
  }
});

test("a click on a magnified hour selects that hour at every zoom", () => {
  for (const zoom of [0, 0.75, 2, 4]) {
    for (let hour = 8; hour <= 12; hour++) {
      const m = create("timeline", { zoom });
      const x = 42 + 396 * lens((hour - 8) / 4, m.state().cursor, zoom * 0.44);
      m.down({ x, y: 188 });
      m.up();
      assert.equal(finish(m).minutes, hour * 60);
    }
  }
});

test("fine scrubbing reduces gain and cancel preserves the last committed time", () => {
  const value = dy => {
    const m = create("timeline");
    m.down({ x: 265, y: 80 });
    m.move({ x: 350, dy });
    const result = m.state();
    m.cancel();
    assert.equal(finish(m).minutes, 615);
    return result.cursor;
  };
  assert.ok(value(-100) < value(0));
  const m = create("timeline", { step: 10 });
  assert.equal(m.state().minutes, 620);
  m.key("End");
  m.key("ArrowRight");
  assert.equal(finish(m).text, "12:00");
  m.key("Home");
  m.key("PageDown");
  assert.equal(finish(m).text, "08:00");
});

test("grabbing a moving moon freezes its phase, then cancellation restores its target", () => {
  const m = create("eclipse");
  m.activate();
  m.advance(0.11, false);
  const current = m.state().phase;
  assert.ok(current > 0 && current < 1);
  m.down();
  m.advance(0.2, false);
  near(m.state().phase, current);
  m.move({ dx: -130 });
  near(m.state().phase, 0);
  m.cancel();
  assert.deepEqual(finish(m), { night: true, phase: 1 });
  m.down();
  m.move({ dx: -93 });
  m.up({ moved: true, vx: 0 });
  assert.deepEqual(finish(m), { night: false, phase: 0 });
});

test("pocket resistance is bounded and a fast release completes a short pull", () => {
  const m = create("pocket");
  m.down({ y: 10 });
  m.move({ dx: 3000, y: 0, vx: 1000 });
  assert.ok(m.state().slide >= -0.11);
  m.move({ dx: -48, y: 120, vx: -780 });
  m.up({ moved: true, vx: -780 });
  assert.equal(finish(m).slide, 1);
  m.down({ y: 160 });
  m.move({ dx: -5000, y: 300, vx: -1800 });
  assert.ok(m.state().slide <= 1.11);
  m.cancel();
  assert.equal(finish(m).open, true);
});

test("all four orbit slots are reachable and the nearest wrap can go backwards", () => {
  const m = create("orbit");
  const left = m.state().items[3];
  m.down(left);
  m.up({ moved: false });
  assert.equal(finish(m).turn, -1);
  assert.equal(m.state().selected, "Break");
  for (const name of models.tasks) {
    m.key("ArrowRight");
    assert.equal(finish(m).selected, name);
  }
  m.down({ x: 240, y: 200 });
  m.move({ dx: -140 });
  m.cancel();
  assert.equal(finish(m).turn, 3);
});

test("dragging away from the key cancels, and a fast tap still compresses the cap", () => {
  const m = create("keycap");
  m.down();
  m.advance(0.12, false);
  assert.ok(m.state().press > 0.9);
  m.up({ inside: false });
  assert.equal(finish(m).running, false);
  m.activate();
  m.advance(0.017, false);
  assert.ok(m.state().press > 0.2);
  assert.equal(finish(m).running, true);
});

test("host values can be validated and changed independently of a renderer", () => {
  for (const [id, value, expected] of [
    ["eclipse", true, true], ["keycap", true, true], ["orbit", -1, 3],
    ["timeline", 752, 720], ["bloom", false, false], ["pocket", true, true]
  ]) {
    const input = create(id);
    input.apply(input.normalize(value));
    assert.equal(input.value(), expected);
    assert.throws(() => input.normalize("untrusted input"), TypeError);
    assert.equal(input.value(), expected);
    const target = finish(input);
    const direct = create(id);
    direct.apply(direct.normalize(value));
    direct.advance(0, true);
    assert.deepEqual(target, direct.state());
  }
});
