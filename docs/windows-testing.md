# Windows acceptance

Use an interactive Windows 10 or 11 x64 desktop. Quit other Aria windows first. Only one widget can run in a session across all profiles. Extract the complete preview folder. Keep your real schedule closed during checks and use the isolated profile below. The executable is unsigned. Use a machine on which local policy permits the preview. Run as a normal user.

Follow the [candidate verification protocol](candidate.md) for timed, fullscreen, attended return, display and docking trials.

## Optional executable check

Open PowerShell in the extracted folder, leave fullscreen and presentation mode, and keep the pointer away from the test widget. Run one command at a time.

```powershell
.\Diagnostics\AriaCheck.exe --quick
.\Diagnostics\AriaCheck.exe --editor
.\Diagnostics\AriaCheck.exe --measure | Tee-Object -FilePath .\aria-measurement.txt
```

The checker creates a new temporary profile. It starts the actual adjacent `Aria.exe`, invokes `ariactl.exe` and reads the widget's exposed accessibility controls. It checks that an added item appears, toggles its completion before scheduling, starts and stops focus, drags the checked sample, tucks the widget, requests a reveal by launching the same profile again and verifies persistence on restart. The synthetic task is already complete when dragged, so it should produce no reminder. The checker sends pointer messages only to its own test window. It does not move the global pointer or change the OS clock. It cleans up the known temporary files on normal exit.

The dedicated `--editor` run opens the widget with F2 and checks the accessibility tree. It drags the clock, resizes beyond the canvas, invokes Undo and Redo, cancels a draft, writes from the CLI during capture, and imports a preset that swaps pool and timeline. It verifies a normal task drop after leaving edit mode and a fresh process restart. These are targeted window messages and accessibility actions. Also test actual pointer capture, menus and keyboard input using the [manual checks](component-editor.md#native-acceptance).

The quick run uses short sampling intervals for a functional smoke test. The measurement run samples idle, active focus and tucked states for 30 seconds each. The drag sample sends 240 moves spaced by at least 16 ms and includes a short settling interval. It reports startup through a visible, responsive window, process CPU time divided by wall time as a percentage of one core, working set, private commit, handle count and GDI objects. CPU counters can round short runs to zero. The drag sample is a controlled message workload. Measure interactive latency separately.

For comparable results, record Windows version, CPU, RAM, display scale, refresh rate, power mode, theme, antivirus activity and whether the files were already cached. Run five times, record the first run separately, then report the median and range. Use Task Manager, Process Explorer or Windows Performance Recorder to inspect long idle periods, sustained drags, repeated theme switching and fullscreen state. Record the timestamp of each state change. Check that memory and handle counts settle after repeated cycles. Do not report a game's frame-rate impact without a controlled baseline and repeated measurements on that machine.

A failure returns a nonzero exit code and a short message. If the check was interrupted, close its test widget before removing any remaining `AriaCheck-{GUID}` folder in the temporary directory. The checker never closes the default profile.

## Start a separate manual profile

```powershell
$p = Join-Path $env:TEMP ("AriaReview-" + [guid]::NewGuid())
Start-Process .\Aria.exe -ArgumentList ('--data-dir "' + $p + '"')
.\ariactl.exe --data-dir $p list
```

Keep this PowerShell window open for the commands below. Use the same `$p` throughout.

### Desktop, timeline and editing

1. Confirm the initial view shows the local clock, Set weather, Focus, one plain line with no hour labels and an empty pool. There should be one notification-area icon. No network or location permission prompt should appear.
2. Add a task with just a title. Drag from the title toward the line, pass across both sides and move from the top to the bottom. Check the live label switches sides, stays on five-minute boundaries and reaches 00:00 and 23:55. Try a wheel notch or arrow key during the drag. Press Escape and confirm no change.
3. Drop on the line. Re-grab and reschedule. Complete the task and confirm the mark changed while the time remained. Return it to the pool, reopen it and edit the title. Confirm Cancel leaves everything unchanged. Use Delete and decline the confirmation once, then confirm.
4. Create several tasks at the same time, including eight at 23:55 on a future date. Verify non-overlapping rows, stable labels, wheel paging and a reachable second page. Check a fifth unscheduled task as well.
5. Use the date, Left, Right and Home to navigate. Enter an invalid date, a non-five-minute time and a daylight-saving gap where available. Expect a precise validation error without losing the open draft.
6. Drag the clock between monitors, including a monitor to the left of the primary. Test 100%, 125%, 150% and 200% scaling, different taskbar positions, a small work area, display removal, restoration and a restart. Confirm the widget stays inside the work area after release. Pull about 22 logical pixels past a side edge on the current monitor. Check that a small tab replaces the large window and can restore it. Test the tray icon too.
7. Navigate controls with Tab, Shift+Tab, Enter, Space and F10. Try Narrator or Inspect on the task text, checkbox and focus button. Confirm names, checked and focused states, and that a visible banner has no hidden focus buttons in the tab sequence. Toggle Windows high contrast, system animation settings and Aria's Reduce motion.

### Shared edits and conflicts

```powershell
$a = (.\ariactl.exe --data-dir $p add --title "Sketch a bridge" | ConvertFrom-Json).task
.\ariactl.exe --data-dir $p edit $a.id --rev $a.revision --title "Sketch the west bridge"
.\ariactl.exe --data-dir $p edit $a.id --rev $a.revision --done true
$LASTEXITCODE
.\ariactl.exe --data-dir $p get $a.id
```

The first edit must reach the current day in the running UI. The stale second edit should return 3 and leave the newer title open. Next, keep the task's edit dialog open, fetch the latest revision and change the task with the CLI. Attempt to save a different change from the dialog. Expect a conflict. Copy any draft text you need, close the editor and reopen the task to review the new version.

Start focus from the widget. Use `focus status` on the CLI, wait a few seconds, tuck the widget, reveal it and stop focus through `focus stop`. Confirm the displayed elapsed duration and persisted history match. Repeat across a quit, relaunch and overnight interval if practical.

### Timed reveal during fullscreen use

Run this sample block afresh before each timed trial. It chooses a five-minute boundary roughly two to seven minutes away, including the next calendar day if necessary.

```powershell
$slot = (Get-Date).AddMinutes(7)
$slot = $slot.AddMinutes(-($slot.Minute % 5))
$day = $slot.ToString("yyyy-MM-dd", [Globalization.CultureInfo]::InvariantCulture)
$at = $slot.ToString("HH:mm", [Globalization.CultureInfo]::InvariantCulture)
$a = (.\ariactl.exe --data-dir $p add --title "Open the sketchbook" --day $day --at $at | ConvertFrom-Json).task
$b = (.\ariactl.exe --data-dir $p add --title "Set out pencils" --day $day --at $at | ConvertFrom-Json).task
"$day $at"
```

1. **Ordinary desktop.** Tuck the widget. Type in a text editor across the deadline. Expect one reveal and one grouped banner. Keystrokes must remain with the editor. After about eight seconds another window should be able to cover Aria. It must not alert again after a relaunch. Repeat and click the banner to select another task in the group.
2. **Borderless fullscreen.** Tuck before the deadline, then put a browser in F11 fullscreen on the same display. Expect a readable grouped banner at the scheduled time. Keep typing or moving the pointer in the original application. Expect no activation, capture change or sound. Leaving fullscreen should produce no replay. Repeat with the target game in its actual borderless and exclusive modes. Try a different monitor too. Record whether the banner was actually visible over each application. Browser behavior alone cannot verify a game.
3. **Changes while pending.** Before the deadline, complete one task and move the other into the pool using `edit ID --rev N --done true` and `edit ID --rev N --at none`. Expect no reminder. Repeat with one deletion and a later reschedule. Only the new start should appear. For a deferred case, hold an Aria dialog open and change the task from the CLI.
4. **Sleep and restart.** Suspend across an eligible start, then resume and unlock. Expect one catch-up. A later restart should be quiet. Check an ordinary start older than twelve hours and one already deferred during an interaction, which have different expiry rules. Test near midnight when possible. Do not change the time on a production machine.
5. **During an edit.** Keep an edit dialog open over the deadline. The draft should remain intact. Close the dialog and verify the start appears once unless the edit canceled or moved it.

### Weather, artwork and privacy

- Select a test city such as Reykjavik. Check the country match, whole-degree reading and observed and updated times. Try a second immediate refresh and check the rate limit. Disconnect after a valid observation and retry after a minute. The previous reading should be marked offline. Reconnect and refresh after the retry interval.
- Choose Use Windows location once, decline the app prompt and confirm no request is made. Test Windows denial, manual city fallback and a permitted one-shot fix separately. Inspect only the disposable preferences file. Coordinates should be rounded to tenths of a degree. Turn off and forget location, then check the cache is gone. The app should never ask on startup.
- Try all four presets and the [example manifest](themes.md). Check the mark on a completed task as you change completion style. Swap only buttons and then only motion. Confirm task IDs, revisions and starts stay unchanged. Try the four local portrait files, then replace one with an invalid file in the disposable profile and restart to confirm fallback.

Record any unexpected behavior with the Windows version, monitor layout, scale, exact steps, selected theme and test profile state. Use synthetic titles and avoid sharing locations or personal schedules. Quit the test widget when finished.
