# Task pool layout experiment

This optional Linux experiment runs the same task-pool gesture and style inputs through the production C++ controller, Blood and Grace. It does not change the widget, install a plugin, load a profile or add a release dependency. All three programs calculate geometry and style identifiers on the CPU. No program in this directory draws a window.

## Contract

Arguments are 13 decimal integers in this order.

```text
x y width height grip dx dy globalCards localPreset localCards globalMotion localMotion count
```

A unit here is one tenth of a logical canvas unit. The canvas is 3840 × 6840, the minimum pool size is 1656 × 567 and the input rectangle must fit. Grip 0 moves. Grips 1–8 are NW, N, NE, E, SE, S, SW and W. The far edge stays fixed on resize. This matches the editor with snapping bypassed. Use style IDs 0–3 in the order academy, magic, clay, silver. Only local values can be -1 for inheritance. A local card override wins over a preset, which wins over the global card slot. Motion ignores visual presets.

With count 1 the output is the new x, y, width, height, effective card and motion IDs, then a checksum. Invalid inputs exit 2. Repeated trials use the same initial box with grip `(grip+i)%9`, dx increased by `i%997` and dy decreased by `i%761`, starting at i=0. Count is bounded to 1–10,000,000. Each result contributes `x+3*y+5*w+7*h+11*cards+13*motion` to the checksum. Coordinates on stdout are from the final trial.

```sh
build/language-spike/blood-pool 80 5480 3680 1260 7 -31 1000 0 2 -1 0 2 1
# 49 5480 3711 1360 2 2 44612
```

## Pinned toolchains

The sources and MIT licenses were inspected at [Blood v0.0.30](https://github.com/anomalyco/blood/tree/c28f09053cb2fdabfd3bd6ee6aa8222ad3614309), [Grace v0.5.7](https://github.com/egoist/grace/tree/3de8c967bdedee9e7d07e796dac7b4cb516401de) and [bloodcn](https://github.com/dazacode/bloodcn/tree/61e18c43eec5372071c5197008e61724f54c890c). No third-party source, compiler or artwork is vendored. The following optional commands verify the Linux x86-64 release archives before extracting them into an isolated directory. Run from the Aria repository root in a disposable shell. The build itself uses offline Blood mode.

```sh
set -eu
tools=$(mktemp -d)
mkdir -p "$tools/blood" "$tools/grace" "$tools/home"
(
  cd "$tools"
  curl -fL https://github.com/anomalyco/blood/releases/download/v0.0.30/blood-0.0.30-linux-x86_64.tar.gz -o blood.tar.gz
  curl -fL https://github.com/egoist/grace/releases/download/v0.5.7/grace-v0.5.7-x86_64-unknown-linux-gnu.tar.gz -o grace.tar.gz
  echo '634709a5df3dcea0b6922ad6d48c426cfe92987f1457c4a13e678ab4915cf1ab  blood.tar.gz' | sha256sum -c -
  echo '45b3cfdea3e1da1ac1ec69416be135b0c3fa2e3656233b02ae2d1cc731a03b36  grace.tar.gz' | sha256sum -c -
  tar -xzf blood.tar.gz -C blood
  tar -xzf grace.tar.gz -C grace
)
export HOME="$tools/home" PATH="$tools/blood:$tools/grace:/usr/lib/llvm-19/bin:$PATH"
export BLOOD_OFFLINE=1 BLOOD_CC=clang-19
python3 experiments/language-spike/build.py
python3 experiments/language-spike/compare.py --bench
```

Prerequisites used here were Debian 13, GCC 14.2, Clang and LLD 19.1.7, and Python 3.12. The optional `build.py --windows` also needs x86-64 MinGW-w64 GCC/G++ with UCRT import libraries, and LLVM's `lld-link`. Set `WINCC` and `WINCXX` if the POSIX compiler driver names differ. The stock Blood MSVC link lacked Microsoft SDK import libraries on this host. The script uses Blood's Windows LLVM IR, retargets object emission to MinGW, then links the objects and generated resource with LLD and the MinGW startup files. This route is experimental and specific to the console example. Grace directly targets windows-x64. The Windows C++ adapter uses static linking and LTO.

For an optional PE smoke test, use a disposable, initialized Wine prefix. Keep that prefix running during the test so each console launch does not have to boot it again.

```sh
python3 experiments/language-spike/build.py --windows
export WINEPREFIX="$tools/wine" WINEARCH=win64 WINEDEBUG=-all
wineserver -p300
wineboot --init
python3 experiments/language-spike/compare.py --wine wine64
```

## End-to-end check

After building the helpers, run the following commands from the repository root.

```sh
make build/ariactl build/preview
python3 experiments/language-spike/integration.py
```

The [integration check](integration.py) creates three temporary profiles. It reads the pool geometry and slots, invokes each helper for a move and a south-edge resize, checks the returned style IDs, and submits the proposed boxes via the revisioned CLI. It retries a deliberately stale change after each step and checks that the winner survives. All three completed layouts matched the full sample preset, including the attached pager. Each generated six byte-identical SVGs against the shared scene fixture in English and Chinese, covering normal, editing and precision-lens states. This check never launches the desktop or reads a real profile.

## Measurements on 2027-01-01

The Linux host was a shared Intel Xeon Platinum 8573C guest with a four-CPU quota and 16 GiB limit. The comparison process and its children ran on one logical CPU (`taskset -c 3`). Measurements include scheduler variation. All rows use the same input and stdout contract.

| Implementation | Linux bytes | PE x64 bytes | Startup median / p95 ms | Startup CPU ms | Burst wall / CPU ms | Sampled VmHWM KiB |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Aria C++ adapter | 23,016 | 208,896 | 4.883 / 6.637 | 3.383 | 452.928 / 450.065 | 1,568 |
| Blood 0.0.30 | 138,456 | 156,160 | 3.262 / 5.643 | 1.594 | 72.135 / 70.462 | 832 |
| Grace 0.5.7 | 26,712 | 29,184 | 1.491 / 3.021 | 0.160 | 330.014 / 329.130 | 76 |

- [compare.py](compare.py) uses an independent rectangle-edge oracle. Per implementation, 542 valid vectors and 17 rejection cases passed on Linux. That covers nine grips, movement beyond edges, zero deltas, minimum sizes, style precedence, out-of-range style IDs and batched checksums. The smaller Wine run passed 42 valid and 17 invalid vectors per Windows console. Totals were 1,677 and 177 process launches respectively.
- Startup includes warm-cache process creation, parsing, one operation, stdout and exit over 51 fresh children. The comparison shuffles implementation order with a fixed seed. The CPU column is median child user plus system time. Burst values are medians of 11 fresh processes doing 5,000,000 transforms each. Every burst returned `80 6173 3680 567 2 2 214096510641`. Five additional runs sampled Linux `/proc/PID/status` every millisecond and report the median observed high-water mark. Short-lived peaks may be missed and kernel RSS accounting is approximate.
- Release build wall times on one run were 13.826 s for the C++ adapter and four full Aria translation units, 0.882 s for Blood and 0.688 s for Grace. Blood check/test/lint took 0.731/2.093/0.216 s and Grace took 0.633/0.815/0.006 s. Both passed two language-native tests with clean lints. Compiler stores and system caches were warm. The Windows Blood IR, object and link stages took 2.910, 12.000 and 0.126 s. Grace cross-compilation took 0.636 s and C++ took 14.527 s. Raw build seconds and per-process samples are generated in `build/language-spike/`.
- [pool.cpp](pool.cpp) calls Aria's real `transformBox` and `ComponentSetting::resolve`. It performs float conversion, rounding and the production validation path. [Blood](blood/src/main.blood) and [Grace](pool.grace) use bounded fixed-point integers. Library linkage differs too. The C++ Linux file dynamically loads libstdc++, libm, libgcc_s and libc. Blood loads libc. Grace has no ELF dynamic section. File sizes exclude external libraries. These costs prevent a language speed ranking. No GUI, GPU, idle desktop, native Windows or game performance was measured by this benchmark.

## Integration decision

Keep C++ as the widget host. Blood merits an optional, on-demand helper for layout suggestions or validation. A short-lived process could return a proposed patch to a caller that validates it and submits it through `ariactl` with the original revision. Never start a process per pointer event. A practical extension would batch many candidate boxes in one request. No helper executes on application startup and this experiment adds no executable-config loading.

[Blood's UI guide](https://github.com/anomalyco/blood/blob/v0.0.30/pkg/ui/README.md) describes GPU rendering, including an experimental Win32, D3D12 and DirectWrite path. The [Windows bootstrap status](https://github.com/anomalyco/blood/blob/v0.0.30/docs/windows-bootstrap.md) records a gap in desktop, full-suite and ABI regression coverage after the compiler store rewrite. The [bloodcn resizable control](https://github.com/dazacode/bloodcn/blob/61e18c43eec5372071c5197008e61724f54c890c/shadcn/scroll_area.blood) captures the start size, clamps the delta and restores it on cancellation. Its [workspace](https://github.com/dazacode/bloodcn/blob/61e18c43eec5372071c5197008e61724f54c890c/workspace.blood) pins 0.0.23. It was reviewed only. Compatibility with 0.0.30 remains unverified.

[Grace](https://github.com/egoist/grace/blob/v0.5.7/README.md) is also viable for a small pure-logic process. Its Windows x64 console build worked here and its native Windows desktop UI is deferred. No reliably identifiable project was found under the exact name “Lachor”. No similarly spelled project was substituted. A migration decision needs a native Windows comparison covering mouse capture, accessible controls, text scaling, wakeups, GPU memory, overlay behavior and game frame times.
