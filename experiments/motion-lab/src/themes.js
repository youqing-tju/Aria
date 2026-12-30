// Separately curated references. Only local studies ever produce thumbnails.
(() => {
  "use strict";
  const A = AriaMotion;
  const { themes, studies } = A.research;
  const { normalize, tagTerms, themeLinks, matchesTheme } = A.discovery;
  const { element, link, metadata } = A.reviews;
  const $ = id => document.getElementById(id);
  const kinds = { scene: "Animated scenes", system: "UI motion sets" };
  const rightsLabels = { permissive: "Permissive or CC0", copyleft: "Copyleft",
    declared: "Project declaration", limited: "Restricted or no grant",
    conflict: "Conflicting terms", unknown: "Unknown" };
  const checkLabels = { interaction: "Observed in use", page: "Page or shell", "author-link": "Creator link only" };
  const linkLabels = { pinned: "Pinned file", project: "Repository link", other: "Profile or Gist", none: "No GitHub link" };
  const eachKind = (items, kind) => items.filter(t => t.kind === kind);
  const buildTerms = (row, links) => normalize([row.id, row.title, ...row.creators, kinds[row.kind],
    ...links.hosts, ...links.projects,
    ...tagTerms(row), row.license.code, row.license.media, row.license.scope, row.mechanism, row.observe,
    row.connection, row.checkNote, row.advisory, row.sourceLabel, ...row.evidence.map(e => e.label),
    ...row.related.flatMap(id => [
      id, studies[id].name, "#" + studies[id].no
    ])].join(" "));

  A.themeBrowser = function themeBrowser({ visibility, openStudy, address }) {
    const dialog = $("theme-guide"), search = $("theme-search"), list = $("theme-results");
    const kind = $("theme-kind"), pick = $("theme-pick"), body = $("theme-entry");
    const rights = $("theme-rights"), check = $("theme-check"), order = $("theme-order");
    const destination = $("theme-destination");
    const refinements = [rights, check, destination, order];
    function options(select, labels, field) {
      select.add(new Option("All", ""));
      for (const [value, label] of Object.entries(labels)) {
        const count = themes.filter(row => field(row) === value).length;
        if (count) select.add(new Option(label + " · " + count, value));
      }
    }
    options(rights, rightsLabels, row => row.license.status);
    options(check, checkLabels, row => row.previewCheck);
    let results = themes, selected = themes[0], atlas, terms, links;
    // Render every selection immediately. Keep only the newest URL in a burst
    // so typing or holding an arrow does not exhaust the browser's history budget.
    let pending = 0, written = -Infinity;
    function cancelLink() {
      clearTimeout(pending);
      pending = 0;
    }
    function syncLink(remember, flush = false) {
      cancelLink();
      const wait = 240 - (performance.now() - written);
      const origin = location.href;
      const commit = () => {
        pending = 0;
        if (!dialog.open || location.href !== origin) return;
        written = performance.now();
        address("theme/" + (selected?.id ?? ""), remember);
      };
      if (remember || flush || wait <= 0) commit();
      else pending = setTimeout(commit, wait);
    }
    $("theme-count").textContent = themes.length;
    kind.add(new Option("All · " + themes.length, ""));
    for (const [id, label] of Object.entries({ scene: "Scenes", system: "UI sets" })) {
      kind.add(new Option(label + " · " + eachKind(themes, id).length, id));
    }
    function reset() {
      search.value = "";
      kind.value = "";
      for (const field of refinements) field.value = "";
    }
    function searchTag(value) {
      search.value = value;
      filter();
      search.focus();
      search.select();
    }
    function comparison(row) {
      const section = element("div", undefined, "theme-studies");
      for (const id of row.related) {
        const study = studies[id];
        const button = element("button");
        button.dataset.study = id;
        button.setAttribute("aria-haspopup", "dialog");
        const slot = element("span");
        atlas.attach(slot, A.catalog.find(spec => spec.id === id), "highlights");
        button.append(slot, element("span", String(study.no).padStart(2, "0"), "index"), study.name);
        button.addEventListener("click", () => {
          if (pending) syncLink(false, true);
          openStudy(id);
        });
        section.append(button);
      }
      return section;
    }
    // Keep the visitor's chosen axis in this guide only. Source works never inherit grades.
    let axis = "interaction";
    function localReviews(row) {
      const panel = element("details", undefined, "theme-reviews");
      const caption = element("summary", "Compare local reviews");
      caption.append(" ", element("span", "4 dimensions"));
      panel.append(caption);
      panel.addEventListener("toggle", () => {
        if (!panel.open || !panel.isConnected || panel.childElementCount > 1) return;
        const label = element("label", "Dimension");
        const menu = element("select");
        for (const [key, name] of Object.entries(A.discovery.axes)) menu.add(new Option(name, key));
        menu.value = axis;
        label.append(menu);
        const scope = element("p", "External work · Unknown on all four dimensions. " +
          "Only the local studies below have provisional reviews.", "theme-scope");
        const basis = element("p", undefined, "theme-basis");
        const scores = element("dl");
        const results = element("div");
        results.setAttribute("aria-live", "polite");
        results.append(basis, scores);
        panel.append(scope, label, results);
        function update() {
          axis = menu.value;
          const env = A.research.environment.environment;
          basis.textContent = axis === "performance" ?
            "Recorded in headless " + env.browser + ". Medians of default commands. Open a study for trial details." :
            "Editorial judgments. Open a study for its limitations and separate validation checks.";
          scores.replaceChildren();
          for (const id of row.related) {
            const study = studies[id];
            const { grade, note } = A.reviews.observation(study, axis);
            const item = element("div");
            const heading = element("dt");
            heading.append(element("strong", study.name), element("span", grade, "grade"));
            item.append(heading, element("dd", note));
            scores.append(item);
          }
        }
        menu.addEventListener("change", update);
        update();
      });
      return panel;
    }
    function describe(row) {
      const kindLabel = row.kind === "scene" ? "Animated scene" : "UI motion set";
      const title = element("h3", row.title);
      title.id = "theme-title";
      const sources = element("div", undefined, "theme-links");
      sources.append(link("External preview", row.preview), link(row.sourceLabel, row.source));
      const by = element("p", row.creators.join(" / "), "theme-by");
      body.dataset.themeId = row.id;
      body.replaceChildren(element("p", kindLabel + " · " + row.id, "theme-id"), title, by);
      if (row.advisory) body.append(element("p", row.advisory, "advisory"));
      if (row.previewCheck === "author-link") {
        body.append(element("p", "Creator-supplied preview. Live page unavailable during review.", "advisory"));
      }
      const prompt = element("p", undefined, "theme-observe");
      prompt.append(element("strong", "Try this  "), row.observe);
      body.append(sources, element("p", row.mechanism, "theme-mechanism"), prompt,
        element("h4", "Compare local studies"), comparison(row), element("p", row.connection),
        localReviews(row));
      const { license } = row;
      const rights = element("div", undefined, "theme-rights");
      const scope = element("p", "Code · " + license.code + "   /   Media · " + license.media);
      rights.append(element("h4", "Rights & evidence"), scope, element("p", license.scope));
      const destinations = links.get(row.id);
      const label = linkLabels[destinations.type];
      const summary = destinations.type === "none" ? label :
        ["GitHub", label, ...destinations.projects].join(" · ");
      const detail = element("p", summary, "theme-destination");
      detail.dataset.sourceType = destinations.type;
      rights.append(detail);
      const evidence = element("div", undefined, "theme-links");
      if (license.terms) evidence.append(link("License evidence", license.terms));
      for (const item of row.evidence) evidence.append(link(item.label, item.url));
      if (evidence.childElementCount) rights.append(evidence);
      const check = row.previewCheck === "interaction" ? row.checkNote :
        row.previewCheck === "page" ? "Preview page or application shell checked." : "Creator link checked.";
      rights.append(element("p", row.reviewed + " UTC · " + check, "theme-check"));
      const tags = element("dl", undefined, "tag-rows");
      metadata(row, tags, searchTag);
      body.append(rights, element("h4", "Explore by tag"), tags, element("p",
        "This reference was curated after the local studies were made. All pictures here show local experiments. " +
        "Original works open online under their own terms. Live playback may vary.", "guide-note"));
      body.scrollTop = $("theme-body").scrollTop = 0;
    }
    function select(row, focus = false, remember = false) {
      selected = row;
      $("theme-position").textContent = (row ? results.indexOf(row) + 1 : 0) + " / " + results.length;
      $("theme-prev").disabled = $("theme-next").disabled = results.length < 2;
      $("theme-empty").hidden = Boolean(row);
      body.hidden = !row;
      pick.disabled = !row;
      pick.value = row?.id ?? "";
      atlas.clear();
      if (!row) {
        body.replaceChildren();
        delete body.dataset.themeId;
        syncLink(remember);
        return;
      }
      for (const item of list.querySelectorAll("button")) {
        const active = row.id === item.dataset.reference;
        item.setAttribute("aria-pressed", active);
        item.tabIndex = active ? 0 : -1;
        if (active && item.offsetWidth) {
          if (focus) item.focus({ preventScroll: true });
          item.scrollIntoView({ block: "nearest" });
        }
      }
      describe(row);
      syncLink(remember);
    }
    function filter(remember = false) {
      const words = normalize(search.value.trim()).split(/\s+/);
      const active = refinements.filter(field => field.value).length;
      $("theme-active").textContent = active ? " · " + active + " active" : "";
      results = themes.filter(t => (!kind.value || t.kind === kind.value) &&
        (!rights.value || t.license.status === rights.value) &&
        (!check.value || t.previewCheck === check.value) &&
        (!destination.value || links.get(t.id).type === destination.value) &&
        words.every(word => matchesTheme(t, terms.get(t.id), links.get(t.id), word)));
      if (order.value) {
        const key = order.value === "title" ? row => row.title : row => row.creators[0];
        results.sort((a, b) => a.kind.localeCompare(b.kind, "en") ||
          key(a).localeCompare(key(b), "en") || a.id.localeCompare(b.id, "en"));
      }
      list.replaceChildren();
      pick.replaceChildren();
      for (const [group, label] of Object.entries(kinds)) {
        const items = eachKind(results, group);
        if (!items.length) continue;
        list.append(element("h3", label + " · " + items.length));
        for (const item of items) {
          const button = element("button", item.title);
          button.dataset.reference = item.id;
          button.addEventListener("click", () => select(item));
          list.append(button);
          pick.add(new Option(item.title, item.id));
        }
      }
      select(results.includes(selected) ? selected : results[0], false, remember);
    }
    function step(direction, focus = false) {
      if (results.length) select(results[(results.indexOf(selected) + direction + results.length) % results.length], focus);
    }
    function open(id, remember = false) {
      atlas ??= A.atlas();
      if (!links) {
        links = new Map(themes.map(row => [row.id, themeLinks(row)]));
        terms = new Map(themes.map(row => [row.id, buildTerms(row, links.get(row.id))]));
        options(destination, linkLabels, row => links.get(row.id).type);
      }
      if (id) {
        if (!results.some(row => row.id === id)) reset();
        selected = themes.find(row => row.id === id);
      } else if (!selected) reset();
      if (!dialog.open) dialog.showModal();
      visibility();
      filter(remember);
    }
    $("theme-library").addEventListener("click", () => open(null, true));
    $("theme-prev").addEventListener("click", () => step(-1));
    $("theme-next").addEventListener("click", () => step(1));
    for (const button of [$("theme-reset"), $("theme-clear")]) {
      button.addEventListener("click", () => { reset(); filter(); search.focus(); });
    }
    search.addEventListener("input", () => filter());
    search.addEventListener("keydown", event => {
      if (event.key === "Enter" && !event.isComposing && selected) {
        event.preventDefault();
        body.focus();
      }
    });
    for (const field of [kind, ...refinements]) field.addEventListener("change", () => filter());
    pick.addEventListener("change", () => select(results.find(row => row.id === pick.value)));
    list.addEventListener("keydown", event => {
      if (event.altKey || event.metaKey || event.ctrlKey) return;
      if (event.key === "ArrowDown") step(1, true);
      else if (event.key === "ArrowUp") step(-1, true);
      else if (event.key === "Home") select(results[0], true);
      else if (event.key === "End") select(results.at(-1), true);
      else return;
      event.preventDefault();
    });
    dialog.addEventListener("close", () => {
      if (dialog.open) return;
      cancelLink();
      atlas?.clear();
      body.replaceChildren();
      list.replaceChildren();
      if (location.hash.startsWith("#theme/")) address("");
      visibility();
    });
    return {
      open,
      pause(covered) { atlas?.pause(covered || !dialog.open); },
      current: () => selected && "theme/" + selected.id,
      context(id) {
        if (!selected?.related.includes(id)) return null;
        return { ids: selected.related, button: body.querySelector('[data-study="' + id + '"]') };
      },
      comparisonsFor(study, dismiss) {
        const links = $("theme-comparisons");
        const entries = themes.filter(t => t.related.includes(study));
        links.hidden = !entries.length;
        links.replaceChildren();
        if (!entries.length) return;
        links.append(element("h4", "Related themes · later comparisons"));
        for (const item of entries) {
          const button = element("button", item.title, "inline-link");
          button.dataset.themeId = item.id;
          button.setAttribute("aria-haspopup", "dialog");
          button.addEventListener("click", () => {
            dismiss();
            open(item.id, !dialog.open);
            body.focus({ preventScroll: true });
          });
          links.append(button);
        }
      }
    };
  };
})();
