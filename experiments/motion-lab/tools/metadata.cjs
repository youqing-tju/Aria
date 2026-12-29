// Compile the review data for a file:// gallery. No network or third-party packages.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");
const { performance: measure } = require("./grades.cjs");
const root = path.resolve(__dirname, "..");
const read = name => fs.readFileSync(path.join(root, name), "utf8").replace(/\r\n/g, "\n");
const json = name => JSON.parse(read(name));
const files = (dir, suffix) => fs.readdirSync(path.join(root, dir)).filter(name =>
  name.endsWith(suffix)).sort().map(name => dir + "/" + name);

for (const [, script] of read("index.html").matchAll(/<script src="(src\/[a-z/]+\.js)">/g)) {
  if (script === "src/runtime.js") break;
  require(path.join(root, script));
}
const catalog = globalThis.AriaMotion.catalog;
const tags = json("collection/tags.json");
const sources = json("collection/sources.json");
const { studies: data, ...environment } = json("evidence/assessment.json");
const grouped = files("collection/studies", ".json").flatMap(file => {
  const rows = json(file);
  assert(rows.every(s => s.group.toLowerCase() === path.basename(file, ".json")), file);
  return rows;
});
const records = grouped.sort((a, b) => a.no - b.no);
const { references, implementation } = sources;
const allowed = ["style", "interaction", "motion", "use", "technology"];
const refRoles = ["inspiration", "context", "technical", "comparison"];
const slug = /^[a-z][a-z0-9-]*$/;
const unique = (values, label) => assert.equal(values.length, new Set(values).size, label);
function link(url) {
  assert(url && new URL(url).protocol === "https:", "Expected HTTPS link " + url);
}
function checkTags(row) {
  assert.deepEqual(Object.keys(row.tags).sort(), [...allowed].sort(), row.id);
  for (const [key, values] of Object.entries(row.tags)) {
    assert(Array.isArray(values) && values.length > 0, row.id + " " + key);
    unique(values, row.id + " " + key);
    for (const id of values) {
      assert(slug.test(id) && Object.hasOwn(tags[key], id), row.id + " unknown " + key + "/" + id);
    }
  }
}

// Evidence and source fingerprints cover every actual renderer, model and controller.
const digest = crypto.createHash("sha256");
const engine = ["motion", "domain", "catalog", "models", "studio", "skins", "paint", "runtime"]
  .map(name => "src/" + name + ".js");
for (const file of [...engine, ...files("src/studies", ".js"), ...files("src/views", ".js")].sort()) {
  digest.update(path.basename(file)).update(read(file));
}
assert.equal(digest.digest("hex"), environment.engine_sha256, "Reassess after a renderer or runtime change");
assert.deepEqual(environment.trial_columns,
  ["click_to_draw_ms", "draw_p95_ms", "gap_p95_ms", "settled_ms", "draws"]);
assert.deepEqual(records.map(row => row.id), catalog.map(spec => spec.id), "Inventory drift");
assert(Object.keys(data).every(id => records.some(s => s.id === id)), "Orphan performance data");
unique(records.map(s => s.id), "Duplicate study IDs");
unique(records.map(s => s.no), "Duplicate study numbers");
const allSources = new Set();
for (const [key, ref] of Object.entries(references)) {
  assert(slug.test(key) && ref.creator && ref.title && ref.license && ref.note, key);
  assert(["primary", "playback"].includes(ref.verification), key);
  link(ref.url);
  for (const url of [ref.code, ref.preview, ref.terms]) if (url) link(url);
  if (ref.code) assert(ref.codeLicense && ref.terms, key);
}
link(implementation.licenseUrl);
const studies = {};
for (const [index, row] of records.entries()) {
  const s = catalog[index];
  const { id, relationship, review } = row;
  assert(slug.test(id) && s.group === row.group && s.name === row.name && index + 1 === row.no, id);
  assert(["functional", "playful", "decorative"].includes(row.intent), id);
  assert(/^[a-f0-9]{40}$/.test(row.introduced), id);
  assert.equal(row.source.split("#")[0], "src/" + s.file, id);
  if (!s.original) {
    const [file, line] = row.source.split("#L");
    assert.equal(read(file).split("\n")[Number(line) - 1]?.match(/^\s*id:\s*"([^"]+)"/)?.[1], id);
  }
  checkTags(row);
  assert(["original", "independent", "unverified", "licensed"].includes(relationship), id);
  assert.notEqual(relationship, "licensed", "Add a redistribution review before allowing code reuse");
  assert.equal(relationship === "independent", Boolean(row.references.inspiration?.length), id);
  const linked = new Set();
  for (const [role, ids] of Object.entries(row.references)) {
    assert(refRoles.includes(role) && Array.isArray(ids) && ids.length, id);
    for (const key of ids) {
      const ref = references[key];
      assert(ref, id + " missing " + key);
      allSources.add(key);
      linked.add(ref.url);
      if (ref.code) linked.add(ref.code);
    }
  }
  for (const source of s.sources) assert(linked.has(source.url), id + " lost a citation");
  for (const key of ["visual", "motion", "interaction"]) {
    const { value, note } = review[key];
    assert(value === null || (Number.isInteger(value) && value >= 0 && value <= 10), id);
    assert(note?.length, id + " missing observation for " + key);
  }
  assert(review.limitation?.length, id + " missing limitation");
  studies[id] = { ...row, performance: measure(data[id]) };
}
assert.deepEqual([...allSources].sort(), Object.keys(references).sort(), "Unlinked citations");
const followUp = json("evidence/releases.json");
assert.equal(followUp.engine_sha256, environment.engine_sha256, "Check the pointer retest build");
assert.deepEqual(followUp.viewport, environment.environment.viewport);
assert.equal("Chromium " + followUp.chromium, environment.environment.browser);
assert.equal(followUp.rate, environment.environment.rate);
assert.equal(followUp.dpr, environment.environment.dpr);
for (const [id, values] of Object.entries(followUp.pointerup_to_draw_ms)) {
  assert(studies[id] && values.length >= 3 && values.length % 2 === 1, id);
  assert(values.every(x => Number.isFinite(x) && x >= 0), id);
  const ordered = values.slice().sort((a,b) => a - b);
  studies[id].performance.followUp = { n: ordered.length,
    low: ordered[0], median: ordered[Math.floor(ordered.length / 2)], high: ordered.at(-1) };
}
const themes = json("collection/themes.json");
unique(themes.map(t => t.id), "Duplicate theme IDs");
unique(themes.map(t => t.preview), "Duplicate theme preview");
assert.deepEqual(themes.map(t => t.kind), themes.map(t => t.kind).sort(), "Group scenes before UI sets");
unique(themes.map(t => t.title), "Duplicate theme title");
for (const theme of themes) {
  const { id, kind, title, creators, previewCheck, license, related } = theme;
  assert(slug.test(id) && !Object.hasOwn(studies, id), id);
  assert(["scene", "system"].includes(kind) && title && creators.length && creators.every(Boolean), id);
  assert(["page", "interaction", "author-link"].includes(previewCheck) && theme.sourceLabel, id);
  assert(/^\d{4}-\d{2}-\d{2}$/.test(theme.reviewed), id);
  if (previewCheck === "interaction") assert(theme.checkNote?.length, id);
  link(theme.preview);
  link(theme.source);
  assert.notEqual(theme.preview, theme.source, id + " needs a separate primary source");
  unique(theme.evidence.map(e => e.label), id + " repeats a link label");
  assert(license.code && license.media && license.scope, id);
  assert(["permissive", "copyleft", "limited", "declared", "conflict", "unknown"].includes(license.status), id);
  if (license.terms || license.status !== "unknown") link(license.terms);
  for (const item of theme.evidence) { assert(item.label); link(item.url); }
  checkTags(theme);
  assert(theme.observe && theme.mechanism && theme.connection, id);
  unique(related, id + " repeats a related study");
  assert(related.length > 0 && related.every(key => Object.hasOwn(studies, key)), id + " unknown analogy");
}
const collection = { sources, tags, environment, studies, themes };
const serialize = value => JSON.stringify(value).replace(/</g, "\\u003c");
const content = [
  "// Generated by tools/metadata.cjs from collection/ and evidence/assessment.json.",
  "AriaMotion.research = {",
  ...["sources", "tags", "environment", "themes"].map(key => "  " + key + ": " + serialize(collection[key]) + ","),
  "  studies: {",
  Object.entries(studies).map(([id, item]) => "    " + serialize(id) + ": " + serialize(item)).join(",\n"),
  "  }",
  "};", ""
].join("\n");
const filename = "src/metadata.js";
if (process.argv.includes("--json")) {
  process.stdout.write(JSON.stringify(collection, null, 2) + "\n");
} else {
  if (process.argv.includes("--check")) {
    assert.equal(read(filename) === content, true, "Run node tools/metadata.cjs to refresh " + filename);
  } else fs.writeFileSync(path.join(root, filename), content);
  console.log(records.length, "studies,", allSources.size, "citations,", themes.length, "theme references,",
    Object.values(studies).filter(row => row.performance.value !== null).length, "timed studies");
}
