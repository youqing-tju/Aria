const { test } = require("node:test");
const assert = require("node:assert/strict");
globalThis.AriaMotion = {};
require("../src/metadata.js");
require("../src/discovery.js");
const { tagTerms, matchesWord, normalize } = AriaMotion.discovery;
const { tags, themes, studies, sources } = AriaMotion.research;

test("each selectable tag is backed by an actual record, including theme-only terms", () => {
  const rows = [...Object.values(studies), ...themes];
  for (const [facet, vocab] of Object.entries(tags)) {
    const active = new Set(rows.flatMap(row => row.tags[facet]));
    assert.deepEqual([...active].sort(), Object.keys(vocab).sort());
    for (const row of rows) {
      const text = normalize(tagTerms(row).join(" "));
      for (const id of active) {
        assert.equal(matchesWord(row, text, facet + ":" + id), row.tags[facet].includes(id),
          row.id + " " + facet + ":" + id);
      }
    }
  }
});

test("related themes and study references have independent identifiers", () => {
  for (const row of themes) {
    assert(!Object.hasOwn(sources.references, row.id));
    assert(!Object.hasOwn(studies, row.id));
    assert(row.related.every(id => Object.hasOwn(studies, id)));
    assert(row.related.length === new Set(row.related).size);
  }
});

test("comparisons name every linked study and distinguish evidence from the preview", () => {
  for (const row of themes) {
    for (const id of row.related) {
      assert(row.connection.includes(studies[id].name), row.id + " omits " + id);
    }
    const urls = [row.preview, row.source, row.license.terms, ...row.evidence.map(e => e.url)].filter(Boolean);
    assert.equal(urls.length, new Set(urls).size, row.id);
  }
});

test("rights records keep scope, conflicting evidence and stable GitHub file revisions", () => {
  const check = url => {
    if (url?.startsWith("https://github.com/") && url.includes("/blob/")) {
      assert.match(url, /\/blob\/[0-9a-f]{40}\//);
    }
  };
  for (const record of Object.values(sources.references)) check(record.terms);
  for (const row of themes) {
    check(row.license.terms);
    check(row.source);
    for (const record of row.evidence) check(record.url);
    if (row.license.status === "conflict") {
      assert(row.license.terms && row.evidence.some(item => item.url !== row.license.terms));
    }
  }
});
