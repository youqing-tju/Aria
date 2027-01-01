# Component layout editor (V1.x candidate)

The widget itself is the editing surface. No web view, extra editor window, script runtime, or idle animation timer is introduced.

## Use

Open **Aria menu → Edit layout**. Click a component to select it. Drag it to reposition it; drag its gold bottom-right handle (or hold Alt and drag) to resize it. Right-click the component to choose one of the four visual presets, reset that component, or inherit the global theme. Global theme changes affect inherited components only. Choose **Use global style for all components** in the main menu to clear every component appearance override without changing geometry. Use **Done** or Escape to return to normal operation; Undo/Ctrl+Z reverses up to 30 changes in the current editing session. Keyboard users can Tab through the components, use arrows to move, Shift+arrows to resize and Enter to open the component appearance menu.

The first eight layout modules are clock, weather, focus/history, window controls, companion, date/add navigation, scheduled tasks/timeline, and the unscheduled task pool. This is a first semantic component boundary, not a plugin marketplace or a free-form document editor. The notification banner deliberately remains a fixed overlay. Components may overlap; later modules paint above earlier modules. All component bounds stay within the original 384 × 684 logical canvas. Individual task cards are managed by the timeline/pool instead of being repositioned as individual layout elements.

Normal task dragging still uses five-minute steps and the precision lens, with pointer coordinates converted back to the relevant module's logical coordinates. Styling never modifies task IDs, dates, start times, completion state, focus sessions, or reminders.

## Human/assistant editing contract

The layout is stored separately from task data and general preferences, at `layout.json` in the chosen local profile. The same validation and revision check serve the widget and `ariactl`. Use the CLI rather than overwriting the snapshot. Existing profiles without this file retain the original layout.

```text
ariactl layout show
ariactl layout apply --file exported-layout.json --rev 0
```

Save the value of the `layout` field from `show` as the exported JSON file. Each named module has a `box` of [x, y, width, height] in logical units, and a nullable `preset` (0 academy, 1 magic, 2 clay, 3 silver, null to inherit the global mix). The returned revision must match the current revision on apply. Stale writes are rejected, including simultaneous human and assistant edits. Saving an unchanged layout does not increment its revision. Missing component entries reset those components to their defaults; import an entire exported layout when retaining all settings. No arbitrary code or remote assets are loaded.

## Verification

The portable editor geometry, hit/drop coordinate mapping, themed render output, serialization, revisioned writes and CLI are exercised by `make test`. `make previews` generates synthetic-data custom-layout and layout-editor images from the shared renderer. A cloud preview is not proof of Windows mouse capture, shell docking, focus, DPI, memory or fullscreen performance; the native Win32 path requires separate build and real-device acceptance. The existing fullscreen notification policy is unchanged in this feature branch.
