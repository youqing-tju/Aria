# Component editor verification

This record covers the V1.x [editor](component-editor.md) through [9822c5f](https://github.com/youqing-tju/Aria/commit/9822c5fc06a7d59f2095af99172667dc04cc9171) on 2027-01-01 UTC. The comparison source was [b3d062f](https://github.com/youqing-tju/Aria/commit/b3d062f08e2d7aac6f368ec3551a2eeddbfef243), the eight-component editor on the same branch. All profiles and tasks were synthetic. These results cover one Linux worker and an isolated Wine desktop. Native Windows and game acceptance remain open.

For the subsequent at-start policy and new deadline tests, see [reminder verification](reminder-validation.md).

## Results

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
