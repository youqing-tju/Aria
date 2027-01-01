# V1.x candidate acceptance

Control experiment on f0a90ac5. Simulate a failed window presentation after dispatch, then reload the serialized plan. Expect one retriable reminder and zero acknowledgments. Repeat with a successful presentation and expect zero retries. This isolates a loss path and cannot identify the actual foreground window during a past game.

Native gates on a disposable profile. Schedule two open items for the next five-minute boundary. Tuck and keep typing in an unrelated test editor. Require one visible grouped banner without changing foreground or input. Repeat across fullscreen borderless coverage, task switching, desktop lock, sleep, virtual desktops, monitor removal and restart. Check pending state during suppression and after failed paint. Cancel, complete, rename or move individual items while blocked. Require only current due items after return. Verify no repeat after successful acknowledgment. Compare ordinary maximized editor with fullscreen. Inspect work areas on both monitors at unequal DPI before and after docking, resizing, switching sides, Explorer restart, fullscreen, undocking and exit. Verify clock, CJK IME, keyboard, screen reader and text clipping in both locales. Measure idle and hidden separately.

## Scope and use

This V1.x review is based on f0a90ac5ba33d4c30dd8dc8b1a1b6faa63256e10. The original executable version resource is unchanged. Use a fresh writable directory. A read-only location fails with storage status 5. No fallback profile is selected.

```powershell
$test = Join-Path $env:TEMP ("AriaReview-" + [guid]::NewGuid())
New-Item -ItemType Directory -Path $test | Out-Null
.\ariactl.exe --data-dir $test list
if ($LASTEXITCODE -ne 0) { throw "Test folder is not writable" }
.\Aria.exe --data-dir $test
.\ariactl.exe --data-dir $test add --title "Cloud rehearsal"
```

Drag the bubble over the line. Hold still for 135 ms to open the lens at the current time. In its center ten logical pixels normally move five minutes. A cubic shoulder compresses distant times while preserving the endpoints. Wheel or arrow nudges are available throughout. Click a time label or task name to type the exact local time, or use the five-minute buttons. Release once to save. Escape, capture loss or release outside the target cancels. The day never changes during this operation. The pool clears the start.

F10 opens the menu. Choose Language for system, English or Simplified Chinese. Choose Window for floating, always on top or docking. Click the pin to toggle between floating and always on top. This also exits docking. Move the floating widget to the target display before docking. Choose either side and change the nominal width in 32 DIP steps from 320 to 512. Physical width is capped at half the display. A tall dock extends the panel color below the content. The physical window region clips both painting and hit testing. The dock has square outer corners on the attached side. The optional shadow is omitted.

A dock reserves only its selected screen through the [Windows AppBar API](https://learn.microsoft.com/en-us/windows/win32/shell/application-desktop-toolbars). Tucking, switching to floating or pinned, and quitting remove the reservation. Fullscreen suppression temporarily hides Aria while retaining an existing reservation to avoid a work-area change during gameplay. A delayed dock registration waits for the ordinary desktop. Windows can reflow maximized windows as the reservation changes. Aria never alters another application's bounds or sets a display mode.

## Native evidence required

Run checks one at a time, with consent on an idle interactive Windows desktop. Close the review widget first. Use the Diagnostics folder next to the executables. Each run creates a synthetic profile. Stop if Windows is busy. Only the attended return test asks the user to switch applications. It never launches a game. The shell can resize maximized windows during the two docking checks.

| Command in PowerShell | What to check |
| --- | --- |
| `.\Diagnostics\AriaCheck.exe --quick` | Startup, CLI to MSAA, edits, focus, completed task drag, edge tab and restart. This deliberately cannot prove timed delivery. |
| `.\Diagnostics\AriaCheck.exe --editor` | Component selection, drag and resize, undo and redo, cancellation, concurrent CLI patch, preset import, normal task drop and restart. |
| `.\Diagnostics\AriaCheck.exe --measure` | Repeat with 30 second idle, focus and tucked samples, plus simulated drag CPU, memory and handles. |
| `.\Diagnostics\AriaCheck.exe --timed` | Two unchecked tasks in the next eligible five-minute slot. Keep an ordinary editor focused. Expect one grouped banner, pending during initial display, then confirmed and no replay after restart. |
| `.\Diagnostics\AriaCheck.exe --fullscreen` | Click the disposable test panel when prompted and leave it focused. Its temporary borderless coverage should hide the tab, preserve pending starts and restore one banner afterward. Escape cancels. |
| `.\Diagnostics\AriaCheck.exe --displays` | Move only the synthetic widget across available monitors and check placement, DPI, tuck and restart. A single display cannot establish cross-display behavior. |
| `.\Diagnostics\AriaCheck.exe --dock` | Measure the original work area. Verify both edges and window regions with two nominal widths. Pin switches out of the right dock. Closing the left dock restores the original area. |
| `.\Diagnostics\AriaCheck.exe --return` | Attended manual switch with a right dock as described below. |

### Attended game return trial

1. Agree on a quiet test interval. Prepare a blank editor and an already-running game in the desired mode. Use no personal document. Start with the ordinary desktop foreground. Run `.\Diagnostics\AriaCheck.exe --return | Tee-Object -FilePath .\return-trial.txt`. Note the original and reserved work edges and scheduled time. Confirm that an ordinary maximized editor stops at the dock.
2. Manually bring the game to the foreground at least ten seconds before the printed start. Leave it there until ten seconds after the start. Confirm that the game retains focus and resolution with no visible widget. The diagnostic checks full-monitor coverage, a stable foreground handle, hidden Aria and a durable deferred synthetic task. A running process alone cannot pass.
3. Alt+Tab directly to the blank ordinary editor, leaving the game open. Keep the editor focused for 15 seconds. Check the actual banner by eye and type in the editor. The observer compares window and keyboard-focus handles locally and reports equality, without recording window titles, keystrokes or process names. It also checks the earlier fullscreen window still belongs to its original process. An intermediate Alt+Tab surface or a game that recreates its window can invalidate this trial. Repeat if ambiguous.
4. Expect one raise, then a quiet interval. The checker exits docking through the pin, compares the work area with its original rectangle, and closes only its synthetic instance. Check normal maximization again. Repeat separately for borderless and exclusive modes, and for taskbar conflicts or another DPI when available. A synthetic fullscreen panel cannot certify an actual game.
5. Verify no replay after acknowledgement with the independent timed check. Also test interrupting a banner before the second sample, locking, changing virtual desktops, switching to a different app, quitting a dock directly, changing its width or side, switching languages and entering Chinese via IME. Check keyboard focus rings, accessible names, high contrast, reduced motion and long titles at 100%, 125%, 150% and 200% where available.

## Evidence limits

The program samples multiple banner points after drawing and again after 1.4 seconds. An explicit dismissal may confirm earlier. These are evidence of presentation, never proof that a person read the alert. Failure retains a pending reminder. Losing the process between display and a durable confirmation can repeat a banner. Confirmed schedules do not replay. Ordinary maximized windows are distinguished from monitor coverage. ABN_FULLSCREENAPP supplies only a transition hint for 1.2 seconds. Foreground geometry and shell signals remain necessary. Generic busy state alone cannot identify a game. The foreground test does not identify a windowed game outside fullscreen. Unusual compositors, shell replacements, secure desktops and games require native testing.

The separate review image uses shared scenes and synthetic tasks in its upper row. Its lower row proposes styling for review. Native controls remain in use for text entry, lists and menus, with custom colors and button drawing in dialogs where supported. The exact proposed panels have not been adopted. Windows supplies some labels and system errors. The technical command interface stays in English. The four original theme and artwork folders are unchanged.
