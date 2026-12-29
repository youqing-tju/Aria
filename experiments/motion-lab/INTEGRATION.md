# Reusing a study

Start with the [single-switch example](examples/switch.html). It loads the common scripts and one view. Use a button with an 8:5 aspect ratio and no padding. For the ruler, use a focusable `div` with `tabindex="0"`. The runtime supplies its slider role. A horizontal gesture needs `touch-action: pan-y` so the rest of the page remains scrollable.

## Public controller

Copy a preset in the inspector and pass it to the runtime. The preset contains the view ID, palette name and numeric settings. The host owns the current value.

```js
const button = document.querySelector("#switch");
const control = AriaMotion.mount(button, {
  id: "eclipse",
  value: false,
  skin: "Apricot",
  parameters: { period: 560, glow: 72 }
});

button.addEventListener("aria-motion-change", ({ detail }) => {
  // A host can persist the value or reject it with control.setValue(previous).
  console.log(detail.id, detail.value, detail.label);
});

control.setValue(true);                   // Silent external update
control.setValue(false, { instant: true });
control.configure({ parameters: { period: 660 } });
```

| API | Contract |
| --- | --- |
| `getValue()`, `snapshot()` | Read the typed committed value or its English display label. A drag preview does not commit. |
| `setValue(value, { instant })` | Silently apply a host value, interrupting a drag. By default the renderer moves from its present position. Invalid types throw before mutation. |
| `activate()` | Perform the same discrete command as the gallery's Try it button. The ruler advances its example time. |
| `configure({ skin, parameters })`, `config()` | Apply a partial patch or get a copy of the preset. Numeric parameters are clamped and stepped. A changed snap interval can round a committed time. |
| `pause(true)`, `pause(false)` | Suspend or resume the clock for this instance. Use this for occlusion or application-specific quiet mode. |
| `sample()`, `clearSample()` | Read the bounded local timing summary or clear its window. |
| `record(callback)` | Optional inspector hook receiving frame timestamp, view state and activity flag. Treat the state as read-only. Pass `null` to detach. |
| `reset()`, `destroy()` | Return to catalog defaults, or remove observers, captures, listeners and buffers and restore the original host content. |

User actions, `activate()`, and resets or reconfiguration that change the value dispatch one bubbling `aria-motion-change` event. Its detail contains `id`, a typed `value` and a human-readable `label`. Still-frame inspection never replays events. Pass a fresh host or call `destroy()` before remounting.

| ID | Value | Default |
| --- | --- | --- |
| `eclipse` | Boolean night mode | `false` |
| `keycap` | Boolean focus mode | `false` |
| `orbit` | Integer slot, wrapped over Write, Read, Plan and Break | `0` |
| `timeline` | Minute of day, clamped to 480–720 and snapped to the interval | `615` |
| `bloom` | Boolean completion | `true` |
| `pocket` | Boolean agenda expansion | `false` |

## Scheduling boundary

Time lens is a four-hour ruler from 08:00 through 12:00. Keep the full date, time zone, duration and original minute in the host. Never round-trip a whole schedule through this demo. Build its preview from a copy inside the visible window. Keep out-of-window entries intact. A `configure` call that changes the snap interval can round a value and emit a change. Treat `aria-motion-change` as preview state. Persist a proposed edit only following an explicit user commit, such as a host Apply button, after host validation. Cancel, Escape, lost capture, reset, palette and tuning changes must leave the appointment untouched.

The [draft time editor](examples/agenda.html) starts with 10:17 in its in-memory agenda. The default five-minute preview shows 10:15. Change the step to ten minutes to see 10:20 while the host retains 10:17. Press Home and Page Up to test a conflict at 09:00, then Page Up once more and Apply to accept 10:00. Only the Apply handler writes a validated draft. It checks the current preview again before updating the selected row. A production host must also handle concurrent changes, dates, time zones and daylight saving.

## Additional studies

Load the core files through `paint.js` in [index order](index.html), then [studio.js](src/studio.js), the chosen file from [studies](src/studies) and [runtime.js](src/runtime.js). The studio registers metadata and draw functions only. A mount creates the input adapter and a spring bank. Each new study accepts a bounded integer from zero through its manifest's `max`. Read the initial value from `initial`. The local states or formatter map the integer to a label. Use a focusable div for a slider and a button otherwise. Give a dragging surface the CSS `touch-action` from its manifest's `touch` field. Provide a scroll margin for vertical and two-dimensional gestures.

The studio separates a committed integer from the direct drag position. A view requests only the extra motion signals it draws. Declare `follower` for lag or tail, `pressure` for press depth and `impact` for a release impulse in the definition's `signals` array. The paint probe checks those declarations. Each study supplies its own geometry, gesture mapping and optional release rule. `parameters.period` is the spring period in milliseconds. `parameters.detail` controls a named feature of that study. The coordinates supplied to a drag function are in the same 480 by 300 space as the painter. The studio shares palette tokens while the six original renderers keep their own skins. No study needs the gallery or a network request.

## Where to change things

1. [Domain](src/domain.js) owns canonical values, ranges and fictional data. There is no dependence on frame time.
2. [Motion](src/motion.js) solves a damped oscillator analytically for the current target. [Models](src/models.js) translate pointer position, velocity and keys to targets. Retargeting preserves velocity. Direct manipulation takes over the current position. Release commits once and cancellation restores the previous target.
3. [Catalog](src/catalog.js) describes input semantics, tuning ranges, labels and references. [Skins](src/skins.js) contains color tokens. [Views](src/views) are local-coordinate painters. The light/dark shell can change independently of a study's palette.
4. [Runtime](src/runtime.js) owns input capture, accessibility state, a shared frame queue, observers and measurement. [Gallery](src/gallery.js) moves a mounted control into a dialog and pauses its peers. [Trace](src/trace.js) records at most 240 snapshots for the selected inspector and redraws into a separate canvas.
5. To add a study, register a value type, gesture adapter, catalog entry, palettes, painter and trace channel. Load the new view in `index.html` and exercise its extremes and reversals in both test suites. The runtime and other views need no changes for a control following an existing input pattern.

The clock advances only pending, visible studies. The time step is capped at 64 ms before playback scaling. The first resumed frame starts with no elapsed time. The system preference and the gallery reduction switch combine using OR. Reduced motion snaps spring targets, disables magnetic hover, and preserves direct manipulation and the committed result. There is no ambient loop. The backing width is capped at 1,440 pixels and device scale at 2. A palette or size change invalidates the cached artwork.

## Browsing and reuse at scale

[Atlas](src/atlas.js) observes image slots with a 160 px margin. It creates deterministic previews from each manifest's defaults. An iteration starts up to three images, checking a five-millisecond budget between images. A single render can exceed this budget. One 328 by 205 buffer is reused, with temporary layers for the original six. The new renderers skip their reusable paper layer when drawing a single still. The buffer and observation queue are released on layout or filter changes. Atlas pauses in the background and behind modal dialogs.

The List and Atlas render metadata first. Each mounts only the active study, while Tiles mounts one page of at most six. A released controller contributes its typed value and preset to page-local state. The next mount starts at that value. Bookmarks store IDs only in local storage and fall back to the current session. No user schedule or interaction history is saved. A filtered gallery remains the inspector's navigation order.

## Tradeoffs

Canvas 2D supports procedural landscapes, curved paper edges, a nonlinear ruler and hundreds of independent cells in a small offline payload. It trades native text layout and screen-reader nodes for explicit, semantic host controls. The sample agenda is a single reveal command. Its rows are drawings. A product implementation would use real, named controls for actionable rows.

CSS transforms or the Web Animations API are good candidates for the key travel and icon layers. Different animation engines for a ruler, curved clipping and pixel routes would complicate reversal and trace sampling. WebGL could move a much larger particle field to the GPU, at the cost of context setup and handling lost contexts. The lab keeps a fixed small field. A general collision solver, 3D engine and React runtime are unnecessary for these bounded scenes.

## Possible Windows bridge

This is a proposal for a future adapter. No native code, app settings, reminders or docking APIs are touched here.

- Keep values and commands on the host side. Feed pointer position in device-independent units, capture loss, keys, time deltas, visibility and system motion policy to a disposable motion adapter. Convert a finished drag into a single host command. Feed rejection or external changes back through the silent path.
- For WinUI, compare the sampled trajectories with [Windows Composition natural motion](https://learn.microsoft.com/en-us/windows/apps/develop/composition/natural-animations). Start with scalar or vector springs for offsets and scale. Verify period, damping and reversal visually before choosing constants. The ruler still needs an invertible mapping for hit testing.
- For WPF, an alternative is to advance only active channels through [CompositionTarget.Rendering](https://learn.microsoft.com/en-us/dotnet/api/system.windows.media.compositiontarget.rendering). Detach at rest, on hide and on disposal. Cache immutable drawing layers, and avoid animating layout for every pointer update.
- Consult [UISettings.AnimationsEnabled](https://learn.microsoft.com/en-us/uwp/api/windows.ui.viewmanagement.uisettings.animationsenabled) or the host's equivalent accessibility policy. Quiet mode, exclusive fullscreen, lock and minimization should suppress decoration. Reminders and task state must not depend on a completion callback.

Pilot the ruler and pocket first because they support precise editing and reclaim space. A one-shot eclipse fits an optional theme picker. The key needs small-size legibility checks. Keep orbit and bloom opt-in until keyboard navigation, clutter and distraction have been evaluated on a real desktop.
