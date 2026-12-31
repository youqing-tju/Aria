"use strict";

const $ = id => document.getElementById(id);
const element = (tag, text, className) => {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  if (className) node.className = className;
  return node;
};

const dimensions = {
  visual: "Visual craft & creativity",
  motion: "Motion & rhythm",
  interaction: "Interaction",
  performance: "Performance & stability",
};
const filters = {
  category: "All categories",
  tag: "All tags",
  availability: "All access",
  rights: "All licenses",
  sourceType: "All sources",
  test: "All tests",
};
const entry = $("entry");
const list = $("list");
const serial = new Map(works.map((work, i) => [work.id, i + 1]));
const number = work => String(serial.get(work.id)).padStart(2, "0");
const fold = text => text.normalize("NFKD").replace(/\p{Mark}/gu, "").toLowerCase();
const words = new Map(works.map(work => [work.id, fold([
  work.id, work.title, work.category, ...work.by.flat(), ...work.tags, work.clue,
  work.tryIt, work.saw, work.rights, work.terms, work.sourceType, work.test,
  work.demo, ...work.sources.flat(), work.fit, work.access,
].join(" "))]));

const facet = (work, key) => key === "availability" ? availability(work) : work[key];
for (const [key, label] of Object.entries(filters)) {
  const values = works.flatMap(work => key === "tag" ? work.tags : [facet(work, key)]);
  $(key).add(new Option(label, ""));
  for (const value of [...new Set(values)].sort((a, b) => a.localeCompare(b, "en"))) {
    $(key).add(new Option(value, value));
  }
}
for (const [key, name] of Object.entries(dimensions)) $("dimension").add(new Option(name, key));
$("threshold").add(new Option("Any review", ""));
$("threshold").add(new Option("Unknown only", "unknown"));
for (let i = 10; i >= 0; i--) $("threshold").add(new Option(i + " or above", i));

function external(name, href, className) {
  const a = element("a", name + " ↗︎", className);
  a.href = href;
  a.target = "_blank";
  a.rel = "noopener noreferrer";
  return a;
}

function facts(pairs, style) {
  const dl = element("dl", undefined, style);
  for (const [term, note] of pairs) {
    const group = element("div");
    group.append(element("dt", term), element("dd", note));
    dl.append(group);
  }
  return dl;
}

function section(label, ...children) {
  const group = element("section");
  group.append(element("h3", label), ...children);
  return group;
}

function availability(work) {
  if (!work.asset) return "Links only";
  return work.asset.file.endsWith(".html") ? "Licensed excerpt" : "Offline original";
}

function stopAsset() {
  for (const sample of entry.querySelectorAll(".sample")) {
    sample.open = false;
    sample.querySelector(".frame").replaceChildren();
  }
}

function original(work) {
  const {file, license, author} = work.asset;
  const info = element("div", undefined, "original");
  const sample = element("details", undefined, "sample");
  const interactive = file.endsWith(".html");
  const start = interactive ? "Try licensed excerpt" : "Play original SVG";
  const stop = interactive ? "Close excerpt" : "Stop original SVG";
  const summary = element("summary", start);
  const frame = element("div", undefined, "frame");
  sample.append(summary, frame);
  sample.addEventListener("toggle", () => {
    frame.replaceChildren();
    summary.textContent = sample.open ? stop : start;
    if (!sample.open || document.hidden) return;
    if (interactive) {
      const doc = element("iframe");
      doc.title = work.title + " by " + author;
      doc.setAttribute("sandbox", "allow-scripts");
      doc.referrerPolicy = "no-referrer";
      if (embedded[file]) doc.srcdoc = embedded[file];
      else doc.src = file;
      frame.append(doc);
      sample.scrollIntoView({block: "nearest"});
      return;
    }
    const image = element("img");
    image.alt = work.title + " by " + author;
    if (work.id === "ball-triangle") image.className = "on-ink";
    image.src = embedded[file] || file;
    frame.append(image);
    sample.scrollIntoView({block: "nearest"});
  });
  const note = interactive ? "Licensed excerpt · " + author + " · MIT · Ambient motion continues while open."
    : "Unmodified SVG · " + author + " · MIT · Repeats until stopped.";
  info.append(sample, element("p", note, "note"));
  if (embedded[license]) {
    const notice = element("details", undefined, "notice");
    notice.append(element("summary", "Full MIT license"), element("pre", embedded[license]));
    info.append(notice);
  } else {
    info.append(external("Full MIT license", license, "notice"));
  }
  return info;
}

document.addEventListener("visibilitychange", () => {
  if (document.hidden) stopAsset();
});
window.addEventListener("pagehide", stopAsset);

function describe(work) {
  const lead = element("div", undefined, "lead");
  const marks = element("div", undefined, "markers");
  marks.append(element("span", number(work) + " / " + work.category), element("span", work.test + " · " + work.checked));
  const primary = element("div", undefined, "primary");
  primary.append(external("Open " + work.medium.toLowerCase(), work.demo, "visit"),
    element("span", new URL(work.demo).hostname, "stamp"));
  const tags = element("div", undefined, "tags");
  for (const tag of work.tags) {
    const button = element("button", tag);
    button.type = "button";
    button.setAttribute("aria-pressed", String(tag === $("tag").value));
    button.addEventListener("click", () => {
      $("tag").value = $("tag").value === tag ? "" : tag;
      refresh(work.id);
      $("tag").focus();
    });
    tags.append(button);
  }
  lead.append(marks, element("h2", work.title), element("p", work.by[0][0], "by"),
    element("p", work.clue, "clue"), primary,
    ...(work.asset ? [original(work)] : []),
    facts([["Where to look", work.tryIt], ["What we saw", work.saw]]), tags);

  const reviews = facts(Object.keys(dimensions).map(key => [dimensions[key], work.review[key][1]]), "scores");
  reviews.querySelectorAll("dt").forEach((dt, i) => {
    const value = work.review[Object.keys(dimensions)[i]][0];
    dt.append(value === null ? element("span", "Unknown", "value unknown") : element("span", value + " / 10", "value"));
  });
  const sources = element("div", undefined, "links");
  for (const [title, url] of work.sources) sources.append(external(title, url));
  const back = element("button", "Back to index", "return");
  back.type = "button";
  back.addEventListener("click", () => {
    $("controls").scrollIntoView();
    list.querySelector("[aria-current]").focus({preventScroll: true});
  });
  entry.replaceChildren(lead,
    section("Field review", element("p", "Provisional editorial judgments. Each dimension stands alone.", "note"), reviews),
    section("Scope of the check", facts([["Access & limits", work.access], ["Integration context", work.fit]])),
    section("Credits & evidence", facts(work.by, "makers"),
      facts([[work.sourceType + " · " + work.rights, work.terms]]), sources,
      element("p", availability(work) + ". Upstream pages can change. A pinned file identifies the code reviewed. The deployed version may differ.", "read")),
    back);
}

function matches() {
  const terms = fold($("query").value).trim().split(/\s+/);
  const limit = $("threshold").value;
  const score = work => work.review[$("dimension").value][0];
  const chosen = works.filter(work => {
    if (!terms.every(term => words.get(work.id).includes(term))) return false;
    for (const key of Object.keys(filters)) {
      const value = $(key).value;
      if (value && !(key === "tag" ? work.tags.includes(value) : facet(work, key) === value)) return false;
    }
    if (limit === "unknown") return score(work) === null;
    return !limit || (score(work) !== null && score(work) >= Number(limit));
  });
  if ($("order").value === "name") chosen.sort((a,b) => a.title.localeCompare(b.title, "en"));
  if ($("order").value === "recent") chosen.reverse();
  if ($("order").value === "rating") chosen.sort((a,b) => (score(b) ?? -1) - (score(a) ?? -1));
  return chosen;
}

function selected() {
  return location.hash.slice(1);
}

function clearFragment() {
  // Only explicit visits own a fragment. Previews must not rewrite history on every keystroke.
  if (selected()) history.replaceState(null, "", location.href.split("#", 1)[0]);
}

function reset() {
  for (const select of document.querySelectorAll("select")) select.selectedIndex = 0;
  $("query").value = "";
}

function readEntry() {
  entry.focus({preventScroll: true});
  const box = entry.getBoundingClientRect();
  if (box.top < 0 || box.top > innerHeight * .42) entry.scrollIntoView();
}

function refresh(id = selected(), fromHistory = false) {
  let found = matches();
  if (fromHistory && serial.has(id) && !found.some(w => w.id === id)) {
    reset();
    found = matches();
  }
  const active = found.find(work => work.id === id) || found[0];
  if (selected() && selected() !== active?.id) clearFragment();
  $("result").textContent = found.length + " of " + works.length;
  list.replaceChildren();
  if (!active) {
    entry.replaceChildren(element("h2", "No matches"), element("p", "Try fewer words or reset the filters."));
    return;
  }
  for (const work of found) {
    const li = element("li");
    const a = element("a");
    a.href = "#" + work.id;
    if (work === active) a.setAttribute("aria-current", "true");
    const label = work.by[0][0] + " · " + work.category + (work.asset ? " · " + availability(work) : "");
    a.append(element("span", number(work), "number"), element("span", work.title, "name"),
      element("span", label, "credit"));
    if ($("order").value === "rating") {
      const rating = work.review[$("dimension").value][0];
      a.lastChild.append(" · " + (rating === null ? "Unknown" : rating + "/10"));
    }
    a.addEventListener("click", event => {
      if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey || event.button) return;
      event.preventDefault();
      if (selected() !== work.id) history.pushState(null, "", a.hash);
      refresh(work.id);
      readEntry();
    });
    li.append(a);
    list.append(li);
  }
  describe(active);
  const current = list.querySelector("[aria-current]");
  const item = current.getBoundingClientRect();
  const panel = list.getBoundingClientRect();
  if (item.top < panel.top || item.bottom > panel.bottom) list.scrollTop += item.top - panel.top - 5;
}

$("inventory").textContent = works.length + " works · " + works.filter(w => w.test === "Operated").length +
  " tried live · " + works.filter(w => w.sourceType === "Pinned source").length + " with pinned source · " +
  works.filter(w => w.asset).length + " offline previews";
$("query").addEventListener("input", () => refresh());
$("query").addEventListener("keydown", event => {
  if (event.key === "Enter" && !event.isComposing) {
    event.preventDefault();
    list.querySelector("a")?.click();
  }
});
for (const select of document.querySelectorAll("select")) select.addEventListener("change", () => refresh());
$("clear").addEventListener("click", () => {
  reset();
  clearFragment();
  refresh();
  $("query").focus();
});
window.addEventListener("hashchange", () => refresh(selected(), true));
refresh();
