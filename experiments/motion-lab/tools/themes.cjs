// Export the same theme fields to a standalone, reviewable Markdown catalog.
const fs = require("node:fs");
const path = require("node:path");
const root = path.resolve(__dirname, "..");
const read = name => JSON.parse(fs.readFileSync(path.join(root, "collection", name), "utf8"));
const themes = read("themes.json"), tags = read("tags.json");
const studies = fs.readdirSync(path.join(root, "collection/studies")).filter(f => f.endsWith(".json"))
  .flatMap(f => read("studies/" + f));
const kinds = { scene: "Animated scenes", system: "UI motion sets" };
const facets = { style:"Style", interaction:"Input", motion:"Motion", use:"Use", technology:"Technology" };
const count = kind => themes.filter(t => t.kind === kind).length;
const bucket = key => themes.filter(t => t.license.status === key).length;
const md = (title, url) => "[" + title + "](" + url + ")";
const lines = [
  "# Theme field guide", "",
  count("scene") + " whole animated scenes and " + count("system") + " coordinated sets of UI motion. " +
    "These are separately curated references. They add no demos to the 100 local studies. " +
    "The connections below are comparisons made after the studies were built. They are not claims of inspiration.", "",
  "Use **Themes** in the [offline gallery](index.html) to search the [structured records](collection/themes.json). " +
    "All local pictures show related lab work. Visiting the external originals may require JavaScript, a GPU, audio controls or network access. " +
    "We inspected primary sources and preview pages where accessible. That verifies provenance and links, without certifying live playback. " +
    "An author-linked preview is identified explicitly when we could verify its source but could not read the live page. GitHub file links retain the reviewed revisions.", "",
  "All references are link-only. No external artwork, software, audio or video is distributed. " +
    "Check the scope beside each entry before drawing conclusions from a code notice.", "",
  "| Code evidence | Count | Preview evidence | Count |", "| --- | ---: | --- | ---: |",
  ...[
    ["Permissive notice or public domain dedication", "permissive", "Playback or gesture observed", "interaction"],
    ["Project declaration", "declared", "Page or shell checked", "page"],
    ["Conflicting terms", "conflict", "Creator link only", "author-link"],
    ["Copyleft", "copyleft"], ["Restricted or no grant", "limited"], ["Unknown", "unknown"]
  ].map(([label, status, check, kind]) => "| " + label + " | " + bucket(status) + " | " +
    (check || "") + " | " + (kind ? themes.filter(t => t.previewCheck === kind).length : "") + " |"), ""
];
for (const [kind, name] of Object.entries(kinds)) {
  lines.push("## " + name, "", "| Stable ID | Reference | Code terms |", "| --- | --- | --- |");
  for (const item of themes.filter(t => t.kind === kind)) {
    lines.push("| " + md(item.id, "#" + item.id) + " | " + item.title + " | " + item.license.code + " |");
  }
  lines.push("");
}
for (const t of themes) {
  const links = [md("External preview", t.preview), md(t.sourceLabel, t.source),
    ...t.evidence.map(e => md(e.label, e.url))];
  if (t.license.terms) links.push(md("License evidence", t.license.terms));
  lines.push("## " + t.id, "", "**" + t.title + "** · " + kinds[t.kind], "",
    t.creators.join(" / "), "", md("Local guide", "index.html#theme/" + t.id) + " · " + links.join(" · "), "");
  lines.push("Reviewed " + t.reviewed + " UTC · " +
    (t.previewCheck === "interaction" ? t.checkNote :
      t.previewCheck === "page" ? "Preview page or application shell checked." : "Creator link checked."), "");
  if (t.previewCheck === "author-link") {
    lines.push("Preview supplied by the creator. The live page was unavailable to the text reader.", "");
  }
  if (t.advisory) lines.push(t.advisory, "");
  lines.push("**Watch**", "", t.observe, "", t.mechanism, "", "**Compare locally**", "", t.connection, "",
    t.related.map(id => {
      const item = studies.find(row => row.id === id);
      return md(item.no + " · " + item.name, "index.html#" + id);
    }).join(" · "), "",
    "**Rights**", "", "Code · " + t.license.code + " / Media · " + t.license.media, "", t.license.scope, "");
  for (const [key, name] of Object.entries(facets)) {
    lines.push("- " + name + " · " + t.tags[key].map(tag => tags[key][tag]).join(", "));
  }
  lines.push("");
}
const content = lines.map(line => line.trimEnd()).join("\n");
const filename = path.join(root, "THEMES.md");
if (process.argv.includes("--check")) {
  if (fs.readFileSync(filename, "utf8").replace(/\r\n/g, "\n") !== content) {
    throw Error("Run node tools/themes.cjs to refresh THEMES.md");
  }
} else fs.writeFileSync(filename, content);
console.log(themes.length, "theme references from collection/themes.json");
