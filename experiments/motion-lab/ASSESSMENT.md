# Catalog review evidence

The independent [review anchors](RUBRIC.md) and four-study pilot were recorded before the full editorial pass. All four scores remain provisional. Choose a study in the [gallery](index.html) and follow **Credits, tags & review** for the evidence behind its four values, its limitations and the separate baseline checks. [Machine-readable records](collection/) can be exported with `node tools/metadata.cjs --json`.

## What was observed

The [recovered HTML source](https://github.com/youqing-tju/Aria/commit/2deebfb14a210f14012fac5c3f87babcface6546) produced a 371,120-byte offline file. It matched the earlier delivery byte for byte (SHA-256 `92e1a8dc61d0d926e9cf1a55b18bc3f2eeeda3d235aad73602391585554b39ae`). This recording point precedes the research UI so the observations do not measure their own display.

The review covered the initial thumbnail, gesture, rendered stages and resulting state of each study. The six-pose strips use the actual study model at rest, after 5, 10, 19 and 32 steps at 60 Hz, and at the settled endpoint, for each of two palettes. [Fidelity checks](tests/fidelity.py) repeat the same poses at 480 × 300 and also check the four real Atlas modes. Natural-speed browser commands and pointer gestures supplied timing and recovery observations. The first three axes are editorial readings of those observations, without a human preference survey. Examples include the disappearing drag cue on Origami heart, the locked selection on Lasso bundle and the overlap between fading numbers and a forming check on Finish loop.

## Per-study browser evidence

The [command run](evidence/assessment.json) includes 300 default commands on 100 isolated controls and a separate direct pointer gesture for each one. The [pointer retest](evidence/releases.json) adds five on-canvas gestures per study. Both ran on the same offline baseline at 1× with a single inspector in headless Chromium 152.0.7977.0 on Linux x86-64, viewport 1440 × 1040, DPR 1. Each control starts at its initial value after reset. The machine and optional test packages are described in [verification](VERIFICATION.md).

For each study, take the median of its three trials for each column. The table summarizes those 100 per-study medians, using the nearest rank for P95 across studies. The last row uses the five-trial pointer retest instead.

| Statistic, ms | Minimum | Median | P95 | Maximum |
| --- | ---: | ---: | ---: | ---: |
| Click dispatch to first draw | 2.2 | 8.3 | 10.9 | 11.2 |
| Per-trial draw P95 | 0.5 | 1.5 | 3.3 | 5.3 |
| Per-trial frame gap P95 | 16.7 | 16.8 | 16.8 | 33.4 |
| Last draw after click | 288.3 | 1007.1 | 1941.7 | 2142.6 |
| Pointer release to next draw | 1.2 | 9.8 | 12.7 | 15.0 |

All 100 had matching pixels and state labels in reduced motion, zero additional draws in a 220 ms resting window and zero draws during a 95 ms synthetic page hide. The [browser suite](tests/browser.py) separately exercises actual page lifecycle transitions. No measurement proves the absence of wakeups beyond its observation window.

A median can conceal individual delays. Edge pocket took 67.5 ms from release to drawing on the first probe. The next five ranged up to 15.7 ms with a 6.9 ms median. Among the additional 500 gestures, nine exceeded 16.7 ms and the slowest was Time lens at 57.7 ms. Three-command frame-gap medians reached roughly 33 ms for Echo undo, Weather postcard, Lantern hours, Aurora curtain and Reed breeze. The four-study pilot recorded a higher gap for Aurora curtain. These measurements do not establish a cause, guarantee a refresh rate or certify a native host.

Performance tiers describe the three default-command statistics plus stability checks. Pointer releases are separate interaction evidence. The difference matters for controls that respond continuously during a drag. End-of-draw timestamps exclude input queueing before dispatch, presentation, GPU completion and display scanning. A long settling time may represent a deliberate follow-through. There is no score for finishing quickly. Process CPU, RSS and V8 heap are collected separately with [the survey](tests/survey.py). Process memory is never attributed to an individual control.

## Reproduction

Run in a full checkout from the lab directory with the [development environment](VERIFICATION.md#reproduce) available. Choose fresh paths. To repeat the recording conditions, export the original files without changing the active branch. The current test programs can target either the reference or the current build.

```sh
work=$(mktemp -d)
git -C ../.. archive 2deebfb14a210f14012fac5c3f87babcface6546 LICENSE experiments/motion-lab | tar -x -C "$work"
python3 -B "$work/experiments/motion-lab/tools/pack.py" "$work/before.html"
python3 -B tools/pack.py "$work/after.html"
python3 -B tests/assess.py --entry "$work/before.html" --output "$work/commands.json"
python3 -B tests/releases.py --entry "$work/before.html" --output "$work/pointer.json"
python3 -B tests/fidelity.py --baseline "$work/before.html" --entry "$work/after.html"
python3 -B tests/research.py --entry "$work/after.html"
python3 -B tests/themes.py --entry "$work/after.html"
python3 -B tests/collection.py --entry "$work/after.html"
python3 -B tests/atlas.py --entry "$work/after.html"
```

Run timing trials one at a time. Supply `--executable /path/to/chromium` if needed. The fidelity comparison uses a local file or secure context for the browser's digest API. Repeated timings vary, particularly under load. A changed renderer or controller needs fresh data and an updated source pin before publishing new provisional scores.
