// Run with node --test tests/studio.test.cjs. No DOM or packages required.
const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const root = path.resolve(__dirname, "..");
const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
for (const [, script] of html.matchAll(/<script src="(src\/[a-z/]+\.js)">/g)) {
  if (script === "src/runtime.js") break;
  require(path.join(root, script));
}
const A = globalThis.AriaMotion;
const specs = A.catalog.filter(s => !s.original);

function model(id, field = "initial") {
  const spec = A.catalog.find(s => s.id === id);
  const setup = Object.fromEntries(Object.entries(spec.parameters).map(([key, p]) => [key, p[field]]));
  const model = A.models.create(id, setup);
  model.tune();
  return model;
}

function settle(m) {
  for (let i = 0; i < 420; i++) {
    if (!m.advance(1 / 60, false)) return;
  }
  assert.fail("Model did not settle");
}

test("Unique, complete manifests with registered source, skins and renderer", () => {
  for (const field of ["id", "name"]) {
    assert.equal(new Set(A.catalog.map(s => s[field])).size, A.catalog.length);
  }
  for (const s of A.catalog) {
    assert.ok(fs.existsSync(path.join(root, "src", s.file)), s.id);
    assert.equal(typeof A.views[s.id], "function");
    assert.ok(Object.values(A.skins[s.id]).length >= 2);
    assert.ok(Object.values(A.skins[s.id]).every(Boolean));
    for (const p of Object.values(s.parameters)) {
      assert.ok(p.min < p.max && p.initial >= p.min && p.initial <= p.max && p.step > 0, s.id);
      assert.equal((p.initial - p.min) % p.step, 0, s.id + " parameter step");
    }
  }
});

for (const spec of specs) {
  test(spec.id + " reverses, cancels, validates incoming values and reaches every integer stop", () => {
    for (const field of ["min", "initial", "max"]) {
      const m = model(spec.id, field);
      const direct = model(spec.id, field);
      assert.equal(m.value(), spec.initial);
      for (const invalid of [-1, NaN, true, 0.5, spec.max + 1]) {
        assert.throws(() => m.apply(invalid));
        assert.equal(m.value(), spec.initial);
      }
      for (let i = 0; i < 80; i++) {
        m.activate();
        direct.activate();
        m.advance((i % 7) * 0.006, false);
        direct.advance(0, true);
        assert.equal(m.value(), direct.value());
        assert.ok(Object.values(m.state()).every(Number.isFinite));
      }
      settle(m);
      assert.deepEqual(m.state(), direct.state());
      const old = m.value();
      m.down({ x: 170, y: 128, inside: true });
      for (const dx of [-800, 150, -20, 300, 0]) {
        m.move({ x: 170+dx, y: 128-dx, dx, dy: -dx, moved: true, vx: dx*3, inside: false });
        m.advance(0.014, false);
        assert.equal(m.value(), old);
        assert.ok(Object.values(m.state()).every(Number.isFinite));
      }
      m.cancel();
      settle(m);
      assert.equal(m.value(), old);
      assert.equal(m.state().f, old / spec.max);
      m.key("Home");
      for (let n = 0; n <= spec.max; n++) {
        assert.equal(m.value(), n);
        m.advance(0, true);
        assert.equal(m.state().f, n / spec.max);
        assert.ok(spec.status(m.state()).length > 0);
        assert.ok(m.key("ArrowRight"));
      }
      assert.equal(m.value(), spec.max);
      m.key("End");
      m.key("ArrowLeft");
      assert.equal(m.value(), spec.max - 1);
      assert.equal(m.key("Escape"), false);
    }
  });
}

function gesture(id, x, y, dx, dy, start = 0) {
  const m = model(id);
  m.apply(start);
  m.advance(0, true);
  m.down({ x, y, inside: true });
  const p = { x:x+dx, y:y+dy, dx, dy, moved:true, inside:true, vx:0 };
  m.move(p);
  assert.equal(m.value(), start);
  m.up(p);
  settle(m);
  return m.value();
}

test("Pull thresholds, tearing and asymmetric latching", () => {
  assert.equal(gesture("cord",291,190,0,37), 0);
  assert.equal(gesture("cord",291,190,0,42), 1);
  assert.equal(gesture("cord",291,190,0,42,1), 0);
  assert.equal(gesture("ticket",286,83,0,79), 0);
  assert.equal(gesture("ticket",286,83,0,90), 1);
  assert.equal(gesture("clasp",135,148,38,0), 0);
  assert.equal(gesture("clasp",345,148,-55,0), 1);
  assert.equal(gesture("clasp",260,148,55,0,1), 1);
  assert.equal(gesture("clasp",260,148,72,0,1), 0);
});

test("Angular gap, vertical gain, symmetric handles, row crossings and prefix matching", () => {
  assert.equal(gesture("detent",240,149,-79,82), 0);
  assert.equal(gesture("detent",240,149,79,82), 11);
  assert.equal(gesture("carry",266,113,0,-32,8), 9);
  assert.equal(gesture("carry",142,113,0,-32,8), 18);
  assert.ok(gesture("elastic",200,160,90,0,100) > gesture("elastic",200,160,90,-100,100));
  assert.equal(gesture("bracket",240,115,-97,0), gesture("bracket",240,115,97,0));
  assert.equal(gesture("anchor",360,70,-244,80,2), 3);
  const search = model("constellation");
  assert.equal(search.key("Y"), false);
  for (const [i,key] of ["s","K","y","Backspace"].entries()) {
    assert.ok(search.key(key));
    assert.equal(search.value(), [1,2,3,2][i]);
  }
});

test("An interrupted portal retains the first center until settled", () => {
  const m = model("portal");
  m.down({x:51,y:244,inside:true});
  m.up({x:51,y:244,inside:true,moved:false});
  m.advance(0.16, false);
  const middle = m.state().f;
  assert.ok(middle > 0 && middle < 1);
  m.down({x:453,y:90,inside:true});
  m.up({x:453,y:90,inside:true,moved:false});
  assert.equal(m.state().x, 51);
  assert.equal(m.state().f, middle);
  settle(m);
  assert.equal(m.value(), 0);
  assert.equal(gesture("peel",396,261,-160,-100), 1);
  assert.equal(gesture("compare",268,144,167,0), 100);
});

test("Workspace drop boundary, end rows and duration clamp", () => {
  assert.equal(gesture("handoff",130,157,117,0),0);
  assert.equal(gesture("handoff",130,157,138,0),1);
  assert.equal(gesture("ribbon",240,61,0,210),3);
  assert.equal(gesture("ribbon",240,221,0,-197,3),0);
  assert.equal(gesture("cascade",130,98,400,0),6);
  assert.equal(gesture("dock",164,150,155,0,1),3);
});

test("Reading boundaries and direct directory keys", () => {
  assert.equal(gesture("minimap",380,125,0,155),35);
  assert.equal(gesture("tide",270,175,0,-127),100);
  assert.equal(gesture("line",245,201,0,-151,4),0);
  const index = model("alphabet");
  assert.ok(index.key("e"));
  assert.equal(index.value(),4);
  assert.equal(index.key("z"),false);
  assert.ok(index.key("A"));
  assert.equal(index.value(),0);
});

test("Sample correction rejects unexpected letters and completion can be undone", () => {
  const m = model("validation");
  assert.ok(m.key("M"));
  assert.ok(m.key("z"));
  assert.equal(m.value(),1);
  m.advance(0.014,false);
  assert.notEqual(m.state().reject,0);
  m.advance(0,true);
  assert.equal(m.state().reject,0);
  for (const key of ["I","N","T"]) m.key(key);
  assert.equal(m.value(),4);
  m.key("Backspace");
  assert.equal(m.value(),3);
  assert.equal(gesture("finish",136,258,289,0,53),100);
  assert.equal(gesture("finish",375,258,-305,0,100),0);
  assert.equal(gesture("notices",325,150,-210,0),1);
});
