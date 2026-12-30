// Check the source fingerprints, catalog, offline script order and independent review axes.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");
const { limits } = require("../../tools/grades.cjs");
const root = path.resolve(__dirname, "..");
const read = file => fs.readFileSync(path.join(root,file),"utf8");
const fingerprint = file => crypto.createHash("sha256").update(read(file)).digest("hex");
const unique = a => assert.equal(new Set(a).size,a.length,a.join(", "));
const slug = /^[a-z][a-z0-9-]+$/;
const web = href=>assert.equal(new URL(href).protocol,"https:");
const axes=["visual","motion","interaction","performance"];
const include = [...read("index.html").matchAll(/<script defer src="([^"]+)"/g)].map(m=>m[1]);
unique(include);
for (const file of include) if(file!=="desk.js") require(path.join(root,file));
const old = fs.readdirSync(path.join(root,"../collection/studies")).flatMap(f=>JSON.parse(read("../collection/studies/"+f)));
const themes = JSON.parse(read("../collection/themes.json"));
const {pieces, guidance}=PartCatalog;
unique([...pieces,...old,...themes].map(r=>r.id));
unique([...pieces,...old].map(r=>r.name));
assert.deepEqual(pieces.map(r=>r.id),AriaParts.ids());
assert.deepEqual(pieces.map(r=>r.id).sort(),Object.keys(PartReviews).sort());
assert.deepEqual(AriaParts.ids().map(k=>k+".js").sort(),fs.readdirSync(path.join(root,"pieces")).sort());
assert.equal(PartNotice,read("../../../LICENSE").trim());
const terms = guidance.terms;
assert.match(terms,/^https:\/\/github.com\/.+\/blob\/[0-9a-f]{40}\//);
const runtimeHash=fingerprint("runtime.js");
for (const [i,r] of pieces.entries()) {
  assert.equal(r.no,i+1);
  assert(slug.test(r.id));
  const source="pieces/"+r.id+".js", info=AriaParts.describe(r.id);
  assert(AriaParts.source(r.id).includes(read(source).split("AriaParts.install(")[1].trim()));
  assert(info.width>0 && info.height>0);
  assert(info.parameter.min<info.parameter.max);
  assert(info.parameter.min<=info.parameter.start && info.parameter.start<=info.parameter.max);
  for (const k of ["kind","style","motion","summary","keys","action","contract","still","creator","license","relationship"]) {
    assert(r[k],r.id+" lacks "+k);
  }
  assert.equal(r.relationship,"original");
  assert.equal(r.license,"MIT");
  const ref=r.reference;
  for (const k of ["relation","name","creator","checked","verification","scope","note"]) assert(ref[k],r.id+" reference");
  web(ref.url);
  if (ref.source) web(ref.source);
  if (ref.terms) web(ref.terms);
  const pattern=guidance.patterns[r.pattern];
  web(pattern.url);
  assert.match(pattern.source,/^https:\/\/github.com\/.+\/blob\/[0-9a-f]{40}\//);
  assert.deepEqual(Object.keys(r.tags),["style","interaction","motion","use","technology"]);
  for(const tags of Object.values(r.tags)) {
    assert(tags.length>0 && tags.every(t=>slug.test(t)));
    unique(tags);
  }
  const entry=PartReviews[r.id];
  assert.deepEqual(Object.keys(entry).sort(),[...axes,"checks","engine","record","trials","protocol"].sort());
  for (const k of axes) {
    const {score,note}=entry[k];
    assert(score===null || Number.isInteger(score) && score>=0 && score<=10);
    assert(note.length>=35);
  }
  for(const gate of ["behavior","integration","accessibility","rights"]) assert(entry.checks[gate]);
  assert(/^evidence\/[a-z0-9-]+\.json$/.test(entry.record));
  const evidence=JSON.parse(read(entry.record)),sample=evidence.samples[r.id];
  assert.equal(evidence.engine,entry.engine);
  assert.equal(runtimeHash,evidence.runtimeHash,"Runtime changed. Recheck "+r.id);
  assert.equal(sample.pieceHash,fingerprint(source),"Part changed. Recheck "+r.id);
  assert.deepEqual(entry.trials,sample.trials);
  assert.equal(entry.trials.length,3);
  assert(entry.trials.every(t=>t.length===4 && t[3]>=3 && t.every(n=>Number.isFinite(n)&&n>=0)));
  assert(sample.idleDraws.length===3 && sample.idleDraws.every(v=>v===0));
  assert(sample.pagehideDraws===0 && sample.reducedPixels);
  const medians=[0,1,2].map(i=>sample.trials.map(t=>t[i]).sort((a,b)=>a-b)[1]);
  const tier=limits.findIndex(line=>line.every((max,i)=>medians[i]<=max));
  assert.equal(entry.performance.score,tier<0?1:10-tier,r.id+" performance");
}
console.log("PASS",pieces.length,"original parts, source fields, independent ratings, gates and sample fingerprints");
