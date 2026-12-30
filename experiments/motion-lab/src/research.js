// Render the local study record and its review below the active inspector.
(() => {
  "use strict";
  const R = AriaMotion.research;
  const D = AriaMotion.discovery;
  const $ = id => document.getElementById(id);
  const element = (tag, content, cls) => {
    const node = document.createElement(tag);
    if (content !== undefined) node.textContent = content;
    if (cls) node.className = cls;
    return node;
  };
  const link = (name, href) => Object.assign(element("a", name + "\u00a0↗"), {
    href, target: "_blank", rel: "noreferrer noopener"
  });
  const countScore = n => n === null ? "Unknown" : n + " / 10";
  const docs = file => R.sources.implementation.project + "/blob/research/motion-lab/" +
    R.sources.implementation.folder + "/" + file;
  function credit(key, role) {
    const ref = R.sources.references[key];
    const item = element("div", undefined, "citation");
    item.dataset.source = key;
    item.dataset.role = role;
    const by = element("p");
    by.append(element("strong", D.roles[role] + " · " + ref.creator), " · ", link(ref.title, ref.url));
    if (ref.preview) by.append(" · ", link("Embed", ref.preview));
    const license = element("p", "Page or media license · " + ref.license);
    if (ref.code) {
      license.append("  ·  ", link("Code", ref.code), " · " + ref.codeLicense);
      if (ref.codeCredit) license.append(" · " + ref.codeCredit);
    }
    if (ref.terms) license.append(" · ", link("Terms", ref.terms));
    item.append(by, element("p", ref.note), license);
    return item;
  }
  function provenance(row) {
    const work = R.sources.implementation;
    const root = $("credits");
    const title = element("h3", D.relationships[row.relationship]);
    const by = element("p", work.creator + " · " + work.assistance + " · ");
    by.append(link(work.license, work.licenseUrl), " · ",
      link("Source", work.project + "/blob/" + work.revision + "/" + work.folder + "/" + row.source),
      " · ", link("First commit", work.project + "/commit/" + row.introduced));
    root.replaceChildren(title, by);
    if (!row.references.inspiration) {
      root.append(element("p", "No specific external design inspiration verified. " +
        (row.relationship === "original" ? "The project history documents this study." : "Origin remains open.")));
    }
    for (const [role, ids] of Object.entries(row.references)) {
      for (const key of ids) root.append(credit(key, role));
    }
    const trail = element("p");
    trail.append(link("Research record", work.history), " · ",
      link("Study data", docs("collection/studies/" + row.group.toLowerCase() + ".json")));
    root.append(trail);
  }
  function metadata(row, info = $("study-tags"), choose) {
    info.replaceChildren();
    for (const [key, label] of Object.entries(D.facets)) {
      const line = element("div");
      const values = element("dd");
      for (const id of row.tags[key]) {
        const tag = element(choose ? "button" : "span", R.tags[key][id], "token");
        tag.dataset.tag = key + ":" + id;
        if (choose) tag.addEventListener("click", () => choose(tag.dataset.tag));
        values.append(tag);
      }
      line.append(element("dt", label), values);
      info.append(line);
    }
  }
  function observation(row, key) {
    const p = row.performance;
    const grade = countScore(D.score(row, key));
    if (key !== "performance") return { grade, note: row.review[key].note };
    const note = p.value === null ? "Insufficient evidence for a provisional tier." :
      p.first + " ms to first draw · " + p.draw + " ms draw P95 · " + p.gap + " ms gap P95.";
    return { grade, note };
  }
  function observations(row) {
    const box = $("observations");
    const p = row.performance;
    const env = R.environment;
    box.replaceChildren();
    for (const [key, label] of Object.entries(D.axes)) {
      const block = element("div", undefined, "observation");
      block.dataset.axis = key;
      const header = element("h4", label);
      const { grade, note } = observation(row, key);
      header.append(element("span", grade, "grade"));
      block.append(header, element("p", note));
      box.append(block);
    }
    const caution = $("limitation");
    caution.replaceChildren(element("strong", "Limitation"), row.review.limitation);
    const evidence = $("metrics");
    evidence.replaceChildren();
    if (p.trials) {
      const test = env.environment;
      const setup = test.browser + " · " + test.system + " " + test.arch + " · headless · " +
        test.viewport.width + " × " + test.viewport.height + " · DPR " + test.dpr + " · " + test.rate + "×.";
      evidence.append(element("p", setup), element("p", "Medians of " + p.trials +
        " default commands on the recorded build. The last draw took place after " + p.settled +
        " ms (" + p.draws + " draws). One separate pointer release reached a draw in " + p.release +
        " ms. Click dispatch starts the first-draw clock. Screen presentation is outside this test."),
        element("p", p.idleDraws + " draws at rest over " + env.idle_window_ms + " ms · " +
          p.hiddenDraws + " during a synthetic page hide over " + env.synthetic_pagehide_ms +
          " ms. Reduced-motion endpoint " + (p.reducedPixels ? "matched." : "differed.")));
      const f = p.followUp;
      if (f) evidence.append(element("p", "In " + f.n + " additional on-canvas gestures, pointer release to draw " +
        "had a median of " + f.median + " ms and ranged from " + f.low + " to " + f.high +
        " ms. This retest stays separate from the command tier."));
    } else evidence.append(element("p", "Measurement pending."));
    evidence.append(element("p", "Use Controls for a new sample on this device. Native behavior, game FPS, " +
      "per-study process memory and manual screen reader review remain unknown."));
    const links = element("p");
    links.append(link("Review protocol", docs("RUBRIC.md")), " · ",
      link("Command log", docs("evidence/assessment.json")), " · ", link("Pointer log", docs("evidence/releases.json")),
      " · ", link("Validation checks", docs("VERIFICATION.md")));
    evidence.append(links);
    $("trace-evidence").open = $("baseline").open = false;
    $("readiness").replaceChildren(
      element("p", "Rights · " + R.sources.implementation.license + " for this implementation. Linked materials remain separate."),
      element("p", p.stable ? "Function · Command and direct gesture observed. Reduced endpoint matched." :
        "Function · Check the evidence before reuse."),
      element("p", "Accessibility · Keyboard route tested. Manual assistive technology review pending."),
      element("p", "Integration · Browser study only. Target host validation pending."));
  }
  function inspect(id) {
    const row = R.studies[id];
    $("review").dataset.id = id;
    $("record-title").textContent = "#" + row.id + " · " + D.intents[row.intent];
    provenance(row);
    metadata(row);
    observations(row);
  }
  $("review-jump").addEventListener("click", () => {
    $("record-title").focus({ preventScroll: true });
    $("review").scrollIntoView({ block: "start" });
  });
  $("return-preview").addEventListener("click", () => {
    $("inspector").scrollTop = 0;
    $("stage").querySelector(".surface").focus({ preventScroll: true });
  });

  // A modal edits a draft. Background surfaces pause until Apply or dismissal.
  function filters({ changed, visibility, eligible }) {
    const form = $("criteria"), dialog = $("refine"), order = $("sort-by"), direction = $("direction-order");
    const names = { number: "Number", name: "Name", ...D.short };
    let current = {}, reversed = false;
    for (const [key, label] of Object.entries(names)) order.add(new Option(label, key));
    function populate(id, labels) {
      for (const [key, label] of Object.entries(labels)) $(id).add(new Option(label, key));
    }
    populate("filter-origin", D.relationships);
    populate("filter-intent", D.intents);
    for (const [axis, label] of Object.entries(D.axes)) {
      const field = element("label", label);
      const select = element("select");
      select.name = "min-" + axis;
      select.add(new Option("Any", ""));
      for (let n = 10; n >= 0; --n) select.add(new Option(n + " or higher", n));
      select.add(new Option("Unknown", "unknown"));
      field.append(select);
      $("minimums").append(field);
    }
    for (const [key, name] of Object.entries(D.facets)) {
      const group = element("fieldset");
      const choices = element("div", undefined, "choices");
      group.append(element("legend", name), choices);
      const available = new Set(Object.values(R.studies).flatMap(study => study.tags[key]));
      for (const [id, label] of Object.entries(R.tags[key])) {
        if (!available.has(id)) continue;
        const choice = element("label");
        const input = Object.assign(element("input"), { type: "checkbox", name: key, value: id });
        choice.append(input, element("span", label));
        choices.append(choice);
      }
      $("tag-fields").append(group);
    }
    function findTag() {
      const needle = D.normalize($("find-tag").value.trim());
      let found = 0;
      for (const group of $("tag-fields").querySelectorAll("fieldset")) {
        let total = 0;
        for (const option of group.querySelectorAll("label")) {
          const input = option.querySelector("input");
          option.hidden = !D.normalize(option.textContent + " " + input.value).includes(needle);
          if (!option.hidden) total++;
        }
        group.hidden = !total;
        found += total;
      }
      $("tag-empty").hidden = found > 0;
    }
    $("find-tag").addEventListener("input", findTag);
    $("find-tag").addEventListener("keydown", e => {
      if (e.key !== "Enter" || e.isComposing) return;
      e.preventDefault();
      const first = $("tag-fields").querySelector("label:not([hidden]) input");
      if (first) first.focus();
    });
    function read() {
      const fields = new FormData(form);
      const tags = {}, minimum = {};
      for (const key of Object.keys(D.facets)) tags[key] = fields.getAll(key);
      for (const key of Object.keys(D.axes)) minimum[key] = fields.get("min-" + key);
      return { tags, minimum, origin: fields.get("origin"), intent: fields.get("intent") };
    }
    function restore() {
      for (const input of form.querySelectorAll("input")) {
        input.checked = current.tags?.[input.name]?.includes(input.value) ?? false;
      }
      for (const input of form.querySelectorAll("select")) {
        input.value = (input.name.startsWith("min-") ? current.minimum?.[input.name.slice(4)] :
          current[input.name]) || "";
      }
    }
    function summary() {
      const labels = [];
      for (const [key, ids] of Object.entries(current.tags ?? {})) {
        for (const id of ids) labels.push(R.tags[key][id]);
      }
      for (const [key, value] of Object.entries(current.minimum ?? {})) {
        if (value) labels.push(D.short[key] + (value === "unknown" ? " unknown" : " ≥ " + value));
      }
      if (current.intent) labels.push(D.intents[current.intent]);
      if (current.origin) labels.push(D.relationships[current.origin]);
      $("filter-button").textContent = "Filters" + (labels.length ? " · " + labels.length : "");
      $("filter-summary").textContent = labels.join(" · ");
      $("applied").hidden = !labels.length;
      $("score-note").hidden = !D.axes[order.value];
      const desc = reversed !== Boolean(D.axes[order.value]);
      direction.textContent = desc ? "↓" : "↑";
      direction.title = "Sort " + (desc ? "descending" : "ascending") + " · Click to reverse";
      direction.setAttribute("aria-label", direction.title);
    }
    function updateDraft() {
      const draft = read();
      const total = eligible().filter(s => D.accepts(R.studies[s.spec.id], draft)).length;
      $("draft-count").textContent = total + (total === 1 ? " study" : " studies");
    }
    function refresh() { summary(); changed(); }
    $("filter-button").addEventListener("click", () => {
      restore();
      $("find-tag").value = "";
      findTag();
      updateDraft();
      dialog.showModal();
      dialog.scrollTop = 0;
      visibility();
    });
    dialog.addEventListener("close", visibility);
    form.addEventListener("change", updateDraft);
    form.addEventListener("submit", event => {
      event.preventDefault();
      current = read();
      dialog.close();
      refresh();
    });
    $("reset-draft").addEventListener("click", () => { form.reset(); findTag(); updateDraft(); });
    $("forget-filters").addEventListener("click", () => { current = {}; refresh(); $("filter-button").focus(); });
    direction.addEventListener("click", () => { reversed = !reversed; refresh(); });
    order.addEventListener("change", () => { reversed = false; refresh(); });
    summary();
    return {
      apply: candidates => candidates.filter(s => D.accepts(R.studies[s.spec.id], current))
        .sort((a, b) => D.compare(R.studies[a.spec.id], R.studies[b.spec.id], order.value, reversed)),
      reset() { current = {}; order.value = "number"; reversed = false; summary(); },
      badge(id) {
        const label = D.short[order.value];
        return label ? label + " · " + countScore(D.score(R.studies[id], order.value)) : "";
      }
    };
  }
  AriaMotion.reviews = { inspect, filters, element, link, metadata, observation };
})();
