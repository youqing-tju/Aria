# In-place component editor (V1.x candidate)

Press **F2** with the widget focused, or choose **Aria menu > Edit layout**. The same widget, renderer and profile remain in use. Pick **Done**, F2, Ctrl+S or Escape to return to normal scheduling. Finishing leaves the last saved layout in place.

## Editing controls

| Goal | Pointer | Keyboard |
| --- | --- | --- |
| Select | Click a component. Use Layout > Select component to reach covered or inactive items. | Tab or Shift+Tab cycles all 17 components. F10 opens the menu. |
| Move | Drag inside a component. | Arrows move one logical unit. Hold Ctrl for ten. |
| Resize | Drag any of eight handles. Alt-drag uses the lower-right handle. | Shift+arrows resize from the lower-right. Add Ctrl for ten units. |
| Snap | Use Snap to toggle alignment guides. Hold Shift while dragging to bypass them. | G toggles snapping. Keyboard nudges always use exact steps. |
| Align | Right-click > Align to widget. Pick one of the four edges or two centers. | Enter opens the selected component menu. |
| Inspect and style | Right-click to choose a local preset, customize one supported slot, inherit or reset. | Enter or the context-menu key. |
| Undo and redo | Use Undo and Redo in the toolbar. | Ctrl+Z and Ctrl+Y or Ctrl+Shift+Z. |
| Expose covered controls | Choose the chevron in the toolbar. | T moves the toolbar to the opposite edge. |
| Save and reuse | A release or discrete change saves automatically. Layout > Export layout saves a portable copy. | Ctrl+E exports, Ctrl+O imports. Ctrl+S finishes editing. |
| Cancel a drag | Losing capture discards the draft. | Escape or Ctrl+Z during a drag cancels that draft and keeps the editor open. |

The toolbar shows the selected component, its position and dimensions, and whether it uses a local visual style. Pointer deltas start at press time. A resize fixes the opposite edge, including at canvas limits. Snapping matches the canvas and visible neighbors within four logical units. Guides disappear on release. No profile write occurs during motion. A gesture, preset import, reset or multi-component style change takes one history entry. Each direction retains at most 30 entries within the editing session. Leaving edit mode clears the session history.

## What moves

The canvas is 384 × 684 logical units. Boxes use `[x, y, width, height]` from the upper left. Each dimension must be at least 45% of its original size. Boxes may overlap. Later entries in the table paint on top, in the order listed within each row. Give interactive controls enough space at the target display scale.

| Stable keys | Function | Supported local slots |
| --- | --- | --- |
| `clock`, `weather` | Time and weather | backdrop |
| `focus`, `history`, `pin`, `tuck`, `menu` | Timer, saved sessions and individual window controls | palette, buttons |
| `companion` | Portrait | palette, motion |
| `previous`, `date`, `next`, `timedPage` | Date controls and scheduled page | palette |
| `add` | New task | palette, buttons |
| `timeline` | Scheduled cards, marks and time mapping | palette, timeline, tasks, completion, motion |
| `pool` | Unscheduled cards | palette, tasks, completion, motion |
| `poolPage` | Unscheduled page | palette |
| `notice` | Reminders and transient messages | palette, buttons |

A pager appears on a busy day. A companion depends on the backdrop or its local appearance. A reminder has a preview when idle. Select inactive components from the list to expose their bounds. The pool pager follows its parent while attached. Move it separately to detach it. Reset that pager to reattach it.

Task cards belong to the timeline or pool. In normal mode the widget maps a drag back into the chosen container, including when the pool sits above the timeline. Task identity, start time, five-minute precision lens, completion, reminders and focus history remain in the scheduling model. Editing a layout never schedules, completes or deletes tasks.

## Appearance and motion

Choose **Theme** for a global preset or **Mix components** for one global slot. The [style table](themes.md) lists every value. The four existing presets supply the global defaults. For each visual slot, a component's explicit slot wins, followed by its local preset and then the global slot. A local preset replaces previous visual slot choices. Local motion falls back directly to global motion. Changing a local visual preset or choosing **Inherit global theme** keeps the component's motion override. **No slot override** removes just that slot. System reduced motion, high contrast and Aria's Reduce motion option take precedence.

**Use global style for all components** clears all local visual overrides while preserving geometry and independent motion. **Reset selected component** restores the original box, visual inheritance and motion inheritance. **Reset layout** does the same for all components and preserves the global theme.

## People and assistants

Use the same `--data-dir` for the widget and [ariactl](commands.md). These examples assume a fresh synthetic profile. In an existing profile, read the current revision before writing. Always use the revision returned by the preceding operation.

```powershell
$profileDir = Join-Path $env:TEMP ("AriaLayout-" + [guid]::NewGuid())
$ctl = @('--data-dir', $profileDir)
$s = .\ariactl.exe @ctl layout show | ConvertFrom-Json
$s = .\ariactl.exe @ctl layout set global --slot tasks=bubble --rev $s.revision | ConvertFrom-Json
$s = .\ariactl.exe @ctl layout set timeline --slot motion=quiet --rev $s.revision | ConvertFrom-Json
$s = .\ariactl.exe @ctl layout set focus --box '12,103,146,40' --preset silver --rev $s.revision | ConvertFrom-Json
.\ariactl.exe @ctl layout export --file (Join-Path $profileDir 'saved.json')
```

A patch can combine a box, preset and one slot, applied in that order. `--preset inherit` clears local visuals and `--slot motion=inherit` restores global motion. A global patch accepts a complete preset or a single slot. A global preset sets all seven global slots.

For multiple changes, edit a copy of the exported UTF-8 JSON and run `ariactl layout apply --file edited.json --rev N`. The equivalent command is `layout import`. A complete successful `layout show` response is also accepted. The supplied `--rev` always governs the write. The UI prompts before replacing a preset. CLI export requires a new `.json` file. Exports omit revision, schedule, language, location, portraits and machine-specific settings.

Format 2 contains `format`, a full `global` theme manifest and all 17 `components`. Each entry requires `box` and `preset`, plus optional `slots`. Preset values are `null` for inheritance or 0 academy, 1 magic, 2 clay, 3 silver. This is an example of one entry inside `components`.

```json
{
  "timeline": {
    "box": [8, 343, 368, 331],
    "preset": null,
    "slots": {"tasks": "bubble", "completion": "stamp", "motion": "quiet"}
  }
}
```

The parser accepts a UTF-8 BOM on imported presets and limits them to 32 KiB. Missing entries, unknown keys, unsupported slots and invalid geometry fail validation. There is no script or remote resource loader. The prior format 1 maps grouped controls, focus and navigation into individually transformed child boxes. Legacy files use the prior global theme from preferences. Opening a profile does not rewrite it. The next changed layout is saved as format 2. Keep a copy of the old profile before trying an older executable.

`layout.json` is an internal snapshot guarded by `layout.lock`. The UI and CLI reread it under the same lock and compare the revision and the starting layout before publishing a replacement. Unchanged content keeps its revision. The UI defers external layout reloads during an interaction, cancels stale writes, loads the winner and clears incompatible history. A stale CLI write exits with code 3. Read the new layout and reconcile the requested fields. Manual replacement of a live file bypasses that protocol. Use the export and import path for hand editing.

## Reproduce the previews

```sh
make test
make previews
build/preview build/from-preset --layout build/previews/custom-layout.json
```

The generated `custom-layout.json` puts the pool above the timeline. The normal, editing and precision-lens SVGs share the desktop scene builder and synthetic tasks. Files ending in `-zh` use the Chinese resources. Use Inkscape with Liberation and Noto Sans CJK SC fonts to rasterize them. SVG previews cannot measure GDI+ drawing, Windows shell behavior or game performance.

## Native acceptance

See the [editor verification record](editor-validation.md) for measured results and remaining limits.

Run `Diagnostics\AriaCheck.exe --editor` from the extracted folder on an idle desktop following the [Windows guide](windows-testing.md). Then verify the following with real hardware.

1. Try both languages, normal and high contrast, reduced motion, 100–200% DPI, multiple monitors, a narrow dock and rounded floating corners.
2. Drag and resize all eight directions across the window edge, hold Shift to bypass a guide, release, cancel and repeat with a mouse and touchpad. Select a covered item via Tab and move it out with the arrows.
3. Use the native file dialogs with a Unicode path. Cancel, decline overwrite, import a malformed file and confirm the current layout survives. Import a valid preset and undo it once.
4. While a drag or file dialog is open, change another component from the CLI. Confirm the UI shows the winner and stale Undo cannot revert it. Restart and check the full layout, language, pin, tuck, focus history and task drag.
5. Check Narrator, keyboard focus, real reminder visibility at a moved banner, display changes and at-start delivery during fullscreen activity. Compare idle, focus, tucked and game frame times against the baseline on the same machine.
