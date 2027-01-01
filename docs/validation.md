> Historical baseline. See the [V1.x candidate gates](candidate.md) and separate candidate verification archive for current results.

# Validation record

This is a Windows x64 preview built on Debian 13 in a cloud workspace on December 28, 2026, Beijing time. The implementation branch is `feat/aria-widget-mvp`. The verified starting point on public `main` was `cec0a49296ea97aeaaf53bde33586febe843767f`. The separate review record gives the delivered commit and artifact checksums.

## What ran

| Area | Result and limit |
| --- | --- |
| Core | 14 groups with 1,299 assertions passed. Local date and DST tests ran on Linux, including New York gaps and repeated hours, Shanghai midnight and UTC. |
| Composition and recovery | 6 groups with 16,443 assertions passed. Includes all 16,384 slot combinations, accessibility labels, high contrast, pack validation, deferred starts and wake policy. |
| Command executable | 86 invocations of the Linux build of the actual CLI passed. A 16-way revision race produced one winner and 32 concurrent inserts were retained. Corrupt data, duplicate keys and incorrect revisions were rejected. |
| Sanitizers | The Linux suites passed AddressSanitizer and UndefinedBehaviorSanitizer with leak detection disabled. LeakSanitizer could not start under this host's process tracing restrictions. No leak-free claim is made. |
| Static analysis | Cppcheck 2.17.1 reported no warnings in the exhaustive warning, performance and portability pass with the Win64 platform model. |
| Windows artifacts | MinGW-w64 GCC 14.2 POSIX produced AMD64 GUI and console executables. PE inspection checked subsystems, imports, DPI and privilege manifest, dialogs and icon. Deployment and native behavior remain unverified. |
| Weather | The opt-in test contacted the real Open-Meteo geocoder and forecast endpoints over HTTPS with the sample city Reykjavik. Both returned HTTP 200. At 22:04 UTC on December 27 the app parser accepted a 22:00 observation of 3 degrees Celsius, partly cloudy, and round-tripped its cache. Linux supplied the test transport. WinHTTP and Windows location still need an interactive run. |
| Visuals | The common layout and scene code rendered the four presets, empty view, two drag directions, unscheduling, mixed components, edge tab and a start banner. These are offscreen static previews with synthetic data. Inkscape used Liberation fonts and reported toolkit initialization warnings. The PNGs were inspected. Windows GDI+ metrics and antialiasing may differ. |

A Wine compatibility probe failed during initialization and the host could not create a local X display. Windows execution remains unverified. No Windows startup, RAM, CPU, GPU, battery, input latency, game performance or real fullscreen observation was obtained. Use the [interactive checklist](windows-testing.md) on the target PC.

## Reproduce the checks

From a clean source folder on Linux with the packages in the [README](../README.md), run the following.

```sh
make -j4 test
make -j4 WINCXX=x86_64-w64-mingw32-g++-posix WINDRES=x86_64-w64-mingw32-windres windows
make previews
make bench
python3 tools/check_package.py build/windows
```

The preview tool needs Inkscape and Liberation fonts. The static PE check needs the Python `pefile` package. The deterministic tests require no network. To repeat the separate, non-commercial provider check, use `TZ=UTC make weather-live`. It sends a fixed sample city and coarse coordinates, never the application profile. The response changes with the weather and may fail if the service is unavailable. See [weather attribution and terms](../NOTICE.md).

The Linux memory and undefined-behavior pass used this separate output directory.

```sh
ASAN_OPTIONS=detect_leaks=0:halt_on_error=1 UBSAN_OPTIONS=halt_on_error=1:print_stacktrace=1 \
make -j3 OUT=build/sanitize \
  CXXFLAGS="-O1 -g1 -fno-omit-frame-pointer -fno-pie -fsanitize=address,undefined" \
  LDFLAGS="-no-pie -fsanitize=address,undefined" test
```

On a machine with process-tracing support, repeat with leak detection enabled. The static pass used these options.

```sh
cppcheck --check-level=exhaustive --enable=warning,performance,portability --std=c++17 \
  --platform=win64 -D_WIN32 -DUNICODE -D_UNICODE -DNOMINMAX -DSTDMETHODCALLTYPE= \
  -DWINAPI= -DCALLBACK= -Isrc -Ithird_party/json11 --library=windows --quiet src tools/check_windows.cpp
```

## Portable performance sample

These numbers came from a Linux cloud worker reporting an AMD EPYC 7763, using GCC 14.2 with `-O2`. Each scene result is the median time per construction across 21 batches after a discarded warmup. Each batch built 300 scenes with eight synthetic tasks. This covers C++ drawing-command generation only. It excludes painting, font rasterization, the Windows message loop and monitor composition.

| Scene | Ordinary, microseconds | Focus, microseconds | Drag, microseconds |
| --- | ---: | ---: | ---: |
| Orbital Academy | 8.43 | 9.01 | 11.27 |
| Midnight Spells | 14.34 | 12.97 | 12.52 |
| Sugar Studio | 7.31 | 7.58 | 8.21 |
| Silver Bureau | 5.17 | 5.76 | 5.99 |

The six-primitive tucked-tab construction took 0.225 microseconds at the median. This is the cost of constructing a tab when requested. It is not an idle CPU measurement. The portable harness peaked at 2,504 KiB RSS. Parsing and validating a 200-task snapshot took 752 microseconds at the median. Listing and laying out that day took 113 microseconds.

A separate sample launched 51 new Linux CLI processes to read eight tasks with a warm filesystem cache. The median was 2.42 ms and p95 was 9.33 ms including process creation, output and client JSON parsing. Shared worker load affects timing. The shipped Windows check measures a different workload using the real desktop executable.
