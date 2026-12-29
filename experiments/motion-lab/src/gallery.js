// Gallery UI. Studies can also be mounted without this file or the lab stylesheet.
(() => {
  "use strict";
  const $ = selector => document.querySelector(selector);
  const all = selector => [...document.querySelectorAll(selector)];
  const A = AriaMotion;
  const inspector = $("#inspector"), notebook = $("#notebook");
  const number = index => String(index + 1).padStart(2, "0");
  const gallery = $("#gallery");
  let active = null, returnTo = null;

  const studies = A.catalog.map((spec, i) => {
    const card = $("#card").content.firstElementChild.cloneNode(true);
    const caption = card.querySelector(".caption");
    let surface = card.querySelector(".surface");
    if (spec.role === "slider") {
      const slider = document.createElement("div");
      slider.tabIndex = 0;
      slider.className = "surface";
      surface.replaceWith(slider);
      surface = slider;
    }
    const hint = caption.querySelector(".hint");
    hint.textContent = spec.hint;
    hint.id = spec.id + "-hint";
    surface.setAttribute("aria-describedby", hint.id);
    caption.querySelector(".name").textContent = spec.name;
    caption.querySelector(".index").textContent = number(i);
    caption.title = "Open " + spec.name + " controls";
    caption.addEventListener("click", () => {
      returnTo = caption;
      location.hash = spec.id;
    });
    gallery.append(card);
    const control = A.mount(surface, { id: spec.id });
    surface.addEventListener("pointerdown", () => { if (active?.control === control) trace.live(); });
    surface.addEventListener("aria-motion-change", () => {
      if (active?.control === control) {
        trace.live();
        $("#result").textContent = control.snapshot();
      }
    });
    surface.addEventListener("aria-motion-rest", () => {
      if (active?.control === control) updateSample();
    });
    return { spec, control, surface, caption, slot: card.querySelector(".slot"), index: i };
  });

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
  $("#play-all").addEventListener("click", () => studies.forEach(s => s.control.activate()));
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
    for (const study of studies) study.control.pause(notebook.open || (active && study !== active));
  }
  function restore() {
    if (!active) return;
    active.control.record(null);
    trace.reset();
    active.slot.append(active.surface);
    active.surface.setAttribute("aria-describedby", active.spec.id + "-hint");
    active = null;
  }
  function show(study) {
    if (notebook.open) notebook.close();
    restore();
    active = study;
    const { spec, index, surface } = study;
    trace.attach(study);
    active.control.record(trace.capture);
    $("#study-number").textContent = number(index);
    $("#study-name").textContent = spec.name;
    $("#action").textContent = spec.action;
    $("#use").textContent = spec.use;
    $("#principle").textContent = spec.principle;
    $("#sources").replaceChildren(...spec.sources.map(({ label, url }) => {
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
  function route() {
    const study = studies.find(s => s.spec.id === location.hash.slice(1));
    if (study) show(study);
    else if (inspector.open) inspector.close();
  }
  function step(n) {
    const next = studies[(active.index + n + studies.length) % studies.length];
    history.replaceState(null, "", "#" + next.spec.id);
    show(next);
  }
  $("#next").addEventListener("click", () => step(1));
  $("#previous").addEventListener("click", () => step(-1));
  inspector.addEventListener("close", () => {
    if (inspector.open) return;
    if (active && location.hash === "#" + active.spec.id) {
      history.replaceState(null, "", location.pathname + location.search);
    }
    const focus = returnTo ?? active?.caption;
    returnTo = null;
    restore();
    applyVisibility();
    focus?.focus({ preventScroll: true });
  });
  $("#notes-button").addEventListener("click", () => { notebook.showModal(); applyVisibility(); });
  notebook.addEventListener("close", applyVisibility);
  for (const dialog of [inspector, notebook]) {
    dialog.querySelector(".close").addEventListener("click", () => dialog.close());
    dialog.addEventListener("click", event => {
      if (event.target !== dialog) return;
      const r = dialog.getBoundingClientRect();
      if (event.clientX < r.left || event.clientX > r.right ||
          event.clientY < r.top || event.clientY > r.bottom) dialog.close();
    });
  }
  window.addEventListener("hashchange", route);
  route();

  // Local diagnostics for repeatable browser measurements. Never transmitted.
  A.clearSamples = () => studies.forEach(s => s.control.clearSample());
  A.samples = () => Object.fromEntries(studies.map(s => [s.spec.id, s.control.sample()]));
})();
