const { test } = require("node:test");
const assert = require("node:assert/strict");
const { performance: grade, limits } = require("../tools/grades.cjs");

function row(values) {
  return {
    trials: [values, [320, 55, 121], values].map(trial => [...trial, 540, 36]),
    reduced_pixels: true, idle_draws: 0, hidden_draws: 0, release_ms: 6.2
  };
}
test("a slow outlier stays in the evidence, all three median limits are binding", () => {
  limits.forEach((limit, i) => {
    assert.equal(grade(row(limit)).value, 10 - i);
    for (const column of [0, 1, 2]) {
      const worse = [...limit];
      worse[column] += 0.1;
      assert.equal(grade(row(worse)).value, 9 - i);
    }
  });
});
test("an incomplete or unstable sample stays unknown", () => {
  const full = row([1, 1, 16.7]);
  for (const missing of [null, {}, { trials: full.trials.slice(0, 2) },
    { hidden_draws: undefined }, { reduced_pixels: false }, { idle_draws: 1 }, { release_ms: NaN }]) {
    assert.equal(grade(missing && Object.keys(missing).length ? { ...full, ...missing } : missing).value, null);
  }
  full.trials[0][0] = null;
  assert.equal(grade(full).value, null);
});
