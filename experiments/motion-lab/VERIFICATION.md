# Browser verification

See the [100-study browser matrix, idle measurements and reproduction steps](COLLECTION-CHECKS.md) for the offline guide. See [collection checks](PROGRESS.md) for the expansion, category-level results and contact sheets. The first-round numbers below describe the six original studies at commit `413088c0`.

## Original gallery

Checked on 29 December 2026 against the local gallery and the packed HTML. The Windows widget was outside this experiment. No game, desktop shell integration, real reminder or personal schedule was exercised.

## Reproduce

Run from `experiments/motion-lab`. The gallery itself needs only a browser. The following commands set up an optional development environment. Use a fresh output path for each pack.

```sh
node --test tests/models.test.cjs
python3 -m venv /tmp/aria-motion-tests
. /tmp/aria-motion-tests/bin/activate
python3 -m pip install playwright psutil
python3 -m playwright install chromium
python3 -B tools/pack.py /tmp/Aria-Motion-Lab.html
python3 -B tests/browser.py --output /tmp/aria-motion-images
python3 -B tests/browser.py --entry /tmp/Aria-Motion-Lab.html
python3 -B tests/stress.py
python3 -B tests/measure.py > /tmp/aria-motion-samples.json
```

All browser scripts accept `--executable /path/to/chromium`. For the accessibility pass, supply a local axe-core build with `--axe /path/to/axe.min.js` on the packed entry. A server-hosted copy also works. On the multi-file `file://` entry, Chromium loads CSS normally but rejects the auditing tool's second XHR read of that stylesheet. The standard Playwright download endpoint returned HTTP 403 in this environment. The runs used a separate test-only Chromium 152.0.7977.0 binary from `@sparticuz/chromium@152.0.0`, Playwright 1.62.0, Python 3.12.16, psutil 7.2.2, Node 24.24.0 and axe-core 4.14.1 on Debian 13 x86-64. Nothing was installed in the repository.

## Outcomes

| Check | Observed result |
| --- | --- |
| Pure state and motion | 13 Node tests passed. Cases include 30–240 Hz agreement, preserved velocity, extreme settings, inverse tick hits, time bounds, cancellation, keyboard actions and host values. |
| Browser entry | Source and packed entry passed the same six-study checks. Desktop pointer and keyboard gestures, focus return, drag cancellation, themes, parameter bounds, JSON copy, playback, deep links and trace inspection worked. No page errors or failed runtime requests were reported. |
| Standalone controller | The independent switch example reacted to both the host checkbox and the control. External writes emitted no duplicate events. Destruction restored the original element and allowed a different study to mount. |
| Touch and sizing | Chromium touch emulation at DPR 2 passed six taps and an edge swipe. Widths of 320, 390, 600, 768 and 940 CSS pixels passed horizontal overflow checks in the gallery and inspector. This is emulation. |
| Accessibility | The packed entry passed axe-core checks for the two gallery themes, field notes, inspector controls, design notes, trace and narrow dialog. Automated checks cannot assess all canvas content, physical touch ergonomics or actual screen-reader behavior. |
| Visibility and rest | A real navigation recorded an empty active queue on pagehide and hidden visibilitychange. Scrolling a study out of the viewport stopped its draw count. Returning resumed it. Covered controls paused during a dialog. The resting gallery recorded zero additional draws in every measurement run. |
| Reversals and disposal | The stress test compared canvas exports and committed values after 25 rapid commands under each motion policy. All six pairs matched exactly. After each of six batches of 72 mount/activate/destroy cycles, Chromium's post-GC DOM counters stayed at 702 nodes and 138 listeners in this run. The check is for growth across batches. |
| Visual review | Inspected both endpoint galleries, narrow layouts, the [inspector](preview/trace.jpg), mid-drag paper folds, celestial occlusion, ruler expansion, key travel and task exchanges. The screen recording used a pointer marker to make mouse input visible. |

### Issues found during verification

- A duplicated SVG ID captured the copy handler. The icon now has its own ID. Regression tests check uniqueness and read back every preset.
- Tapping a distorted tick could select the wrong time. Hit testing now inverts the current mapping before moving the lens. A new drag while a cancellation spring is still returning starts at the visible position. The independent one-hour test waits for that return.
- During a change in the system motion preference, rendering could settle while the checkbox remained stale. The scheduler and controls now share a sampled preference. Six repeated policy and visibility runs passed after the fix.
- Early captures exposed a clipped agenda title and too little space between the front task's icon and label. The closed panel now hides the rows completely. The task label has more clearance.
- Keyboard-accessible names initially omitted part of the visible captions. They now derive from the visible labels. A decorative footer separator is drawn in CSS.

## Process and timing samples

[Raw three-round data](evidence/chromium.json) comes from fresh, isolated headless browsers at 1,440 × 1,040 CSS pixels and DPR 1. Each case waits 350 ms after startup, clears the draw buffers and runs six 1.1-second windows. Active cases click once per window. The harness then waits for rest. Each table entry is a median across three runs. CPU is the sum of per-process CPU-second deltas divided by wall time, expressed against **one logical core**. All four reported process IDs matched across each run.

| Case | Wall s | CPU s | CPU, one core | RSS start / high sample / end, MiB | V8 used start / end, MiB |
| --- | ---: | ---: | ---: | ---: | ---: |
| Resting gallery | 6.67 | 0.04 | 0.6% | 339.0 / 339.1 / 328.7 | 2.90 / 2.90 |
| Eclipse only | 6.94 | 1.97 | 28.4% | 343.3 / 355.7 / 347.6 | 2.42 / 4.35 |
| Play all | 6.95 | 4.13 | 60.3% | 340.2 / 377.8 / 376.6 | 2.82 / 5.42 |
| Play all, reduced | 6.90 | 0.31 | 4.5% | 343.8 / 353.1 / 343.4 | 2.84 / 3.94 |

These are whole browser-process observations, including browser infrastructure and automation overhead. RSS is summed over Chromium's reported processes and can double count shared memory. The high sample is the largest sampled value per run. It may miss a transient peak. The V8 heap is sampled without forcing collection in the benchmark. The separate stress test does explicitly request collection between batches.

| During Play all | Median draw count | Draw P95, ms | Active frame interval P95, ms |
| --- | ---: | ---: | ---: |
| Eclipse switch | 225 | 1.6 | 16.7 |
| Focus key | 211 | 0.4 | 16.7 |
| Task orbit | 219 | 0.6 | 16.7 |
| Time lens | 108 | 1.2 | 16.7 |
| Pixel bloom | 315 | 0.3 | 16.7 |
| Edge pocket | 195 | 0.8 | 16.7 |

The runtime retains up to 240 draw times and 240 active-frame intervals per study. Draw time includes state advancement and Canvas command submission. It excludes asynchronous GPU work, compositing and display latency. The interval is between successive animation frame callbacks while a spring is active. Idle gaps are excluded. One reduced-motion Edge pocket run had a 27.1 ms P95 draw across only six draws. A larger inspector trace also reached a 33.3 ms interval P95. These samples are workload-dependent, and dropped frames are possible.

In an earlier shorter comparison (two rounds of four windows), repeatedly playing Eclipse used 50.2% of one core before caching and 21.5% afterward. The change cached both sky endpoints and tightened the visual stop rule together. The longer final run above is the reference measurement. The shorter comparison is directional and does not isolate either optimization.

## Remaining checks

Headless Chromium reported both tabs as visible during a tab-focus experiment. Real navigation and offscreen observation covered the scheduler paths, while a sustained background tab on a normal desktop remains unverified. Also outstanding are physical touch devices, Firefox, Safari, assistive technology, Windows high-DPI/multi-monitor behavior, native resource use, full-screen game suppression and game FPS. Browser timing cannot answer those questions. A Windows pilot should record per-process CPU, working set, compositor timing and repeated comparable gameplay runs with the widget disabled, idle and active.
