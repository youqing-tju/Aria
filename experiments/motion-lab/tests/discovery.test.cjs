const { test } = require("node:test");
const assert = require("node:assert/strict");
globalThis.AriaMotion = {};
require("../src/metadata.js");
require("../src/discovery.js");
const { axes, accepts, compare, words, score } = AriaMotion.discovery;
const { studies } = AriaMotion.research;
test("multi-select is a union per facet and an intersection across facets", () => {
  const row = studies.eclipse;
  const tags = { style: ["unrelated", row.tags.style[0]], interaction: ["drag"] };
  assert(accepts(row, { tags, origin: "independent" }));
  assert(!accepts(row, { tags, origin: "original" }));
  assert(!accepts(row, { tags: { ...tags, interaction: ["type"] } }));
  assert(words("eclipse").includes("sergi zal"));
  assert(words("eclipse").includes("technology:canvas-2d"));
});
test("unknown differs from zero and sorts last in both directions on every axis", () => {
  for (const key of Object.keys(axes)) {
    const row = (no, value) => ({ no, review: { [key]: { value } }, performance: { value } });
    const unknown = row(1, null), zero = row(2, 0), high = row(3, 9), peer = row(4, 9);
    const query = threshold => ({ minimum: { [key]: threshold } });
    assert.equal(score(unknown, key), null);
    assert(accepts(unknown, query("unknown")));
    assert(!accepts(unknown, query("0")));
    assert(accepts(zero, query("0")));
    assert(!accepts(zero, query("unknown")));
    assert(accepts(high, query("9")));
    assert(!accepts(high, query("10")));
    for (const reverse of [false, true]) {
      const ordered = [peer, unknown, zero, high].sort((a,b) => compare(a,b,key,reverse));
      assert.deepEqual(ordered.map(x => x.no), reverse ? [2,3,4,1] : [3,4,2,1]);
    }
  }
});
