# Reviewing a motion study

Proposed lab protocol, 29 December 2026. This is an editorial calibration, open to revision. Every number is provisional. The first three observations are AI-assisted design judgments, independent of the visitor's taste. The fourth describes one browser test rig. No total, weighting, fixed pool of points, utility grade or recommendation rank exists. A playful reward can meet every anchor as well as a precision control.

## Independent anchors

Use whole numbers from 0 to 10. Choose the closest anchor and explain an intermediate judgment with an observed tradeoff. **Unknown** is a missing observation, stored as null, excluded from numeric thresholds and sorted last. Zero requires a documented failure under test.

| Band | Visual, aesthetic and creative quality | Motion expression and rhythm | Interaction experience |
| --- | --- | --- | --- |
| 9–10 | A distinctive idea, readable silhouettes and consistent details at both sizes. A 10 survives both palettes without a notable visual reservation. | The path carries meaning through overlap, reversal and rest. A 10 keeps even rapid changes legible. | The intended gesture is easy to discover, steer and interrupt. Alternate input and recovery feel equally clear. |
| 7–8 | A clear focal point and a convincing metaphor, with a conventional treatment or a small-scale compromise. | Staging explains the change. Some travel, secondary motion or endpoint timing could be more precise. | Reliable control and visible payoff. One mapping, boundary or alternate route takes explanation. |
| 5–6 | Readable but crowded, ambiguous in one state or heavily dependent on text. | Endpoints work, with unclear intermediate motion, uneven pacing or excessive settling. | The action works with guidance. A threshold, hit target or way back is easy to miss. |
| 3–4 | Repeated loss of hierarchy or a hard-to-read state. | The movement frequently obscures its subject or implies the wrong direction. | Repeated guessing or poor recovery interferes with the intended experience. |
| 1–2 | Little of the intended form remains recognizable. | Only a fragment of the path can be followed. | Completion needs a workaround in ordinary use. |
| 0 | Confirmed missing picture. | Confirmed broken transition. | Confirmed unreachable action. |

Visual review considers composition, craft and invention together. Motion review considers the order of visible events and physical expression. Interaction review asks how the piece responds to intentional input, including cancellation, alternate input and repeated action. Compare a playful study with its expressive intent. No penalty applies for serving no business task.

## Performance and stability

The following local cutoffs are proposals for one consistent 60 Hz reference budget. They are independent of platform certification and game frame rates. For each study, measure three separate default commands at 1× in a visible inspector, using one mounted control. Use the median across trials of each statistic. Record click dispatch to completion of the first canvas draw, per-trial P95 drawing cost and P95 animation-frame gap. These measure the script path. The first measure excludes time before click dispatch and all three exclude proof that the pixels reached a physical display. A gap reflects scheduling as well as the work in the tab.

Use the highest tier whose three limits all hold. A fast paint cannot offset a long stall. A missing input, insufficient trials or missing stability checks leaves this dimension Unknown. Reproducible instability is reported separately and limits the tier to 2. Keep the raw evidence, including outliers.

| Provisional tier | First draw ≤ ms | Draw P95 ≤ ms | Frame gap P95 ≤ ms |
| ---: | ---: | ---: | ---: |
| 10 | 8 | 1 | 17 |
| 9 | 17 | 2 | 20 |
| 8 | 25 | 4 | 25 |
| 7 | 34 | 6 | 34 |
| 6 | 50 | 9 | 42 |
| 5 | 67 | 12 | 51 |
| 4 | 85 | 16 | 67 |
| 3 | 100 | 24 | 85 |
| 2 | 150 | 33 | 100 |
| 1 | Completes outside these limits | | |
| 0 | Reproducibly cannot finish | | |

## Procedure and calibration examples

1. Read the study's action, use and source definition. Identify what should change and what should remain still. Inspect the gallery thumbnail, initial frame, intermediate samples and endpoint at inspector scale. Compare normal and reduced endpoints and inspect movement at natural speed. Record a concrete strength and a limitation at the scope observed.
2. Exercise an on-canvas gesture, the alternate keyboard command, cancellation and a rapid sequence. Verify that the same value survives a policy change. Check idle draws, page suspension, and whether switching entries disposes the previous host. A short idle window establishes only the observed interval.
3. Measure on an isolated browser using the same viewport, device scale and playback rate. Keep separate evidence for batch CPU, process RSS, V8 heap, individual draws and animation gaps. Do not attribute process totals to a study. Changing the renderer, runtime or test setup calls for a fresh review.
4. Track rights, functionality, accessibility and integration as validation checks. A passing keyboard test is limited evidence. Manual assistive technology checks, target hardware and native host behavior can remain Unknown.

Before catalog-wide evaluation, the [recovered atlas](https://github.com/youqing-tju/daylight-widget/commit/2deebfb14a210f14012fac5c3f87babcface6546), its interaction tests and its three-pose sheets supplied these calibration examples. Performance was pending the isolated run at calibration time.

| Example | Provisional reading | Evidence and reservation |
| --- | --- | --- |
| [Eclipse switch](preview/atmosphere.jpg) | High visual and motion anchors, upper-middle interaction | The corona and landscape change at the same occlusion boundary. A drag can turn around mid-eclipse. The scenery may attract attention before the small draggable moon. |
| [Ribbon reorder](preview/workspace.jpg) | Upper-middle visual, high interaction | The highlighted row and changing gap identify the drop slot. Only Write moves in this prototype. Test both end rows and returning to the start before release. |
| [Cat nap](preview/pixels.jpg) | High visual, upper-middle interaction | The face and tail convey a state through a tiny sprite. The tap is simple and reversible. Availability still needs the host's text label for unambiguous meaning. |

### Four-study calibration

The [four-study pilot](evidence/calibration.json) followed the protocol above on the recovered offline file. These are working examples of the anchors. The gallery uses the subsequent full run for performance, which can vary with scheduling.

| Study | Visual | Motion | Interaction | Performance | Evidence behind the provisional tiers |
| --- | ---: | ---: | ---: | ---: | --- |
| Eclipse switch | 9 | 9 | 8 | 8 | The last sliver reads at thumbnail size. Drag reversal keeps the moon on its path. Median draw P95 reached 3.9 ms. |
| Ribbon reorder | 8 | 9 | 9 | 9 | The highlight is conventional but the row centers make the insertion slot predictable. Median first draw took 8.1 ms. |
| Cat nap | 9 | 8 | 8 | 9 | Delayed tail motion extends a readable pose change. The availability meaning relies on the label. Median draw P95 was 0.6 ms. |
| Aurora curtain | 9 | 9 | 8 | 5 | Fine rays separate two folds convincingly. Eastward position is easier to read from the status than the sky. The median P95 frame gap reached 49.9 ms in this pilot. |

To repeat the calibration, use the environment in [verification](VERIFICATION.md) and a new output file.

```sh
python3 -B tests/assess.py --only 1,35,80,84 --output /tmp/aria-pilot.json
```

See the [100-study assessment](ASSESSMENT.md) for full-run variation, repeated direct-pointer measurements, outliers and exact reproduction commands.

## Sources for the protocol

- [Apple Human Interface Guidelines, Motion](https://developer.apple.com/design/human-interface-guidelines/motion) informs the tests of optional movement, gesture feedback and cancellation.
- [Material 3 motion](https://m3.material.io/styles/motion) and [motion physics](https://m3.material.io/styles/motion/overview/how-it-works) inform the distinction between spatial movement and secondary effects.
- [Nielsen Norman Group on UI animation](https://www.nngroup.com/articles/animation-purpose-ux/) motivates checking where the eye goes and whether movement competes with the main action.
- [Chrome DevTools performance reference](https://developer.chrome.com/docs/devtools/performance/reference/) informs the boundary between scripting, frame scheduling and rendering. The thresholds above are local judgments.
- [WCAG 2.2](https://www.w3.org/TR/WCAG22/) informs keyboard, focus, alternative input and motion checks. This protocol makes no conformance claim.
