# Aria Parts

A workbench of independent, original controls. The [study gallery](../README.md) and its theme references keep their own counts. These files do not load the gallery, install an application or connect to any service. Open [index.html](index.html) directly in a current browser.

## Try a part

Select the four-square button beside search to open the [contact sheet](index.html#sheet). It uses the same search, filters and ordering as the live workbench. Posters load as you scroll. Choose a card to open it, or press Escape outside the search and filter fields to return. Opening the sheet directly creates no live controls. Returning to the same control preserves its draft while the sheet is open. Selecting a different part discards uncommitted edits.

Use the arrow buttons, the list or a direct link. Search by name, creator, technique or exact tag, such as `style:paper`. Multiple words intersect. Filters combine one selection per facet. The four independent sorts and minimums use the [provisional review anchors](../RUBRIC.md). An unknown observation falls below all numeric cutoffs. Reset restores the part and its material setting. Selecting another part keeps committed values in this page until reload.

| Part | Action | Value | Material setting |
| --- | --- | --- | --- |
| [Twin Print](index.html#part/twin-print) | Tilt a printed landscape with a sideways drag, or tap | Boolean night setting | Rib spacing |
| [Plus One](index.html#part/plus-one) | Add and remove members of a clay portrait | 1–5 guests | Squash |
| [Iris Fader](index.html#part/iris-fader) | Change the illuminated area on a linear rail | 0–100 percent | Polygon blade count |
| [Fold Note](index.html#part/fold-note) | Unfold a postal reminder menu and pick a slip | 0, 1 or 2 | Lateral fold depth |
| [Pocket Plot](index.html#part/pocket-plot) | Tend a tiny garden in any order | Task mask 0–7 | Petal count |
| [Pencil Task](index.html#part/pencil-task) | Scrub a pencil or eraser across one task | Boolean completed flag | Line wobble |
| [Glass Route](index.html#part/glass-route) | Move an optical lens to a stop | Destination 0–2 | Lens power |
| [Edit Reels](index.html#part/edit-reels) | Step back or forward through a poster edit | History index 0–4 | Full rotations |
| [Night Jelly](index.html#part/night-jelly) | Pull an update open or fold it away | Boolean expanded state | Glow |
| [Lace Link](index.html#part/lace-link) | Join or separate two print margins | 0–15 independent, 16–19 linked | Loose ends |
| [Silver Pop](index.html#part/mercury-drop) | Cycle or drag to a reaction strength | 0–3 | Satellite size |
| [Form Index](index.html#part/bauhaus-box) | Keep a cover selected across view changes | 0–3 list, 4–7 grid | Inset |
| [Gold Mend](index.html#part/gold-mend) | Join or release pieces of a glazed bowl | Completed steps 0–4 | Spread |
| [Split Time](index.html#part/split-time) | Step minutes and hours across midnight | 24-hour HH:MM | Leaf shadow |
| [Press Tips](index.html#part/comic-tip) | Turn a help bubble on or hand it to another topic | 0 closed, 1–3 topics | Kick |
| [Gator Tag](index.html#part/gator-tag) | Print two to five ASCII letters on a local label | Empty or uppercase text | Chomp |
| [Night Line](index.html#part/night-line) | Pull a sunset itinerary to one of three stops | Drawer height 0–2 | Parallax |
| [Sprig Menu](index.html#part/sprig-menu) | Grow a shortcut menu and slide or choose twice | Tool index 0–2 | Stem bend |
| [Field Stack](index.html#part/field-stack) | Slide between illustrated field records | Selected tab 0–2 | Card swing |
| [Nudge Pad](index.html#part/nudge-pad) | Rock a cross to place a bee on a five-by-five grid | Row-major cell 0–24 | Key travel |
| [Frame Hop](index.html#part/frame-hop) | Cycle through four illustrated prints | Print index 0–3 | Print tilt |
| [Dive Bell](index.html#part/dive-bell) | Slide a brass lever through the waterline | Boolean dive mode | Swell |
| [Studio Beam](index.html#part/studio-beam) | Light a small ceramic still life | 2200–7200 K in 100 K steps | Beam radius |
| [Ink Away](index.html#part/ink-away) | Sweep an ink notice away and restore it | Boolean hidden flag | Dry edge |
| [Wool Meter](index.html#part/wool-meter) | Choose a feeling on a row of patches | Radio index 0–4 | Fleece |
| [Type Stretch](index.html#part/type-stretch) | Drag a blue edge to resize drawn lettering | Width 60–140 percent | Ink width |
| [Flight Trim](index.html#part/flight-trim) | Trim or translate a flight interval | Paired seconds such as 02-09 | Wing offset |
| [Tracer Steps](index.html#part/tracer-steps) | Light a path through four print stages | Current step 0–3 | Halo spread |
| [Rose Glass](index.html#part/rose-glass) | Rotate the dial or promote a companion hue | 0–345° in 15° stops | Facet glint |
| [Punch Week](index.html#part/punch-week) | Punch or clear several days in one gesture | Weekday mask 0–127 | Perforations |
| [Ridge Pin](index.html#part/ridge-pin) | Scrub elevations against a pinned sample | Probe and flag indices such as 5@2 | Contour gap |
| [Soda Bar](index.html#part/soda-bar) | Choose a flavor and pour or empty it separately | 0–2 empty, 3–5 full | Bubbles |

**Save part** exports a self-contained HTML file of just that control with the current value and settings. Under **Reuse**, **Download JS** exports the shared runtime and the selected factory together. Each file carries the MIT notice. Multiple different downloads can share one runtime. In a checkout, load the runtime once, followed by the files for the controls you need.

```html
<div id="light" style="width:min(100%,370px)"></div>
<script src="runtime.js"></script>
<script src="pieces/iris-fader.js"></script>
<script>
  const item = AriaParts.mount(document.getElementById("light"), "iris-fader", {
    value: 42,
    parameter: 7,
    onChange({ id, previous, value, via }) { console.log(id, previous, value, via); }
  });
  item.set(65);
  item.configure({ rate: 0.75, reduced: true });
  // Call item.destroy() on unmount.
</script>
```

- The host supplies width. Each part uses its own aspect ratio and native controls in a shadow root. Allow about the logical width in CSS pixels for comfortable target sizes. An animated aperture, portrait or menu illustration is drawn on one visible canvas. Some pieces cache fixed artwork separately.
- `AriaParts.ids()` lists installed IDs. `AriaParts.describe(id)` returns the initial value, dimensions and setting bounds. `mount` creates an independent instance. Use `item.value` for the last committed value. Programmatic `set` and `configure` calls stay silent. Treat the initial values and numeric option bounds as part of the documented contract.
- Listen to **either** the callback or the bubbling `partchange` event on the host. Both receive the same committed change. Validate it before persistence. Keep real task identities and full schedule values in the host. Opening the menu, previewing, canceling, adjusting the material and switching tabs are local operations. There is no clock, notification, brightness or storage integration.
- `focus()`, `cancel()`, `pause(true)`, `pause(false)` and `destroy()` control lifecycle. A host should explicitly pause a covered or inactive panel. Document visibility, page suspension and intersection changes stop drawing automatically. Reduced motion follows the OS or an explicit opt-in. It keeps keyboard, direct handling and state feedback.
- The runtime owns the spring integrator, paint primitives and event lifetime. A piece defines the typed value and the conduct of its controls, with its paint and surface treatments in separate functions. The workbench adds search, framing, evidence and export. No gallery CSS is required in an embedding page.

See [catalog.js](catalog.js) for creators, licenses, links and connections. Visual references are link-only. Each credited technique is distinguished from the original drawing and implementation. See [EVIDENCE.md](EVIDENCE.md) for actual checks, controlled conditions and outstanding limits.
