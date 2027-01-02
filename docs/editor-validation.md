# Component editor verification

## Fractional canvas edges

On 2027-01-02 UTC, the [reminder build](https://github.com/youqing-tju/Aria/commit/7af14d1789aeae37c976b5d27910ce69f38e35e9) reproduced two related failures. At 120 DPI the editor changed a clock's fixed left edge from 62.4000015259 to 62.3999938965 when its right edge reached the canvas. The CLI rejected a valid box with x 62.4 and width 321.6. Subtracting the rounded width from 384 produced a smaller origin. The shared bounds check now compares the far edge at the canvas's floating-point precision. A saturated drag solves directly for the changing coordinate. This preserves the stored anchor and avoids an extra revision on repeated release.

| Check after the fix | Result |
| --- | --- |
| Portable and sanitized suites | Each passed 151,420 assertions (87,732 core, 16,476 component and 47,212 editor), the recovery executable and 173 CLI invocations. The Win64 Cppcheck pass produced no diagnostics. |
| Geometry | The checked-in tests cover the 100%, 125%, 150%, 175% and 200% coordinate conversions, all 17 component keys, repeated moves and resizes, the eight handles and exact fixed origins. A separate 250,000-box stress run observed no anchor changes, undershoots, repeat drift or overflow when expanding southeast and moving to the lower right. |
| CLI | Setting `62.4,25.2,321.6,658.8` reached both edges. Save, export, import and identical update preserved the layout and revision. Increasing either dimension by 0.01 returned code 2. The PE CLI also rejected a stale write with code 3 and kept the same layout file bytes after all rejections. |
| Windows cross-build | AMD64 PE inspection passed. Aria.exe was 1,543,168 bytes with SHA-256 `eea3ae62070d1f0edd0dec3cade52d2148b297b080a129db008670219dc681f4`. |
| Wine 10 | `--editor` passed at both 96 and 120 DPI. A second drag beyond the edge kept revision 2. Undo, Redo, cancellation, CLI conflict handling, normal task drops, import and restart passed. The 120 DPI quick and single-display checks passed. Cross-display motion was skipped. |
| Separate pointer trial | A real 480 × 855 Wine window received X11 pointer and keyboard input. The clock origin stayed exactly equal before and after resizing. Move, resize, repeat release, Undo, Redo and exit produced revisions 1, 2, 2, 3, 4 and 4. |
| Compatibility | With the C++ adapter rebuilt, all 1,677 host and 177 Wine helper invocations passed. All three helpers retained matching preset output and six shared-renderer scenes. Earlier performance samples belong to the revisions stated in their respective reports. |

### Native acceptance still required

1. Use an isolated profile on Windows 10 or 11. At 125%, run `Diagnostics\AriaCheck.exe --editor`. Confirm that the second edge release keeps revision 2. Repeat at 100%, 150%, 175% and 200%, then move between monitors at different scales.
2. Press F2, disable snapping with G and move the clock from logical (72, 30) to (122, 50). Save the box from `ariactl layout show`. Drag its lower-right handle past the right edge. The stored x and y must remain identical. Drag the right handle outward a second time, check for no new revision, undo and redo, then restart and try a normal task drop.
3. Under [the same CLI profile](component-editor.md#people-and-assistants), test the fractional coordinates above and a Unicode export path. Run `--dock` in Explorer and verify work-area reservation and restoration. The earlier Wine AppBar check failed. Follow the [at-start reminder checks](reminder-validation.md) separately in actual games with visual and input observations.

## Earlier editor measurements

The following comparison covers the V1.x [editor](component-editor.md) through [9822c5f](https://github.com/youqing-tju/Aria/commit/9822c5fc06a7d59f2095af99172667dc04cc9171) on 2027-01-01 UTC. The comparison source was [b3d062f](https://github.com/youqing-tju/Aria/commit/b3d062f08e2d7aac6f368ec3551a2eeddbfef243), the eight-component editor on the same branch. All profiles and tasks were synthetic. These results cover one Linux worker and an isolated Wine desktop. Native Windows and game acceptance remain open.

For the subsequent at-start policy and new deadline tests, see [reminder verification](reminder-validation.md).

### Results

| Check | Observation |
| --- | --- |
| Portable tests | 87,732 core, 16,472 component and 42,092 editor assertions passed. The separate recovery executable passed. |
| Editor | Tested all 17 keys, eight handles, fixed opposite edges, canvas bounds, guides, selection, toolbar targets, cancellation, history limits, format 1 migration, pager attachment, both languages, slot inheritance, independent motion and all 288 five-minute targets. |
| CLI and storage | 165 calls passed. One of 16 competing layout writers won. A separate 16-way task race had one winner. All 32 independent inserts survived. A stale drag, stale Undo and an equal-revision snapshot replacement could not overwrite the winner. |
| Sanitizers and analysis | The Linux suites passed with ASan, leak detection and UBSan. Cppcheck 2.17.1 exited successfully with no diagnostics in the Win64 pass below. |
| Shared scene | Importing the exported pool-first preset reproduced six byte-identical SVGs across normal, editing and precision-lens states in English and Chinese. The desktop and preview build the same scene. Inkscape and GDI+ can rasterize the scene differently. |
| Optional language comparison | [C++, Blood and Grace](https://github.com/youqing-tju/Aria/tree/a12aab933b0d90e6392401b7919773308cbabc1f/experiments/language-spike) passed 1,677 Linux and 177 Wine console invocations. Each helper produced the same imported layout and six scenes through the real CLI. No helper is part of the widget. |
| Windows cross-build | AMD64 MinGW-w64 GCC 14 POSIX built the GUI, CLI and diagnostic. PE checks passed for imports, resources, privilege and DPI manifests, shipped files and profile exclusion. Aria.exe grew from 1,499,136 to 1,545,216 bytes (+3.07%) with the same direct DLL imports. |
| Wine 10, 1440 × 1024, 96 DPI | The packaged `--quick`, `--editor` and single-display `--displays` checks passed. Cross-display transition was skipped. The check used Win32 messages, accessibility and real processes. The quick run observed 874 ms to a responsive window in one warm Wine session. |
| Reminder limitation at this revision | The old `--fullscreen` check **failed**. It observed suppression and a later raise, then could not find the grouped banner. A separate visible-window probe returned `E_NOTIMPL` for `DWMWA_CLOAKED`. The old suppression behavior also conflicts with the intended at-start reminder policy. Neither the suppression step nor this failed trial qualifies as reminder acceptance. |

The packaged editor check entered with F2, dragged the clock, resized beyond the canvas, checked Undo, Redo and capture cancellation, competed with a Windows CLI write, imported a layout with the pool above the timeline, resumed scheduling and restarted. An earlier development build was also exercised with X11 mouse and keyboard input for the Chinese menus, Save As and Open dialogs, Shift bypass, toolbar relocation, focus history, pin, tuck and a 12:05 lens drop. Repeat these on a native desktop, including IME, real pointer capture and keyboard focus.

## Performance sample

The host was a shared Debian 13 Intel Xeon Platinum 8573C guest. The table gives microseconds per operation. Each program ran five times in alternating order on CPU 3. Each cell is the median of the five run medians. Each run discarded one warmup and measured 21 batch means. Ordinary scenes used eight tasks and 300 constructions per batch.

| Operation | Eight components | Seventeen components |
| --- | ---: | ---: |
| Academy scene | 11.628 | 11.375 |
| Magic scene | 16.719 | 18.293 |
| Clay scene | 8.469 | 8.931 |
| Silver scene | 5.997 | 6.215 |
| Tucked tab | 0.139 | 0.157 |
| Pool-first normal / editing | — | 14.283 / 16.941 |
| Move / resize with snap | — | 0.511 / 0.247 |
| Layout preset decode | — | 30.362 |

Magic incurred the largest ordinary-scene increase, about 1.57 µs per construction. These times exclude rasterization, presentation, IPC and game frames. No editor loop runs when idle. Pointer movement updates a draft and saves on release. A separate host CLI sample of 51 warm-cache list commands took 5.951 ms at the median and 8.759 ms at p95, including process startup and client JSON parsing.

An additional Wine run sampled each state for 18 seconds after one second of settling, with four unscheduled tasks. Linux process clocks and `smaps_rollup` measured only Aria.exe. CPU is relative to one logical core. RSS includes shared pages. The X server, Wine server and compositor are excluded.

| Build | State | CPU ms | CPU % | RSS KiB |
| --- | --- | ---: | ---: | ---: |
| baseline | idle | 0.000 | 0.0000 | 32,156 |
| baseline | focus | 114.440 | 0.6358 | 32,160 |
| baseline | tucked | 0.000 | 0.0000 | 30,152 |
| editor | idle | 0.000 | 0.0000 | 36,072 |
| editor | focus | 272.302 | 1.5128 | 36,076 |
| editor | editing idle | 59.528 | 0.3307 | 36,320 |
| editor | after edit | 0.000 | 0.0000 | 36,320 |
| editor | tucked | 0.000 | 0.0000 | 34,200 |

Zero means no increment was observed in that interval. The samples span different clock boundaries. In another pair of idle samples both builds used 32,100 KiB, and their focus samples reached 1.69% and 1.66%. This variation limits comparisons. The Wine diagnostic reported zeros for private commit, handle counts and GDI objects, so those counters remain unavailable. The portable benchmark's peak RSS also includes the launching harness and is excluded.

## Reproduction

Use the toolchain and fonts in the [build guide](../README.md). Run these commands from a clean source checkout. Run the benchmark at both source revisions on the same worker.

```sh
make -j4 test windows build/bench build/preview
python3 tools/check_package.py build/windows
taskset -c 3 build/bench
python3 tools/bench_cli.py build/ariactl
make previews
ASAN_OPTIONS=detect_leaks=1:halt_on_error=1 UBSAN_OPTIONS=halt_on_error=1:print_stacktrace=1 \
  make -j2 OUT=build/sanitize \
  CXXFLAGS="-O1 -g1 -fno-omit-frame-pointer -fno-pie -fsanitize=address,undefined" \
  LDFLAGS="-no-pie -fsanitize=address,undefined" test
cppcheck --check-level=exhaustive --enable=warning,performance,portability --std=c++17 \
  --platform=win64 -D_WIN32 -DUNICODE -D_UNICODE -DNOMINMAX -DSTDMETHODCALLTYPE= \
  -DWINAPI= -DCALLBACK= -Isrc -Ithird_party/json11 --library=windows --error-exitcode=1 \
  --quiet src tools/check_windows.cpp
```

Run the [Windows checks](windows-testing.md) separately on real hardware. Outstanding areas include multiple displays, 100–200% DPI, AppBar reservations, clipping and corners, Narrator, system reduced motion, sleep and lock recovery, stable reminders during fullscreen activity, CPU and GPU wakeups and controlled frame-time comparisons in borderless and exclusive modes.
