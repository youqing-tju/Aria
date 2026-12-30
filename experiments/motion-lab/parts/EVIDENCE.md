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
python3 -B parts/tests/sheet.py --entry /tmp/parts.html --engine chromium --axe /path/to/axe.min.js
python3 -B parts/tests/sheet.py --entry /tmp/parts.html --engine firefox
python3 -B parts/tests/sheet.py --entry /tmp/parts.html --engine webkit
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

## Parts 5–8 · Pocket chores, pencil, map and tape

[Raw samples](evidence/tasks.json) · [Parent revision](https://github.com/youqing-tju/Aria/commit/cefb171165e1ebe8fe54356b1eda6cdf1095d9e6)

| ID | Command | First draw median | Draw P95 median | Gap P95 median | Boundary observed |
| --- | --- | ---: | ---: | ---: | --- |
| pocket-plot | Enter on Water | 4.6 ms | 0.5 ms | 23.1 ms | All eight combinations and off-target release |
| pencil-task | Enter on Read 20 pages | 6.6 ms | 0.7 ms | 21.2 ms | Forward, reverse, cancel and six rapid key presses |
| glass-route | Enter on Cove | 12.8 ms | 0.4 ms | 19.0 ms | Cancel, wrap, Home, End and selection focus |
| edit-reels | Enter on Redo | 2.3 ms | 0.3 ms | 17.7 ms | Blocked ends, Escape and alternating direction |

A strict keyboard lookup found two controls named Undo. Filter buttons now announce their purpose and the browser test requires both names. WebKit produced 12 differing color channels along a stroked tape edge. A narrow filled band now follows the common tangent between the reels. Four alternating normal and reduced trials matched exactly. Six poses per new command were inspected at half speed, with a fresh sequence for the corrected tape.

The reviewed 135,871-byte HTML had SHA-256 `df581d6bb68fd0ea6733495b7335d1fe8ca651934fbbf9112ff9582eb38653ef`. Chromium 152.0.7977.0, Firefox 153.0 and Playwright WebKit 26.5 each passed pointer, keyboard, touch, identical normal and reduced PNG endpoints, idle and synthetic pagehide checks for all four additions. Each engine tested the four HTML exports, eight coexisting instances from the JS downloads, disposal and layouts from 320 to 1240 CSS pixels. The tag, sort, threshold, empty-state and history checks spanned eight parts. Chromium also exercised each addition through the source index and matched the full packed catalog and reviews. No unexpected requests or page errors were observed. Chromium axe-core 4.14.1 reported no violations in these four review states and dark touch credits. Color contrast was inconclusive. Assistive technology and native performance remain unverified.

## Parts 9–12 · Luminous notices, linked margins, liquid reactions and changing grids

[Raw samples](evidence/signals.json) · [Parent revision](https://github.com/youqing-tju/Aria/commit/020221c5fdc51c562f0e477c8e001fb38b4cd06f)

| ID | Command | First draw median | Draw P95 median | Gap P95 median | Boundary observed |
| --- | --- | ---: | ---: | ---: | --- |
| night-jelly | Enter on 2 updates | 1.0 ms | 0.8 ms | 23.6 ms | Two-way pulls, Escape while dragging and repeated dismissal |
| lace-link | Enter on Link margins | 0.8 ms | 0.7 ms | 17.6 ms | Sixteen input pairs, four linked values, disabled steps and cancellation |
| mercury-drop | Enter on Boost | 1.9 ms | 0.5 ms | 19.6 ms | Two-way drag, cancel, keyboard limits and twelve taps on Space |
| bauhaus-box | Enter on Grid view | 1.9 ms | 1.0 ms | 22.1 ms | Reversals, selection, arrow focus and per-frame button intersections |

The first six-pose contact sheet showed cover labels passing under neighboring cards and a drop that hardly separated on a one-step command. The final geometry contracts each pair horizontally before expanding it vertically. A frame callback checks every pair of cover hit rectangles during selection and layout changes. The second liquid center now trails far enough for a visible split on a single step. Six new poses of each changed part were inspected at half speed.

The reviewed 175,715-byte HTML had SHA-256 `c5532251570922eeecd7c3a17bdade2c9149f841a3416e1647f3106730c77d0e`. Chromium 152.0.7977.0, Firefox 153.0 and Playwright WebKit 26.5 exercised the four new controls by pointer, keyboard and touch, compared exact normal and reduced endpoints, checked idle and simulated suspension, and opened every new HTML download. Each engine mounted and disposed eight instances from four exported scripts. The twelve-part search, tag filters, independent rating sorts and thresholds, history, empty result and widths from 320 to 1240 CSS pixels passed. Chromium also checked all four new keyboard actions through the source index and matched all twelve records and reviews. The runs observed no unexpected requests or page errors. Chromium axe-core 4.14.1 found no violations in the four new review states and dark touch credits. Color contrast was inconclusive. No screen reader or native host was tested.

## Parts 13–16 · Repair progress, clock leaves, contextual help and a label field

[Raw samples](evidence/feedback.json) · [Parent revision](https://github.com/youqing-tju/Aria/commit/a66e86321827a3914f41a86a5d1162cbd880a1c2)

| ID | Command | First draw median | Draw P95 median | Gap P95 median | Boundary observed |
| --- | --- | ---: | ---: | ---: | --- |
| gold-mend | Enter on Mend | 1.5 ms | 0.6 ms | 29.4 ms | Both stops, cancellation, progress values and rapid reversals |
| split-time | Enter on + 5 min | 4.4 ms | 0.5 ms | 20.3 ms | Paused setter for 1,440 times, invalid inputs, minute and hour wrap |
| comic-tip | Enter on Ink hint | 5.4 ms | 0.5 ms | 30.9 ms | Topic jumps, Escape, repeat activation and click outside |
| gator-tag | Enter on Print | 12.7 ms | 1.4 ms | 53.5 ms | Invalid and valid submissions, Escape and off-target release |

The initial gallery test timed out on WebKit history navigation after a sweep of 120 tags. A diagnostic run counted 137 replacement attempts and four browser errors. WebKit reported a limit of 100 replacements in ten seconds. Filters now update the panel immediately and defer address replacement until 240 ms of quiet, flushing the pending route before explicit navigation. The focused repeat observed two replacements, correct Back behavior and no errors. The tests also require a settled filtered URL. The first contact sheet exposed a missing native text field in canvas-only posters. A drawing underneath the real field now shows only sample or committed text. The comic tip waits for the balloon to open before displaying its letters. Six poses per command were inspected at half speed, including fresh sets for both corrected parts. Gator Tag had draw-start gap P95 values of 63.5, 29.6 and 53.5 ms across the three trials. Its lower stability band is retained. The results do not isolate a cause for the long gaps.

The reviewed 214,552-byte HTML had SHA-256 `9fc09dca3291348fab27cb1529ccdd5626f08e47de82f4aa2424e911f1d88416`. Chromium 152.0.7977.0, Firefox 153.0 and Playwright WebKit 26.5 exercised the four new controls by pointer, keyboard and touch, compared exact normal and reduced endpoints, checked idle and simulated suspension, and opened every new HTML download. Each engine mounted and disposed eight instances from four exported scripts. The sixteen-part search, tag filters, independent rating sorts and thresholds, history, empty result and widths from 320 to 1240 CSS pixels passed. Chromium also checked all four new keyboard actions through the source index and matched all sixteen records and reviews. The runs observed no unexpected requests or page errors. Chromium axe-core 4.14.1 found no violations in the four new review states and dark touch credits. Color contrast was inconclusive. No screen reader or native host was tested.

## Contact sheet · 16 controls

[Parent revision](https://github.com/youqing-tju/Aria/commit/3add160725af62f27b83512215f0ba6cf38cb337) · [Sheet test](tests/sheet.py)

The 221,074-byte offline workbench had SHA-256 `7e94f2410b38745665842fa7079b89add59791365123764c339fca65e27cf4ae`. A rebuild from the retained sources matched the tested bytes. Headless Chromium 152.0.7977.0, Firefox 153.0 and Playwright WebKit 26.5 each opened the sheet directly and made 16 round trips through the cards with one reduced-motion keyboard action per part. Chromium also passed the same 16 actions from the unpacked index. No unexpected network requests or page errors were observed. The Chromium axe scan of the sheet reported no violations or incomplete results. It does not certify the individual controls or a screen reader.

The sheet began with no live part and a subset of the posters loaded. The checks covered tag and text filters, sorting, empty results, Back and Forward, dark layout, widths from 320 to 1280 CSS pixels and a return to a draft in Gator Tag. The hidden mount issued no additional draws across a 260 ms observation. These checks cover navigation and reuse of the existing controls. The preceding timing samples and their limitations still apply.

## Parts 17–20 · Transit, petals, field cards and a direction pad

[Raw samples](evidence/navigation.json) · [Parent revision](https://github.com/youqing-tju/Aria/commit/e443d17917d67a0e9e49a745035dee1143657dbe)

| ID | Command | First draw median | Draw P95 median | Gap P95 median | Boundary observed |
| --- | --- | ---: | ---: | ---: | --- |
| night-line | Enter on Night line | 6.9 ms | 0.9 ms | 19.3 ms | Both pull directions, hidden stops, collapse and cancellation |
| sprig-menu | Enter on Quick tools | 1.9 ms | 1.5 ms | 25.4 ms | Drag to a bloom, release in a gap, type a letter, dismiss and recover focus |
| field-stack | Enter on Next | 4.3 ms | 0.7 ms | 22.9 ms | Preview, cancel, wrap, select and focus the linked panel |
| nudge-pad | Enter on Right | 2.5 ms | 0.7 ms | 20.2 ms | All 25 positions, direction changes, boundaries, center and Home |

Six poses per command at half speed showed a bare divider during the card exchange. A stamped landscape now appears on the divider. WebKit exposed a one-pixel difference along a leaf vein and two differing pixels in the wooden rail between ordinary and reduced motion. Tapered filled paths replaced the thin strokes. Each corrected surface matched in four alternating trials, and both sequences received a second six-pose inspection. The menu sample times opening the flowers. Selection and focus recovery are exercised separately.

The 20-part workbench measured 265,615 bytes with SHA-256 `c82480cb1c1badab769e83375d6d5aeccceff3dca604a9a3463ae45d8688a78d`. Chromium 152.0.7977.0, Firefox 153.0 and Playwright WebKit 26.5 each checked the 4 new parts by pointer, keyboard and touch, exact normal and reduced endpoints, idle and simulated suspension, independent HTML downloads, and 8 mounts and disposals from the exported scripts. Search, tag filters, individual score sorts and cutoffs, history, empty state and single mounting covered the catalog. Each engine made 20 keyboard round trips from the lazy contact sheet and checked dark mode, widths from 320 to 1280 CSS pixels, hidden draws and draft recovery. Chromium also checked the new keyboard actions from the source index and compared every record and review against the pack. No unexpected requests or page errors appeared. Chromium axe-core found no violations in the new review states, dark touch credits or sheet. Contrast remained inconclusive in the review checks. The browser and device limits above apply.

## Parts 21–24 · Instant prints, a diving window, studio light and an ink wash

[Raw samples](evidence/studio.json) · [Parent revision](https://github.com/youqing-tju/Aria/commit/ae2c1ef9414996e44e862330af69530ecd477c1a)

| ID | Command | First draw median | Draw P95 median | Gap P95 median | Boundary observed |
| --- | --- | ---: | ---: | ---: | --- |
| frame-hop | Enter on Next print | 2.2 ms | 2.4 ms | 18.4 ms | Eleven quick presses, cancel, wraparound and exact host restore |
| dive-bell | Enter on Dive mode | 2.5 ms | 1.5 ms | 30.1 ms | Short pull, full dive, escape, outside release and reversal |
| studio-beam | End on Color temperature | 4.6 ms | 1.1 ms | 25.1 ms | Preview, Escape, native steps, bounds and input rounding |
| ink-away | Enter on Dismiss notice | 4.2 ms | 0.9 ms | 21.9 ms | Short, canceled, off-axis and complete swipes, then restore |

Six poses per command at half speed exposed clipping at the old print and brush edges. The paper now settles under its successor and keeps a bounded set of poses during rapid presses. The brush clears the surface before it disappears. Both corrected sequences received a second inspection. The Chromium dark touch scan initially reported a mismatch between the restore button text and accessible name. Both now update together. Forced-color emulation exposed missing state text for the dive and light, followed by a 125 px print label in a 114 px area at 360 CSS pixels. The corrected pack was checked at 320 CSS pixels with the canvas hidden. All four keyboard actions exposed a visible state label within the control bounds. This is browser emulation, without physical hardware or a screen reader. The first candidate ID for the studio lamp collided with an existing theme. The new part was renamed before publication. All timing rows here come from a fresh isolated run with the final IDs. Dive Bell had the largest median draw-start gap P95 in this group at 30.1 ms.

The 24-part workbench measured 307,564 bytes with SHA-256 `0975b53614a5a2f7e5d6b2a99e7dc957c2956c5e711fa5f52e057f37921d4243`. Chromium 152.0.7977.0, Firefox 153.0 and Playwright WebKit 26.5 each checked the 4 new parts by pointer, keyboard and touch, exact normal and reduced endpoints, idle and simulated suspension, independent HTML downloads, and 8 mounts and disposals from the exported scripts. Search, tag filters, individual score sorts and cutoffs, history, empty state and single mounting covered the catalog. Each engine made 24 keyboard round trips from the lazy contact sheet and checked dark mode, widths from 320 to 1280 CSS pixels, hidden draws and draft recovery. Chromium also checked the new keyboard actions from the source index and compared every record and review against the pack. No unexpected requests or page errors appeared. Chromium axe-core found no violations in the new review states, dark touch credits or sheet. Contrast remained inconclusive in the review checks. The browser and device limits above apply.

## Parts 25–28 · Felt expressions, lettering, in and out points and a neon sign

[Raw samples](evidence/editor.json) · [Parent revision](https://github.com/youqing-tju/Aria/commit/d942d91e09eb9d571db80a9aca69fdd49056c0b7)

| ID | Command | First draw median | Draw P95 median | Gap P95 median | Boundary observed |
| --- | --- | ---: | ---: | ---: | --- |
| wool-meter | Enter on Great | 4.1 ms | 0.7 ms | 20.9 ms | Escape, cross-row preview, wrapping focus and one radio tab stop |
| type-stretch | End on Type width | 2.1 ms | 0.3 ms | 19.2 ms | Limits, cancel, arrow nudges, ink width without a commit |
| flight-trim | Enter on Later | 1.7 ms | 1.7 ms | 19.3 ms | Ordered handles, two-second floor, translated interval and invalid input |
| tracer-steps | Enter on Done | 3.4 ms | 1.7 ms | 18.1 ms | Interrupted jumps, off-node cancellation and a unique current step |

Each new keyboard action was inspected in six poses at half speed. The flight range sample uses Later to translate the whole interval. The boundary test also exercised both time sliders. It checked that changing either endpoint constrains the other, that ten successive moves keep the two-second minimum interval intact, and that five invalid host inputs are rejected without an event. The forced-color check in Chromium hid the drawing and verified all four new state labels at 320 CSS pixels.

The first WebKit run of the reviewed file exceeded the existing six-second settle wait at the end of the Wool Meter rapid test while the gallery suites were also running. An isolated WebKit 26.5 diagnostic repeated `fast(page, "wool-meter")` six times on the same desktop page after selecting the part. Each run reset the recorded frame list, timestamped each `partchange` with `performance.now()` and measured from the seventh event to the end of the last subsequent draw. The six elapsed times rounded to 771, 1153, 1803, 1593, 1386 and 1456 ms. The largest gap between successive draw starts in the last motion reached 181 ms. Each run ended at index 1 with no active loop. This separate stress observation leaves a visible scheduling risk in WebKit. It does not identify the cause of the timeout or change the independent Chromium timing band.

The separate reviewed rerun passed that gate and exposed one differing pixel on the outer curve of the letter O at 120 percent width. Both contours now use explicit sampled corner coordinates. Six alternating normal and reduced trials at the same setting matched exactly. The revised letter shapes received a fresh pose check and the table uses a new isolated sample of the four final sources.

The 28-part workbench measured 348,528 bytes with SHA-256 `22d3627f98bfb25b6faf9937f8d4ca229d62551e77b6bf5d9fdc3abf0f6dac0a`. Chromium 152.0.7977.0, Firefox 153.0 and Playwright WebKit 26.5 each checked the 4 new parts by pointer, keyboard and touch, exact normal and reduced endpoints, idle and simulated suspension, independent HTML downloads, and 8 mounts and disposals from the exported scripts. Search, tag filters, individual score sorts and cutoffs, history, empty state and single mounting covered the catalog. Each engine made 4 keyboard round trips from the lazy contact sheet and checked dark mode, widths from 320 to 1280 CSS pixels, hidden draws and draft recovery. Chromium also checked the new keyboard actions from the source index and compared every record and review against the pack. No unexpected requests or page errors appeared. Chromium axe-core found no violations in the new review states, dark touch credits or sheet. Contrast remained inconclusive in the review checks. The browser and device limits above apply.

## Parts 29–32 · Color harmonies, weekly passes, profile comparisons and a split action

[Raw samples](evidence/palette.json) · [Parent revision](https://github.com/youqing-tju/Aria/commit/cb0bc10560d4b11cc2e08e939d2f4e2696e95ee7)

| ID | Command | First draw median | Draw P95 median | Gap P95 median | Boundary observed |
| --- | --- | ---: | ---: | ---: | --- |
| rose-glass | End on Base hue | 1.8 ms | 1.5 ms | 25.9 ms | North crossing, center dead area, companion swaps and cancellation |
| punch-week | Enter on Tuesday | 10.4 ms | 1.0 ms | 22.5 ms | One move across five cells, backtracking, Escape, outside release and all days |
| ridge-pin | End on Probe position | 1.4 ms | 0.8 ms | 26.1 ms | Pinned value, redirection, disabled duplicate, both ends and a negative difference |
| soda-bar | Enter on Empty | 1.3 ms | 1.4 ms | 26.8 ms | Flavor during both states, trigger focus, first letters, Tab, Escape and outside dismissal |

Reviewed six poses per part from half-speed keyboard sequences. An early narrow forced-color pass wrapped Monday and an automated name check was inconclusive. Each day now includes its full name, with a shortened visible label in forced colors. A follow-up 320 CSS pixel inspection kept the seven abbreviations on one line. Chromium also exercised the text triad, signed elevation and open flavor menu without the painted surfaces.

A Playwright WebKit run exposed a one-pixel RGB difference on the 90° facet. A sweep of all stops then found intermittent edge differences on the outer ring markers. The facet tip now sits slightly farther from the center and the marker outlines use screen coordinates. The revised drawing passed 192 raw pixel comparisons in WebKit (eight returns to each stop), and the regular browser suite compares the PNG before and after a return to every stop.

The 32-part workbench measured 394,566 bytes with SHA-256 `45544fa204c77905eb520ff334c55b0ab4ca04b452d7ebb2c4f5b2383bbb605e`. Chromium 152.0.7977.0, Firefox 153.0 and Playwright WebKit 26.5 each checked the 4 new parts by pointer, keyboard and touch, exact normal and reduced endpoints, idle and simulated suspension, independent HTML downloads, and 8 mounts and disposals from the exported scripts. Search, tag filters, individual score sorts and cutoffs, history, empty state and single mounting covered the catalog. Each engine made 32 keyboard round trips from the lazy contact sheet and checked dark mode, widths from 320 to 1280 CSS pixels, hidden draws and draft recovery. Chromium also checked the new keyboard actions from the source index and compared every record and review against the pack. No unexpected requests or page errors appeared. Chromium axe-core found no violations in the new review states, dark touch credits or sheet. Contrast remained inconclusive in the review checks. The browser and device limits above apply.
