// Emit a source index in stable gallery order. A link goes to the definition line.
const fs = require("node:fs");
const path = require("node:path");
const root = path.resolve(__dirname, "..");
const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
for (const [, script] of html.matchAll(/<script src="(src\/[a-z/]+\.js)">/g)) {
  if (script === "src/runtime.js") break;
  require(path.join(root, script));
}
const A = globalThis.AriaMotion;
const lines = ["# Motion index", "",
  "Search by number or name in the [local gallery](index.html). Append the ID after a hash to open a study directly. Each name links to its renderer or definition. The state column shows the default and the result of one Try it command. Inspect the corresponding source for every stop.", "",
  "The [integration notes](INTEGRATION.md) explain host values, presets and scheduling boundaries. See [references](REFERENCES.md) for design influences and licensing.", ""];
const groups = [...new Set(A.catalog.map(s => s.group))].sort();
lines.push(A.catalog.length + " interactive studies in " + groups.length + " categories.", "");
for (const group of groups) {
  lines.push("## " + group, "", "| No. | Study | ID | Gesture | Initial → next | Tuning |",
    "| --- | --- | --- | --- | --- | --- |");
  A.catalog.forEach((s, i) => {
    if (s.group !== group) return;
    const params = Object.fromEntries(Object.entries(s.parameters).map(([key,p]) => [key,p.initial]));
    const model = A.models.create(s.id,params);
    model.tune();
    const before = s.status(model.state());
    model.activate();
    model.advance(0,true);
    const after = s.status(model.state());
    const file = "src/" + s.file;
    const source = fs.readFileSync(path.join(root,file),"utf8").split("\n");
    const line = source.findIndex(row => row.includes('id: "' + s.id + '"')) + 1;
    const anchor = line > 0 ? "#L" + line : "";
    const fields = [String(i+1).padStart(2,"0"), "[" + s.name + "](" + file + anchor + ")",
      "`#" + s.id + "`", s.hint, before + " → " + after, Object.values(s.parameters).map(p=>p.label).join(", ")];
    lines.push("| " + fields.join(" | ") + " |");
  });
  lines.push("");
}
fs.writeFileSync(path.join(root, "CATALOG.md"), lines.join("\n"));
console.log(A.catalog.length, "studies indexed");
