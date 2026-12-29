# Offline collection checks

## Guide checkpoint · 29 December 2026 UTC

This report fixes the tests to [09dacae](https://github.com/youqing-tju/Aria/commit/09dacae85bb2248e39aaf91c0da1bfb446008a03). That snapshot contains 100 runnable studies, 19 external study records and 15 later comparisons. For subsequent changes see the [curation log](PROGRESS.md). The [current theme guide](THEMES.md) is generated from the current data.

The single HTML from a clean archive of the fetched tree matched the tested file byte for byte. SHA-256 was `0fd0d103fd97fe326cc81be5d427b8c372476f7694ec0b24e6726e784925d919` over 564,372 bytes. The study ID and order baseline was the [recovered gallery](https://github.com/youqing-tju/Aria/commit/2deebfb14a210f14012fac5c3f87babcface6546), with HTML digest `92e1a8dc61d0d926e9cf1a55b18bc3f2eeeda3d235aad73602391585554b39ae`.

## Browser results

Linux x86-64, Playwright Python 1.62.0, Python 3.12.16, Node 24.24.0, psutil 7.2.2, axe-core 4.14.1. The desktop viewport was 1440 by 1040 CSS pixels. Tests opened the HTML through a local file URL. Functional runs overlapped. Their timings are excluded from [performance scoring](ASSESSMENT.md).

| Engine | Study interactions | Credits, filters and four independent axes | Theme comparisons | Exact theme filters |
| --- | ---: | ---: | ---: | ---: |
| Chromium 152.0.7977.0 | 100 | 100 records | 45 | 86 |
| Firefox 153.0 | 100 | 100 records | 45 | 86 |
| Playwright WebKit 26.5, WPE | 100 | 100 records | 45 | 86 |

[Recorded starting and command labels](evidence/collection-endpoints.json) agree across all three logs at the default speed. The last row is Starlight ferry. Each test opens a caption, checks changed pixels and one command, scrubs a trace without another command and compares the reduced endpoint to the animated one **in that engine**. It also checks keyboard activation, Escape during pointer capture, the second palette, the last parameter, design text and disposal. The last deep link is reloaded and checked for 350 ms at rest. All 127 Node tests passed. All 100 first-registration commits and definition pins matched.

Every theme round trip checked a local Atlas image, opened the actual study, changed its state and returned focus to its thumbnail. The guide checks include back and forward history, preserved filters and saved IDs, keyboard wrapping, tag and study-number queries, empty results, suspended work and nine touch layouts from 320 to 1220 CSS pixels. No remote previews are fetched. The multi-file source entry also passed the guide and review suites in Chromium.

- Chromium matched all 1,200 sampled RGBA poses and 400 encoded Atlas previews against the recovered baseline. Firefox and WebKit each passed the equivalent comparison on the preceding guide build, before citation and repository URL updates. Each run compares two inputs on the same engine. Text rasterization may differ between engines.
- Chromium passed 100 mouse and 100 emulated touch sequences. The gesture table contains 83 drags and 17 taps. Preceding cancellations covered 18 mouse drags and all 83 touch drags. Mouse used normal motion. Touch used reduced motion at 390 by 844, DPR 2.
- Each of the 100 studies received 25 rapid commands under each policy. All 100 final RGBA results agreed. The cancellation and suspension probes check for unexpected work. A separate stress test sampled 2,357 DOM nodes and 190 listeners after each group of 72 disposals, six groups in all. This checks a bounded interval, without ruling out longer-term leaks.
- The paint probe drew 8,032 frames, with 100 distinct initial renders, both palettes, parameter limits, finite paths and warm-cache comparisons. The Atlas pass covered 23 widths in both layouts, 700 rapid inspector steps, keyboard, mobile and storage fallback.
- Chromium accessibility scans reported no violations in the tested states. Contrast and accessible-name matching were inconclusive in some states. Manual assistive-technology review, hardware touch, shipping Safari, native Windows behavior, GPU power and game frame rates remain unverified.

## Resource samples

The [raw measurements](evidence/guide-survey.json) cover three rounds in independent headless Chromium sessions. The browser measured for this table ran without other lab tests. Each row shows medians. CPU is browser-process CPU seconds divided by elapsed seconds, expressed as a percentage of one core. Multiple processes can exceed 100%. Memory columns are the median of each interval’s highest sample. RSS sums resident memory across the browser processes and can double count shared pages. V8 heap refers to the page alone.

| Activity | Seconds | CPU | RSS MiB | V8 MiB |
| --- | ---: | ---: | ---: | ---: |
| 100 studies at normal speed | 32.811 | 99.3% | 643.9 | 8.92 |
| 100 studies with reduced motion | 4.985 | 100.5% | 617.8 | 6.32 |
| First six tiles at rest | 2.491 | 0.8% | 346.9 | 4.87 |
| List at rest | 2.477 | 2.8% | 361.5 | 4.20 |
| 100 Atlas previews | 2.259 | 143.3% | 476.0 | 6.30 |
| Atlas at rest | 2.487 | 2.8% | 475.5 | 5.81 |
| List after Atlas | 2.473 | 0.4% | 481.4 | 6.22 |
| 15 guide entries | 1.516 | 94.1% | 482.0 | 6.65 |
| Guide at rest | 2.473 | 1.2% | 482.1 | 6.13 |
| Expanded study evidence at rest | 2.463 | 0.8% | 501.5 | 6.20 |

At rest we took four samples separated by 800 ms each, following a 350 ms settling delay. All three guide runs had three thumbnail images, no active study controllers, no additional study draws and CPU between 1.1% and 1.2% of one core. The review held one controller and no guide images. We saw no process turnover inside the measured intervals. The return to list retained resident memory. The counters cannot distinguish reclaimable browser caches from other allocations.

Traversals include script input, layout, waits, image decoding where applicable and measurement overhead. The normal and reduced study traversals consumed median totals of 32.45 and 5.01 CPU seconds respectively. A short burst can show high utilization while consuming less total time. A zero draw count for the studies does not imply zero browser CPU. These data describe navigation and grouped playback, independent of the isolated [per-study runs](ASSESSMENT.md).

## Reproduce

Start at the repository root in a full checkout at the checkpoint for this exact inventory. Supply a development installation of Playwright, psutil, Chromium, Firefox and WebKit. The template below assumes the browser executables provided by Playwright. Pass `--executable` separately when using a compatible local build. The WebKit run here used Playwright’s Linux WPE launcher. The test packages are optional, with no impact on the gallery.

```sh
set -eu
tmp=$(mktemp -d)
git archive 2deebfb14a210f14012fac5c3f87babcface6546 LICENSE experiments/motion-lab | tar -x -C "$tmp"
cd experiments/motion-lab
python3 -B "$tmp/experiments/motion-lab/tools/pack.py" "$tmp/base.html"
python3 -B tools/pack.py "$tmp/check.html"
sha256sum "$tmp/base.html" "$tmp/check.html"
node tools/metadata.cjs --check
node tools/themes.cjs --check
node --test tests/*.test.cjs
python3 -B tests/provenance.py
for engine in chromium firefox webkit
do
  for suite in themes research collection
  do
    python3 -B "tests/$suite.py" --entry "$tmp/check.html" --engine "$engine"
  done
done
python3 -B tests/themes.py
python3 -B tests/research.py
python3 -B tests/fidelity.py --entry "$tmp/check.html" --baseline "$tmp/base.html"
for suite in browser atlas direct circuit stress paint
do
  python3 -B "tests/$suite.py" --entry "$tmp/check.html"
done
python3 -B tests/survey.py --entry "$tmp/check.html" --rounds 3 > "$tmp/survey.json"
```

For the automated accessibility pass add `--axe /path/to/axe.min.js` to the Chromium invocations of browser, atlas, collection, themes and research. Run the resource survey alone. Use an unmodified artifact when comparing digests. Different gallery metadata will change the packed hash.
