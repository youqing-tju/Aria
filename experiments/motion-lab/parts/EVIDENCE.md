# Parts evidence

The [workbench](index.html) is a separate, composable collection. The 100 gallery studies, their four independent grades and the 165 external references retain their original counts. In Parts, **original** describes the control code and artwork. The sources listed under Credits explain a physical principle, design comparison or behavior. No upstream implementation, photograph, animation, soundtrack or font file is distributed here.

## Procedure

Run from `experiments/motion-lab` with Node, Python 3 and Playwright available. The workbench itself has no package or server dependency. Use fresh paths for output.

```sh
node parts/tools/verify.cjs
python3 -B parts/tools/pack.py /tmp/parts.html
python3 -B parts/tests/check.py --entry /tmp/parts.html --reviewed --engine chromium --axe /path/to/axe.min.js
python3 -B parts/tests/check.py --entry /tmp/parts.html --reviewed --engine firefox
python3 -B parts/tests/check.py --entry /tmp/parts.html --reviewed --engine webkit
python3 -B parts/tests/sample.py --entry /tmp/parts.html --output /tmp/new-trials.json
```

The Chromium commands accept `--executable /path/to/chromium`. Omit `--axe` to skip the optional scan. A comma-separated `--only` list limits interaction runs to specified IDs. The filtering checks still cover all catalog rows. The [structured reviews](reviews.js) retain limitations alongside the scores. The verifier matches every sample with the exact runtime and drawing source, rechecks the [independent performance thresholds](../tools/grades.cjs), and checks distinct IDs across the three inventories.

### What the numbers mean

All four 0–10 scales use the [provisional anchors](../RUBRIC.md). Visual craft and creativity, rhythm and interaction are editorial assessments, independent of the owner's preferences. There is no total. Performance uses the highest band met by **all three** medians across three fresh commands. Missing observations stay unknown. Rights, function, input access and integration are distinct checks. New entries require a visual and interaction review and real timings before a numeric release.

The Chromium sampler mounts one part at 1×, 1360 × 960 CSS pixels and device scale 1. It focuses the control before timing. Time starts at capture of the recorded keydown. First draw ends after the first canvas draw call sequence returns. Draw cost spans the JavaScript paint function. Gaps are between consecutive draw starts. P95 uses nearest rank. Values include browser scheduling and timer quantization. The raw evidence retains every trial, time to settle, the number of draws after settling and after simulated pagehide (250 ms each) and matching reduced-motion endpoints. Trial numbers precede adding review prose to the HTML. The packed, reviewed file receives a separate browser run.

Page-level Chromium DevTools Protocol snapshots bound the entire sampler including setup, activation, resets and checks. TaskDuration is cumulative main-thread task time and JSHeapUsedSize is a point sample of the JavaScript heap. Neither isolates per-part CPU or resident memory. These observations cannot establish physical presentation latency, assistive technology compatibility, native Windows performance, GPU cost or game FPS. Playwright WebKit is a browser engine test. Safari and native app certification remain open.

## Four controls · Printed light, clay, optics and paper

[Raw samples](evidence/controls.json) · [Parent revision](https://github.com/youqing-tju/Aria/commit/e475aa8f67a4568525745152f7dbb2661c1780ca)

| ID | Command | First draw median | Draw P95 median | Gap P95 median | Boundary observed |
| --- | --- | ---: | ---: | ---: | --- |
| twin-print | Enter | 6.1 ms | 1.7 ms | 28.3 ms | Drag both ways, cancel, repeat and select with arrows |
| plus-one | Enter on Add guest | 3.1 ms | 0.7 ms | 19.9 ms | Outside release, canceled press, both limits and disabled activation |
| iris-fader | End | 8.0 ms | 1.2 ms | 19.9 ms | Overshoot, cancel and one commit per touch |
| fold-note | Enter on trigger | 2.1 ms | 1.4 ms | 20.2 ms | Typeahead, wrap, Escape, Tab and outside dismissal |

In the first pass Firefox delivered a second native input after a touch. The range now suppresses native touch handling only when its pointer transaction is active. WebKit differed by one level in a few channels on the metal rim. The fixed engraving now renders into a single cached plate. Exact PNG endpoint comparisons remain enabled. The first sampler could see an unchanged draw before one guest arrived. Event-scoped track updates now coalesce and the table uses a fresh sample. Adjacent reminder slips now share a projected crease. Six inspected poses per keyboard command at half speed provided additional visual evidence.

The reviewed 95,160-byte HTML had SHA-256 `6a52cd8be8fcdf05ecd0246b5e33e9933b80480855d92468ac40077f6d0aa238`. Chromium 152.0.7977.0, Firefox 153.0 and Playwright WebKit 26.5 each passed all four desktop pointer and keyboard cases, touch input, rapid or boundary checks, normal versus reduced pixels, idle and synthetic suspension, all four downloaded HTML controls and eight mounted instances from four downloaded JS files. The test exercised every tag, individual rating sort and cutoff, creator search, empty state, history, dark and narrow layouts from 320 to 1240 CSS pixels, system motion preference and cleanup. No unexpected network requests or page errors were observed. Chromium also exercised the four keyboard actions through the source index and matched both catalogs and review data against the pack.

Chromium axe-core 4.14.1 reported no violations in the four review states, open paper menu and dark touch credits. Color contrast was incomplete. The print control also had an inconclusive label-to-name check. These require visual and assistive-technology review. The pictures are decorative to the accessibility tree and semantic controls expose the state.
