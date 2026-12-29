// Reproducible local bands. The three medians are tested independently.
const limits = [
  [8, 1, 17], [17, 2, 20], [25, 4, 25], [34, 6, 34], [50, 9, 42],
  [67, 12, 51], [85, 16, 67], [100, 24, 85], [150, 33, 100]
];

const valid = n => Number.isFinite(n) && n >= 0;
function performance(row) {
  const unknown = { value: null };
  if (!row || !Array.isArray(row.trials) || row.trials.length < 3 ||
      row.trials.some(t => !Array.isArray(t) || t.length !== 5 || !t.every(valid) ||
        t[4] < 1 || t[3] < t[0]) ||
      !valid(row.hidden_draws) || !valid(row.idle_draws) ||
      typeof row.reduced_pixels !== "boolean" || !valid(row.release_ms)) return unknown;
  const median = column => {
    const sorted = row.trials.map(trial => trial[column]).sort((a,b) => a - b);
    const mid = Math.floor(sorted.length / 2);
    return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
  };
  const values = [0, 1, 2, 3, 4].map(median);
  const [first, draw, gap, settled, draws] = values;
  const tier = limits.findIndex(max => max.every((limit, i) => values[i] <= limit));
  const stable = row.hidden_draws === 0 && row.idle_draws === 0 && row.reduced_pixels;
  // A single anomalous run needs investigation before assessing stability.
  const value = stable ? (tier < 0 ? 1 : 10 - tier) : null;
  return { value, first, draw, gap, settled, draws, stable, release: row.release_ms,
    trials: row.trials.length, idleDraws: row.idle_draws, hiddenDraws: row.hidden_draws,
    reducedPixels: row.reduced_pixels };
}
module.exports = { performance, limits };
