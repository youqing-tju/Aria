# Desktop and data design

## Process and rendering

Aria is an x64 C++17 Win32 tool window. A single message loop waits for input, timer deadlines and a change notification on the selected profile. GDI+ draws into a reusable memory bitmap. The app loads images and fonts on demand and frees the cached drawing surface when tucked or hidden on a locked desktop. The small edge tab has its own six-primitive scene.

This keeps startup dependencies small and gives direct access to monitor work areas, the notification area and nonactivating window positioning. Tradeoffs include Windows-specific integration code, custom control accessibility and more responsibility for font metrics and DPI behavior. The Linux harness can exercise layout, rendering commands and state. It cannot establish Windows frame times or resource use.

The shared UI uses 384 by 684 logical units. The header is 154 units high. PNG illustration work is done at build time. Pixel headers are 192 by 77 with nearest-neighbor sampling and two logical units per source pixel. At fractional Windows scaling, pixel columns can differ by a physical pixel. A small work area scales the whole widget down to fit. The date label and all text remain live. Rendering never loads a browser, font file, soundtrack, script plugin or shader compiler.

- The normal time display schedules the next minute boundary. An active visible focus timer requests the next second and invalidates its small region.
- A nearer scheduled task can wake the app sooner. The clock timer is off while tucked or guarded if there is no next start. A far deadline is rechecked within one day.
- Pointer input drives drag frames. A short change animation uses a 16 ms timer for about 260 ms or 360 ms on completion. Idle operation has no frame timer. Reduced motion and high contrast suppress movement. A quiet motion choice suppresses settling effects.
- Dragging a task invalidates the mapped timeline and pool rectangles with padding for shadows and motion. A focus tick invalidates the mapped focus control. Aria registers no foreground or window-geometry hook. On a blocked desktop, a 2.5-second recovery check supplements the session events. This is separate from the optional 15-second file-watch fallback.
- The tray icon gives an alternate way to recover the widget. A session-local mutex covers all profiles. Launching a second copy reveals the first window without activating it or creating the requested folder. Quit the first copy before switching profiles. The CLI can still work on separate profiles.

## Civil time and reminders

A start is a day string and a minute in Beijing time. Five minutes is the only step. The line covers a full day between logical y positions 233 and 523. A task's true pin stays at its time. Overlapping cards move apart while leader lines keep their connection. Re-grabbing a displaced card uses its initial offset to preserve the time until it moves. Wheel or arrow nudges during a drag cover exact five-minute choices on a smaller display.

All civil times in this candidate use Beijing time (fixed UTC+08:00). This includes the clock, CLI default date, picker, history, weather timestamps and reminders. Gregorian calendar arithmetic converts a day and minute to a UTC deadline. UTC epoch seconds remain the basis for elapsed time, delivery and cache age. Changing the operating system zone or the weather city never changes the schedule. The app does not modify the system clock, timezone or environment. Dates and minutes in existing plans keep their displayed values. If a previous build used a different host zone, the corresponding UTC deadlines change. Use a separate profile for evaluation. The chosen day follows Beijing midnight only while following today.

Each task carries one of three internal reminder states.

| State | Behavior |
| --- | --- |
| Armed | A scheduled, open start is eligible. A newly placed time in the current minute can trigger immediately. Earlier historical entries stay quiet. |
| Deferred | An eligible start awaits confirmed presentation. A lock, an active interaction in Aria or a failed visibility check can leave it in this state across restarts. |
| Consumed | No reminder is pending. Completed, unscheduled and already delivered tasks stay quiet. Changing the title does not rearm them. Moving an open task to a future start arms it again. |

At a deadline the app persists eligible starts as deferred before attempting presentation. It checks for an unlocked input desktop, requests a nonactivating raise and forces a repaint. After drawing it checks the visible window, its DWM cloak state and six points across the actual mapped banner. It checks again after 1.4 seconds. Only when the cloak attribute explicitly returns `E_NOTIMPL` does the app substitute a window DC clipping test at each point. Both paths require every point to lie on a monitor and hit the widget. A reported cloak or other query error fails the check. Explicit dismissal can shorten the interval. Failed visibility retries after four seconds. An earlier new deadline or focus tick can still wake the widget during this interval. Only still-deferred IDs with identical revisions are acknowledged under the store lock. A crash before acknowledgement can repeat a displayed reminder. A successful acknowledgement survives restart. See the [candidate protocol](candidate.md) for native validation.

A normal resume or relaunch catches up newly discovered starts no more than twelve hours old. A reminder already deferred by an interaction stays pending beyond that window. A time change recalculates all local deadlines. Completed, deleted or moved starts are removed from the active banner. Reopening an already due task does not repeat its reminder.

The widget uses the same start policy for ordinary, maximized and fullscreen applications. There is no game identification, foreground size comparison, shell presentation-state query or fullscreen transition delay. A locked or disconnected session and an inaccessible or secure desktop still block presentation. Exclusive display modes can prevent Windows from compositing a normal topmost window. The checks cannot establish that a player saw the banner. Aria never changes a game setting or injects an overlay.

When due, the window expands from either edge and raises with `SWP_NOACTIVATE`. About eight seconds after confirmation it returns to the selected stacking mode, leaving the day visible. Several starts share the same raise. Selecting a grouped banner opens a list of the affected starts. No native toast, sound, global hotkey or duplicated alert channel is used.

## Storage and future integration

The desktop and command process link the same model, time resolver, serializer and store. In the profile, `plan.json` carries the tasks, active focus start and saved sessions. `preferences.json` carries display anchoring, language, companion, reduced motion and optional weather state. Its legacy theme is the fallback until the first layout change. `layout.json` and `layout.lock` coordinate the global theme, component geometry and local overrides independently of plan data. See the [format and migration rules](component-editor.md). `plan.lock` coordinates plan reads and read-modify-write operations. Users and local assistants should use [the command protocol](commands.md) for edits.

The store acquires a cross-process lock with bounded retries, decodes the current version, checks the expected task revision, validates the resulting plan and writes a unique temporary sibling. It flushes the file before replacing the snapshot. Windows uses `LockFileEx`, `FlushFileBuffers` and a same-directory `MoveFileExW` replacement. Linux tests use flock, fsync and rename. Use a local filesystem. Cloud-synced folders, concurrent copies and network drives have different locking and durability behavior.

A schema mismatch, duplicate ID, invalid record or malformed snapshot fails closed. Back up damaged data before repair. Unreadable preferences cause an in-memory fallback with saving disabled to preserve the original. The current version caps the snapshot at 32 MiB, 20,000 tasks and 50,000 saved focus sessions. It performs a whole-snapshot read and write on mutations. It does not rewrite the file on idle ticks. Keep private backups before approaching those limits.

Focus is opt-in. Start persists a wall-clock timestamp. Stop records an interval with nonnegative length even if the clock moves backward. Wall-clock changes, sleep and time spent away affect elapsed duration. A running interval survives closing the widget. History and task titles remain local.

`Plan` and `Change` contain semantic operations. `Store` owns persistence and the desktop observes changes at its own boundary. A future sync adapter could validate incoming changes against those same operations and provide its own conflict policy. Local revision numbers alone cannot merge offline multi-device edits. No cloud service, authentication model or background synchronization is implemented here.

## Weather boundary

Weather starts disabled. Manual city input sends that name to Open-Meteo and uses its first match. Confirm the displayed city and country. Windows location requires a separate affirmative dialog followed by [the OS permission request](https://learn.microsoft.com/en-us/uwp/api/windows.devices.geolocation.geolocator.requestaccessasync). A single fix is requested only after access is granted. Permission and fix waits are bounded at 60 and 15 seconds respectively. Only then does the widget round latitude and longitude to tenths of a degree for storage and forecast use. No movement subscription or location history is created. A user who moves can request a new fix or enter a city.

WinHTTP runs off the UI thread against the two fixed HTTPS origins for forecast and geocoding. The code disables redirects, cookies and HTTP authentication, limits each response to 128 KiB and sets timeouts. Canceling a request invalidates the worker's result. An in-progress synchronous call can finish within its timeout. No canceled generation can update preferences or the screen.

Normal successful refreshes are at least 30 minutes apart, automatic failure retries at least 15 minutes apart and manual refreshes at least one minute apart for the same cache. The refresh check runs with the normal visible clock. Hiding or tucking cancels pending work. Offline status preserves the last valid observation. The menu shows the observation and last successful update times. Readings more than 90 minutes old or over 15 minutes into the future are rejected. The app never substitutes sample weather.

Turning weather off clears the local city, rounded coordinates, reading and cache timestamps. This cannot erase requests already received by a provider. See the [provider notices](../NOTICE.md).
