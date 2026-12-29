// Gallery UI. Studies can also be mounted without this file or the lab stylesheet.
(() => {
  "use strict";
  const $ = selector => document.querySelector(selector);
  const all = selector => [...document.querySelectorAll(selector)];
  const A = AriaMotion;
  const inspector = $("#inspector"), notebook = $("#notebook"), refine = $("#refine");
  const guide = $("#theme-guide");
  let comparisons = null;
  const number = index => String(index + 1).padStart(2, "0");
  const gallery = $("#gallery"), search = $("#search"), category = $("#category");
  const pageSize = 6, storageKey = "aria-motion-stars";
  let active = null, returnTo = null, page = 0, layout = "tiles", onlySaved = false;
  const atlas = A.atlas();
  const studies = A.catalog.map((spec, index) => ({
    spec, index, saved: { id: spec.id },
    terms: [spec.name, spec.id, spec.hint, spec.action, spec.use, spec.group, spec.channel,
      spec.role, spec.original ? "original" : "", A.discovery.words(spec.id)].join(" ").toLowerCase()
  }));
  let matches = studies, starred, savedChanged = false;
  try {
    const ids = JSON.parse(localStorage.getItem(storageKey));
    starred = new Set(studies.map(s => s.spec.id).filter(id => Array.isArray(ids) && ids.includes(id)));
  } catch { starred = new Set(); }
  const live = () => studies.filter(s => s.control);
  function pin(button, study) {
    const saved = starred.has(study.spec.id);
    button.setAttribute("aria-pressed", saved);
    button.title = (saved ? "Unsave " : "Save ") + study.spec.name;
    button.setAttribute("aria-label", button.title);
    $("#saved").textContent = "Saved " + starred.size;
  }
  function toggle(study) {
    const id = study.spec.id;
    if (starred.has(id)) starred.delete(id);
    else starred.add(id);
    try { localStorage.setItem(storageKey, JSON.stringify([...starred])); } catch { /* Session only. */ }
    if (study.pin) pin(study.pin, study);
    if (active) {
      pin($("#bookmark"), active);
      savedChanged = onlySaved;
    } else if (onlySaved) {
      const index = matches.indexOf(study);
      filter(false);
      (matches[index]?.pin ?? matches[index - 1]?.pin ?? $("#saved")).focus();
    }
  }
  function mount(study) {
    if (study.control) return;
    const { spec } = study;
    const surface = document.createElement(spec.role === "slider" ? "div" : "button");
    surface.tabIndex = 0;
    surface.className = "surface";
    surface.setAttribute("aria-describedby", spec.id + "-hint");
    study.surface = surface;
    if (study.slot) study.slot.replaceChildren(surface);
    const control = study.control = A.mount(surface, study.saved);
    surface.addEventListener("pointerdown", () => { if (active === study) trace.live(); });
    surface.addEventListener("aria-motion-change", () => {
      if (active === study) {
        trace.live();
        $("#result").textContent = control.snapshot();
      }
    });
    surface.addEventListener("aria-motion-rest", () => { if (active === study) updateSample(); });
  }
  function drop(study) {
    if (!study.control) return;
    study.saved = { ...study.control.config(), value: study.control.getValue() };
    study.control.destroy();
    study.surface.remove();
    study.control = study.surface = null;
  }
  function render() {
    // A native close event can arrive after the user has requested a new layout.
    if (active && !inspector.open) finishClose();
    atlas.clear();
    const list = layout === "list", stills = layout === "atlas", tiles = layout === "tiles";
    for (const study of studies) {
      drop(study);
      study.slot = study.caption = study.pin = null;
    }
    const size = matches.length;
    const pages = Math.ceil(size / pageSize);
    page = Math.max(0, Math.min(page, pages - 1));
    const first = page * pageSize;
    const shown = tiles ? matches.slice(first, first + pageSize) : matches;
    gallery.replaceChildren();
    gallery.classList.toggle("list", list);
    gallery.classList.toggle("atlas", stills);
    $("#intro-note").textContent = tiles ? "Play a tile or explore Atlas." :
      stills ? "Open a preview to play." : "Open a study to play or tune it.";
    $("#matches").textContent = size + (size === 1 ? " match" : " matches");
    $("#empty").hidden = Boolean(size);
    $("#page").replaceChildren(...Array.from({ length: pages }, (_, i) =>
      new Option((i + 1) + " / " + pages, String(i))));
    $("#page").value = String(page);
    $(".pagination").hidden = !tiles || pages < 2;
    $("#back-page").disabled = page === 0;
    $("#next-page").disabled = page >= pages - 1;
    $("#play-all").hidden = stills;
    $("#pose").hidden = !stills;
    $("#play-all span").textContent = list ? "Open first" : "Play page";
    $("#play-all").disabled = size === 0;
    $("#tiles").setAttribute("aria-pressed", tiles);
    $("#atlas").setAttribute("aria-pressed", stills);
    $("#list").setAttribute("aria-pressed", list);
    $("#saved").setAttribute("aria-pressed", onlySaved);
    $("#saved").textContent = "Saved " + starred.size;
    for (const study of shown) {
      const { spec, index } = study;
      const card = $("#card").content.firstElementChild.cloneNode(true);
      const caption = study.caption = card.querySelector(".caption");
      const save = study.pin = card.querySelector(".pin");
      pin(save, study);
      save.addEventListener("click", () => toggle(study));
      const hint = caption.querySelector(".hint");
      hint.textContent = spec.hint;
      hint.id = spec.id + "-hint";
      caption.querySelector(".name").textContent = spec.name;
      caption.querySelector(".index").textContent = number(index);
      caption.title = "Open " + spec.name + " controls";
      caption.dataset.id = spec.id;
      if (list) {
        card.querySelector(".slot").remove();
        const group = document.createElement("span");
        group.className = "group";
        group.textContent = spec.group;
        caption.querySelector(".launch").before(group);
      } else if (stills) {
        atlas.attach(card.querySelector(".slot"), spec, $("#pose").value);
        hint.textContent = spec.group;
      } else study.slot = card.querySelector(".slot");
      const badge = filters.badge(spec.id);
      if (badge) {
        hint.title = hint.textContent;
        hint.textContent = badge;
        caption.title += " · " + spec.hint + " · Provisional " + badge;
      }
      caption.addEventListener("click", () => {
        returnTo = caption;
        address(spec.id, true);
        show(study);
      });
      gallery.append(card);
      if (tiles) mount(study);
    }
  }
  function firstResult() {
    const container = $(".browse");
    if (!inspector.open && container.getBoundingClientRect().top < 0) container.scrollIntoView();
  }
  function eligible() {
    const query = A.discovery.normalize(search.value.trim());
    const words = query.split(/\s+/);
    // A pasted shortlist retains stable catalog order and never changes saved stars.
    const numbers = /^#?\d+(?:\s*[,\uFF0C]\s*#?\d+)*\s*[,\uFF0C]?$/.test(query)
      ? new Set(query.match(/\d+/g).map(Number)) : null;
    return studies.filter(s => (!onlySaved || starred.has(s.spec.id)) &&
      (!category.value || s.spec.group === category.value) &&
      (numbers ? numbers.has(s.index + 1) : words.every(word =>
        word === "original" ? s.spec.original : A.discovery.matchesWord(A.research.studies[s.spec.id], s.terms, word))));
  }
  const filters = A.reviews.filters({ changed: () => filter(), visibility: applyVisibility, eligible });
  // A comparison tour borrows the inspector without replacing the visitor's gallery.
  const themes = A.themeBrowser({
    visibility: applyVisibility, address,
    openStudy(id) {
      address(id, true);
      show(studies.find(item => item.spec.id === id));
    }
  });
  function filter(reset = true) {
    matches = filters.apply(eligible());
    if (reset) {
      firstResult();
      page = 0;
    }
    render();
  }
  function clear() {
    search.value = category.value = "";
    onlySaved = false;
    filters.reset();
    filter();
  }
  $("#count").textContent = studies.length;
  category.add(new Option("All categories", ""));
  for (const name of [...new Set(studies.map(s => s.spec.group))].sort()) {
    const size = studies.filter(s => s.spec.group === name).length;
    category.add(new Option(name + " · " + size, name));
  }
  window.addEventListener("keydown", e => {
    if (e.key !== "/" || e.ctrlKey || e.altKey || e.metaKey || e.isComposing ||
        e.target.matches?.("textarea,input,select,[contenteditable]") ||
        inspector.open || notebook.open || refine.open || guide.open) return;
    e.preventDefault();
    firstResult();
    search.focus();
    search.select();
  });
  search.addEventListener("input", () => filter());
  search.addEventListener("keydown", e => {
    if (e.key !== "Enter" || e.isComposing || e.repeat) return;
    e.preventDefault();
    const first = matches.find(s => s.caption);
    if (first) {
      first.caption.click();
      returnTo = search;
    }
  });
  category.addEventListener("change", () => filter());
  $("#clear-filters").addEventListener("click", () => { clear(); search.focus(); });
  $("#saved").addEventListener("click", () => { onlySaved = !onlySaved; filter(); });
  for (const button of all(".layout button")) {
    button.addEventListener("click", () => { firstResult(); layout = button.id; render(); });
  }
  $("#pose").addEventListener("change", render);
  $("#back-page").addEventListener("click", () => { page--; render(); });
  $("#next-page").addEventListener("click", () => { page++; render(); });
  $("#page").addEventListener("change", e => { page = Number(e.target.value); render(); });
  $("#bookmark").addEventListener("click", () => toggle(active));

  function updatePolicy() {
    $("#reduced").checked = A.policy.reduced;
    $("#reduced").disabled = A.policy.systemReduced;
    $(".reduce").title = A.policy.systemReduced ? "Reduced motion is enabled by your device" : "";
    for (const button of all("#rates button")) {
      button.setAttribute("aria-pressed", Number(button.dataset.rate) === A.policy.rate);
      button.disabled = A.policy.reduced;
    }
    $("#speed").disabled = A.policy.reduced;
    $("#speed").value = String(A.policy.rate);
    $(".reduced-info").hidden = !A.policy.reduced;
  }
  window.addEventListener("aria-motion-policy", updatePolicy);
  $("#reduced").addEventListener("change", e => A.policy.setReduced(e.target.checked));
  for (const button of all("#rates button")) {
    button.addEventListener("click", () => A.policy.setRate(Number(button.dataset.rate)));
  }
  $("#speed").addEventListener("change", e => A.policy.setRate(Number(e.target.value)));
  $("#play-all").addEventListener("click", () => {
    if (layout === "list") matches[0]?.caption.click();
    else live().forEach(s => s.control.activate());
  });
  $("#theme").addEventListener("click", () => {
    const dark = document.documentElement.dataset.theme !== "dark";
    document.documentElement.dataset.theme = dark ? "dark" : "light";
    const button = $("#theme");
    button.title = "Switch to " + (dark ? "light" : "dark") + " theme";
    button.setAttribute("aria-label", button.title);
    button.querySelector("use").setAttribute("href", dark ? "#sun" : "#moon");
  });
  updatePolicy();

  const trace = A.inspectorTrace();
  function updateSample() {
    if (!active) return;
    const sample = active.control.sample();
    trace.display();
    const ms = n => n === null ? "—" : n.toFixed(2) + " ms";
    $("#sample").textContent = sample.draws + " draws · " + ms(sample.drawP95) + " draw\n" +
      sample.intervals + " intervals · " + ms(sample.intervalP95) + " gap";
  }

  function clearCopy() {
    $("#copy-status").textContent = "";
    $("#fallback").hidden = true;
  }
  function paramField(key, definition, value) {
    const field = document.createElement("div");
    field.className = "param";
    const row = document.createElement("div");
    row.className = "row";
    const input = document.createElement("input");
    const output = document.createElement("output");
    const label = document.createElement("label");
    const { label: name, min, max, step, unit } = definition;
    Object.assign(input, { id: "param-" + key, type: "range", min, max, step, value });
    label.htmlFor = input.id;
    label.textContent = name;
    output.htmlFor.add(input.id);
    function reflect() {
      output.textContent = input.value + unit;
      input.setAttribute("aria-valuetext", output.textContent);
    }
    input.addEventListener("input", () => {
      reflect();
      trace.reset();
      active.control.configure({ parameters: { [key]: Number(input.value) } });
      clearCopy();
    });
    reflect();
    row.append(label, output);
    field.append(row, input);
    return field;
  }
  function controls() {
    const { spec, control } = active;
    const { skin, parameters } = control.config();
    $("#parameters").replaceChildren(...Object.entries(spec.parameters)
      .map(([key, def]) => paramField(key, def, parameters[key])));
    $("#skin").replaceChildren(...Object.keys(A.skins[spec.id]).map(name => new Option(name, name)));
    $("#skin").value = skin;
    $("#result").textContent = control.snapshot();
    clearCopy();
    updateSample();
  }
  function panel(id) {
    trace.live();
    if (id === "timeline-trace") trace.display();
    for (const button of all(".sections button")) {
      const section = button.getAttribute("aria-controls");
      button.setAttribute("aria-pressed", id === section);
      $("#" + section).hidden = id !== section;
    }
  }
  for (const button of all(".sections button")) {
    button.addEventListener("click", () => panel(button.getAttribute("aria-controls")));
  }
  $("#skin").addEventListener("change", e => {
    trace.reset();
    active.control.configure({ skin: e.target.value });
    clearCopy();
  });
  $("#play-study").addEventListener("click", () => {
    active.control.clearSample();
    trace.reset();
    active.control.activate();
    $("#sample").textContent = "Sampling…";
  });
  $("#clear-sample").addEventListener("click", () => { active.control.clearSample(); updateSample(); });
  $("#reset-study").addEventListener("click", () => {
    trace.reset();
    active.control.reset();
    active.control.clearSample();
    controls();
  });
  $("#copy").addEventListener("click", async () => {
    const chosen = active;
    const json = JSON.stringify(active.control.config(), null, 2);
    clearCopy();
    try {
      await navigator.clipboard.writeText(json);
      if (chosen === active) $("#copy-status").textContent = "Copied";
    } catch {
      if (chosen !== active) return;
      const area = $("#fallback");
      area.value = json;
      area.hidden = false;
      area.focus();
      area.select();
      $("#copy-status").textContent = "Copy the selected text";
    }
  });

  function applyVisibility() {
    const covered = notebook.open || refine.open || (guide.open && !active);
    themes.pause(Boolean(active));
    atlas.pause(covered || active);
    for (const study of live()) study.control.pause(covered || (active && study !== active));
  }
  function restore() {
    if (!active) return;
    active.control.record(null);
    trace.reset();
    if (active.slot) {
      active.slot.append(active.surface);
      active.surface.setAttribute("aria-describedby", active.spec.id + "-hint");
    } else drop(active);
    active = null;
  }
  function show(study) {
    if (notebook.open) notebook.close();
    if (refine.open) refine.close();
    restore();
    if (guide.open && !comparisons?.includes(study)) {
      // Browser Forward can reopen a comparison without clicking its thumbnail.
      const context = themes.context(study.spec.id);
      if (context) {
        returnTo = context.button;
        comparisons = context.ids.map(id => studies.find(item => item.spec.id === id));
      } else {
        comparisons = null;
        guide.close();
      }
    }
    if (!comparisons && !matches.includes(study)) clear();
    if (!comparisons && layout === "tiles" && !study.slot) {
      page = Math.floor(matches.indexOf(study) / pageSize);
      render();
    }
    mount(study);
    active = study;
    pin($("#bookmark"), study);
    const { spec, index, surface } = study;
    trace.attach(study);
    active.control.record(trace.capture);
    $("#study-number").textContent = number(index);
    $("#study-name").textContent = spec.name;
    $("#study-group").textContent = spec.group;
    $("#action").textContent = spec.action;
    A.reviews.inspect(spec.id);
    themes.comparisonsFor(spec.id, dismissStudy);
    $("#use").textContent = spec.use;
    $("#principle").textContent = spec.principle;
    const work = A.research.sources.implementation;
    const url = work.project + "/blob/" + work.revision + "/" + work.folder + "/src/" + spec.file;
    const links = [{ label: spec.name + " · MIT source", url }, ...spec.sources];
    $("#sources").replaceChildren(...links.map(({ label, url }) => {
      const link = document.createElement("a");
      Object.assign(link, { href: url, textContent: label + " ↗", target: "_blank", rel: "noreferrer" });
      return link;
    }));
    $("#stage").append(surface);
    surface.setAttribute("aria-describedby", "action");
    panel("controls");
    controls();
    if (!inspector.open) {
      inspector.showModal();
      surface.focus({ preventScroll: true });
    }
    inspector.scrollTop = 0;
    applyVisibility();
  }
  // Inline and sandboxed previews may have an opaque origin. Navigation and
  // cleanup must work even if the host disallows access to browser history.
  let linkable = ["http:", "https:", "file:"].includes(location.protocol);
  function address(id, remember = false) {
    if (!linkable) return;
    const url = new URL(location.href);
    url.hash = id;
    if (url.href === location.href) return;
    try {
      if (remember) history.pushState(null, "", url.href);
      else history.replaceState(null, "", url.href);
    } catch {
      linkable = false;
    }
  }
  function route() {
    const study = studies.find(s => s.spec.id === location.hash.slice(1));
    if (study) {
      if (active !== study || !inspector.open) show(study);
    } else {
      if (inspector.open) dismissStudy();
      const id = location.hash.match(/^#theme\/([a-z0-9-]+)$/)?.[1];
      if (id && A.research.themes.some(row => row.id === id)) {
        if (!guide.open || themes.current() !== "theme/" + id) {
          if (notebook.open) notebook.close();
          if (refine.open) refine.close();
          themes.open(id);
        }
      } else if (guide.open) guide.close();
    }
  }
  function step(n) {
    const choices = comparisons ?? matches;
    const next = choices[(choices.indexOf(active) + n + choices.length) % choices.length];
    address(next.spec.id);
    show(next);
  }
  $("#next").addEventListener("click", () => step(1));
  $("#previous").addEventListener("click", () => step(-1));
  function finishClose() {
    if (inspector.open || !active) return;
    if (active && location.hash === "#" + active.spec.id) {
      address(comparisons && guide.open ? themes.current() : "");
    }
    comparisons = null;
    const previous = active;
    const focus = returnTo?.isConnected ? returnTo : active?.caption;
    returnTo = null;
    restore();
    if (savedChanged) {
      if (onlySaved) filter(false);
      savedChanged = false;
    }
    applyVisibility();
    (focus?.isConnected ? focus : previous?.caption ?? search).focus({ preventScroll: true });
  }
  function dismissStudy() {
    inspector.close();
    finishClose();
  }
  inspector.addEventListener("close", finishClose);
  inspector.addEventListener("cancel", event => {
    event.preventDefault();
    dismissStudy();
  });
  $("#notes-button").addEventListener("click", () => { notebook.showModal(); applyVisibility(); });
  notebook.addEventListener("close", applyVisibility);
  for (const dialog of [inspector, notebook, refine, guide]) {
    const dismiss = dialog === inspector ? dismissStudy : () => dialog.close();
    dialog.querySelector(".close").addEventListener("click", dismiss);
    dialog.addEventListener("click", event => {
      if (event.target !== dialog) return;
      const r = dialog.getBoundingClientRect();
      if (event.clientX < r.left || event.clientX > r.right ||
          event.clientY < r.top || event.clientY > r.bottom) dismiss();
    });
  }
  window.addEventListener("popstate", route);
  window.addEventListener("hashchange", route);
  render();
  route();

  // Local diagnostics for repeatable browser measurements. Never transmitted.
  A.clearSamples = () => live().forEach(s => s.control.clearSample());
  A.samples = () => Object.fromEntries(live().map(s => [s.spec.id, s.control.sample()]));
})();
