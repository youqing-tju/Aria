# Collection checks

The first six studies are preserved in [413088c0](https://github.com/youqing-tju/Aria/commit/413088c0d8df70d4f9af44b6888ddbc8c3f5bd70). Numbering in the [index](CATALOG.md) stays stable as the collection grows. A row below counts only registered, working studies. Open a category to compare the default, an intermediate spring sample and the result of one command. These sheets render deterministic model snapshots. The browser tests exercise the interactive page separately.

| Batch | Contact sheet | New | Running total | Browser checks on this category | Model suite |
| --- | --- | ---: | ---: | --- | --- |
| [01](https://github.com/youqing-tju/Aria/commit/d2f6fbae22a85b2d32132f8a79b7b67ef3921593) | [Tactile](preview/tactile.jpg) | 9 | 15 | 10 passed | 24 passed |
| [02](https://github.com/youqing-tju/Aria/commit/d3225f98a237a292db0b6d73d3f540705bd08583) | [Controls](preview/controls.jpg) | 9 | 24 | 10 passed | 34 passed |
| [03](https://github.com/youqing-tju/Aria/commit/e44f936e22a5b4d3881a7301b0b38fafbb0123ed) | [Transitions](preview/transitions.jpg) | 10 | 34 | 10 passed | 45 passed |
| [04](https://github.com/youqing-tju/Aria/commit/8c40b463a71f434f7a0064b4654ccb1ae9cbec7a) | [Workspace](preview/workspace.jpg) | 9 | 43 | 10 passed | 55 passed |
| [05](https://github.com/youqing-tju/Aria/commit/111d5a1eabf04afba430a273eb2fe2f5fb7381e6) | [Navigation](preview/navigation.jpg) | 9 | 52 | 10 passed | 65 passed |
| [06](https://github.com/youqing-tju/Aria/commit/6b7098120f22c871afb164125c3ad2a435c2967a) | [Feedback](preview/feedback.jpg) | 10 | 62 | 10 passed | 76 passed |
| [07](https://github.com/youqing-tju/Aria/commit/bee406e199b69cc70e5d06d865e6e4bfb111aeab) | [Physics](preview/physics.jpg) | 10 | 72 | 10 passed | 87 passed |
| [08](https://github.com/youqing-tju/Aria/commit/9ffcd0817b40db064958010b3877312d329aa435) | [Pixels](preview/pixels.jpg) | 9 | 81 | 10 passed | 97 passed |
| [09](https://github.com/youqing-tju/Aria/commit/4bb24424cc111b5bccb018921a6f9038fe9f72e0) | [Atmosphere](preview/atmosphere.jpg) | 9 | 90 | 10 passed | 107 passed |
| [10](https://github.com/youqing-tju/Aria/commit/70c1a0f97ae5193a5b844e4116ff0055d6302958) | [Playground](preview/playground.jpg) | 10 | 100 | 10 passed | 118 passed |

## Catalog review

On 29 December 2026, the [recovered offline gallery](https://github.com/youqing-tju/Aria/commit/2deebfb14a210f14012fac5c3f87babcface6546) matched the previous delivery byte for byte. The [calibration](https://github.com/youqing-tju/Aria/commit/b952e73be903fd752a87a3cce818d982ff181757) preceded the [100 structured records](https://github.com/youqing-tju/Aria/commit/d9e4b24248e2b31acc792017d1d13f50404bd47f). Read [review evidence](ASSESSMENT.md) for the 300 commands, 100 direct probes and 500 additional gestures.

The next offline build passed all 100 interaction cases, the research audit of all records on both entries, 124 Node tests, 23-width layout checks, 700 inspector steps and the original desktop and emulated touch scenarios. In the same browser, 1,200 RGBA pose samples and 400 Atlas encodings matched the reference. Automated accessibility checks found no violations in the tested states and left some contrast and accessible-name checks inconclusive.

See the [curation log](CURATION.md) for additions after the guide checkpoint, per-batch tests and offline digests.

## Theme browser checkpoint

The 15-reference guide keeps the 100 playable studies separate from external works. Its first offline build with canonical GitHub links was 564,372 bytes with SHA-256 `0fd0d103fd97fe326cc81be5d427b8c372476f7694ec0b24e6726e784925d919`. It passed 127 Node tests and first-registration checks for all 100 IDs.

Chromium 152, Firefox 153 and Playwright WebKit 26.5 on Linux each checked 15 records, 45 round trips between comparisons and the inspector, 37 distinct Atlas images, 86 exact tag queries, history, deep links, touch widths and every study's review. The tests also cover returning focus, saving from a comparison while the gallery is filtered, and moving through themes with the page suspended. The browsers made no unexpected requests. Chromium also matched the recovered gallery on 1,200 RGBA poses and 400 Atlas frames. The browser runs are functional checks. They do not establish Safari or native platform compatibility.

Two earlier idle probes sampled too soon. The first comparison image could be ready while the other two were still queued. The check now waits for every visible 328 by 205 image to load before comparing study summaries and JPEG encode counts over 240 ms at rest. That focused check passed on all three engines before the full guide runs. Automated accessibility checks in Chromium reported no violations in the tested guide states, with contrast inconclusive in the overlaid inspector.

The [browser matrix and measured resource use](COLLECTION-CHECKS.md) now include all 100 command endpoints on three engines, Chromium mouse and emulated touch, 5,000 rapid commands, 432 disposals, 8,032 paint probes and three isolated rounds of process measurements.

## What was checked

The paint probe exercises both palettes and both parameter limits on one reusable canvas. It checks finite drawing coordinates, save/restore balance, distinct initial renders, and different pixels at the two extreme values of each added control. At the navigation checkpoint it drew 3,556 frames for 52 studies.

Each batch uses Chromium 152 on Linux. The collection test opens real captions, starts movement, reads trace frames, compares final canvas pixels with reduced motion, checks keyboard activation, cancels a drag with Escape and changes the palette and final parameter. It checks filtering, saved selections, empty results, page boundaries, deep links, disposal and an idle interval. Node tests cover retargeting, invalid inputs, all integer stops and parameter extremes. The first batch also passed the six original desktop and mobile browser scenarios, including system motion preference changes and hidden tab handling.

A first contact sheet showed a sliver of the sample code behind the closed zipper. A second clip now bounds the reveal to the left of the head. The test data is fictional. No actual security, device or calendar action occurs.

An early Pendulum bookmark kept moving for longer than the seven-second simulation limit after 80 rapid retargets at the longest period. The follower now has a higher natural frequency and damping ratio. The limit and test inputs were retained.

## Reproduce

Use the optional test environment in [verification](VERIFICATION.md). Run from this directory. Pass `--executable /path/to/chromium` to use a locally installed browser. Remove `--group Tactile` to include the entire collection.

```sh
node --test tests/*.test.cjs
node tools/catalog.cjs
python3 -B tests/browser.py
python3 -B tests/collection.py --group Tactile
python3 -B tests/paint.py
python3 -B tests/sheets.py --group Tactile --output /tmp/aria-sheets
```

These are browser experiments. Draw timings exclude compositing. No Windows build, power budget or in-game FPS was measured.
