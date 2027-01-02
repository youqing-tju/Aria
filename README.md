# Aria

Aria is a small Windows desktop widget for one day at a time. Put something in the pool, pull it onto the line when you know its start, and tuck the window against an edge when you want your screen back.

## V1.x candidate

Start with the [isolated launch and native acceptance steps](docs/candidate.md). Pause a drag to magnify its local time. Use the header pin or the Window and Language menus. The candidate preserves the original version resource and bundled artwork.

## Run the Windows preview

1. Extract the entire Windows x64 archive into a folder you can keep. Keep `assets` and `themes` beside `Aria.exe`.
2. Open **Aria.exe** on a Windows 10 or 11 x64 desktop. A second launch reveals the existing window across all profiles in the same Windows session. Quit it first to switch data folders. The preview is unsigned. No installer, account, administrator privileges, browser engine or separate compiler runtime is required.
3. Select **+ Task** and type a title. Save it with a blank start time. Drag the new bubble toward the line and release when the time looks right.
4. Drag the clock or an empty part of the illustrated header to move Aria. Pull it past a side edge or use the arrow button to tuck it. Click the small tab, the notification-area icon or launch the app again to bring it back.

This is a cross-built preview. Native desktop behavior still needs a Windows run. The [Windows acceptance guide](docs/windows-testing.md) includes an isolated check and a manual checklist.

## One day at a time

| To do this | Use this control |
| --- | --- |
| Pick a time | Drag vertically on the timeline. A live label moves to the other side of the pointer. The range runs from 00:00 through 23:55. The wheel or Up and Down while dragging nudge by five minutes. |
| Change a time | Drag an existing card. Move it into the task pool to clear the time. Escape or release outside the target to cancel. |
| Finish a task | Use its left mark. The existing start stays on the timeline. Completing an unscheduled item leaves it in the pool. |
| Edit or delete | Click the title to edit its text, day, start or status. Right-click for other actions. Deletion asks first. |
| Change days | Use the arrows, click the date to jump, or press Home to follow today. The day label shows the year outside the current year. |
| See a busy day | Page numbers appear when more than seven timed tasks or four pool tasks need room. Use the page button or wheel over that area. |
| Focus on your own terms | Click Focus to start. Click the elapsed time to stop. The clock button beside it opens saved sessions. The timer counts elapsed wall time, including sleep and time away from the app. |
| Choose a look | Open the three-dot menu, then Theme. Use Mix components for individual changes. Click the academy companion to change it. |
| Rearrange the widget | Press F2 or choose Edit layout. Drag a component or one of its eight handles. Right-click for appearance and alignment. Choose Done to resume scheduling. See the [editor guide](docs/component-editor.md). |
| Turn on weather | Click Set weather. Enter a city or explicitly allow a one-time Windows location reading. The weather menu shows the matched location and timestamps. |
| Quit | Use the main menu or right-click the tray icon and choose Quit Aria. Closing stops live reminders. Tucking keeps them active. |

This candidate uses Beijing time (UTC+08:00) for the clock, dates, reminders and CLI. Existing saved wall times stay the same. Their absolute deadlines can change if you used a different OS time zone before.

A scheduled start can bring Aria out briefly without taking keyboard focus. Starts that occur together share a banner. Select it to see the group. Aria attempts the same nonactivating reminder at the start time during fullscreen use. Games with exclusive presentation may prevent other windows from appearing. See [timing and recovery](docs/architecture.md) for sleep, timezone and restart rules.

With Aria focused, use Tab or Shift+Tab to reach a control, Enter or Space to use it, and Delete on a task to request removal. Left and Right move between days. Ctrl+N adds a task, Ctrl+F toggles focus, Ctrl+H opens history, Ctrl+T tucks the widget and F10 opens the menu. Windows high contrast and reduced motion are respected. You can also turn on Reduce motion in Aria.

## For people and local assistants

The widget and `ariactl.exe` share a local plan and a separately revisioned layout. Use `ariactl layout show` to inspect the complete layout and `layout set` to patch a single component. A file-change notification refreshes the running widget after an accepted command. Both programs default to `%LOCALAPPDATA%\Aria`. Use the same explicit `--data-dir PATH` on both for a separate profile.

Try a disposable profile in PowerShell from the extracted folder.

```powershell
$demo = Join-Path $env:TEMP ("AriaDemo-" + [guid]::NewGuid())
Start-Process .\Aria.exe -ArgumentList ('--data-dir "' + $demo + '"')
$reply = .\ariactl.exe --data-dir $demo add --title "Return library books" | ConvertFrom-Json
$task = $reply.task
.\ariactl.exe --data-dir $demo edit $task.id --rev $task.revision --at 14:35
.\ariactl.exe --data-dir $demo list
```

Read the [command contract](docs/commands.md) before integrating an agent. Use task IDs and expected revisions for edits. No background agent, network sync or listening port is installed.

## Four starting points

- **Orbital Academy** opens on turquoise skies, a pale observatory and a choice of four original pixel companions.
- **Midnight Spells** brings a candlelit reading desk, scrolls and a small wax seal.
- **Sugar Studio** pairs a clay kitten and tabletop toys with soft bubbles that flex as you move them.
- **Silver Bureau** uses a moonlit city, engraved controls, case files and a closed stamp.

The [theme guide](docs/themes.md) describes seven independent slots and a local companion pack. Only original, non-franchise artwork is included in this tree and the Windows archive.

## Build the executables

On Windows, open the [MSYS2 UCRT64 shell](https://www.msys2.org/docs/environments/) in the source root. Use its [64-bit GCC package](https://packages.msys2.org/packages/mingw-w64-ucrt-x86_64-gcc).

```sh
pacman -S --needed make mingw-w64-ucrt-x86_64-gcc
make -j4 WINCXX=g++ WINDRES=windres windows
./build/windows/Aria.exe
```

On Debian 13, use GNU Make, G++, Python 3, timezone data and the MinGW-w64 POSIX cross-compiler. The checked-in art is ready to use. Node and Inkscape are optional development tools.

```sh
sudo apt-get install make g++ python3 tzdata g++-mingw-w64-x86-64-posix binutils-mingw-w64-x86-64
make -j4 test
make -j4 WINCXX=x86_64-w64-mingw32-g++-posix WINDRES=x86_64-w64-mingw32-windres windows
```

Copy all of `build/windows` to a Windows x64 machine. `make previews` runs the shared scene code through a static SVG backend and Inkscape, with synthetic examples. `make bench` measures portable components on Linux. Only the separate `make weather-live` check contacts Open-Meteo. See [validation](docs/validation.md) for evidence and limits.

## Privacy and licensing

Tasks, focus records and preferences are ordinary local files. Keep the profile private. The only application network feature is optional weather. It starts off and uses the free Open-Meteo service for non-commercial use. The provider receives a city query or rounded coordinates when enabled. Turn off and forget location clears the local weather state.

Aria retains the repository's [MIT license](LICENSE). See [notices](NOTICE.md) for component licenses, attribution, weather service terms and artwork boundaries.
