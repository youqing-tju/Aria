# External parts checks

## Reproduce the local checks

From this directory, use Python with Playwright and its browser binaries. These are test tools. The index itself has no runtime packages.

```sh
python3 pack.py ../External-Parts.html
python3 tests/check.py ../External-Parts.html --engine chromium
python3 tests/check.py ../External-Parts.html --engine firefox
python3 tests/check.py ../External-Parts.html --engine webkit
```

Use `--axe /path/to/axe.min.js` for optional local WCAG tag scans, `--executable /path/to/browser` for a local binary, or `--packed-only` to check the portable file alone. Test with a fresh build. The suite compares the input bytes before opening the file.

The suite opens the index from disk at 1280 × 840 and 320 × 740. It selects every work, checks links against the records without following them, inspects each independent review, verifies the tag and metadata facets, combines queries, exercises sort and numeric thresholds, checks Unknown, walks browser history, reloads a fragment and checks keyboard selection and return. The suite blocks HTTP(S) and fails on any non-file request. A successful local check cannot establish that external pages are available.

Browser runs here used Python Playwright 1.62.0 on Linux, Chromium 152.0.7977.0, Firefox 153.0 and Playwright WebKit 26.5. This is engine coverage only. No Safari, physical device or native Aria certification was performed. A separate Chrome session was used to operate the creators’ demos. The notes in each record provide replay steps and limitations. No timing benchmark was run on third-party pages.

## 2026-12-31 · 01–05 · Direction and contact

| Work | Action observed on the creator’s site |
| --- | --- |
| Elastic Progress | Pointer on green and Space on blue, through Done on both simulated runs. |
| Torph range labels | Drag minimum toward a fixed $68, decrement with Left, drag apart. |
| Noho awards list | Keep the pointer stationary. Scroll one award down and reverse the handoff. Other product imagery was incomplete. |
| React Dial Knob | Drag Donut, Silver and HighContrast. Check Up on Donut and Down on Silver. The two remaining skins are untried. |
| Flipside | Left and top presses, each followed by No. No affirmative action taken. |

Five live observations, four pinned sources, two permissive source scopes, one project-specific restriction and two unknown grants. All five are links only. No artwork or implementation was copied. No performance scores were assigned.

Both entry points passed on all three engines, including all five records and 42 facet values per entry point. Chromium axe-core 4.14.1 reported no violations for the selected WCAG tags on the two sampled layouts per entry point. This scan covers the local index only. The initial WebKit run failed at file navigation with Playwright offline emulation enabled. A controlled pair of runs reproduced the failure on both files only with that flag. The successful WebKit tests blocked HTTP(S) explicitly and observed zero non-file requests. Chromium and Firefox also used offline emulation.

The unchanged lab passed `node tools/metadata.cjs --check`, `node tools/themes.cjs --check` and `node parts/tools/verify.cjs` from the parent directory. The checks identified 100 studies, 165 themes and 32 original controls.

Portable file size 35,078 bytes. SHA-256 `4b9faa331f19b00a51c16efe3c7126c6f583a4563f4624a5ea2f895043f353ed`.

## 2026-12-31 · 06–09 · Boundaries and states

| Work | Scope of direct observation |
| --- | --- |
| Horizon | Large Toggles.dev sample. Pointer, Space and two Enter presses. The exposed name stayed the same and aria-pressed was absent. |
| Elastic Slider | Original iframe linked by Build UI. Drag beyond both ends. End gave 100, Left 99, Home 0 and Right stayed at 0. |
| Hold to Delete | First tutorial sample with early pointer release and interrupted Space holds only. The external post was linked by the author. |
| Wind Toy | Viewed the original MIT file in a local browser. The SVG has no gesture. Its interaction and performance ratings remain Unknown. |

Nine works in all, eight operated and one viewed. Seven pinned sources. Four permissive code scopes, one project-specific restriction and four unknown grants. The only offline original is Utkarsh Verma’s SVG. Its file and full license match upstream blobs `0300b73acdc2c5e82676b07ac3f97f4a056fcf4f` and `36abd508ef49414ba8be247357fad412d03d438f` at revision `abfa05c49acf005b8b1e0ef8eb25a67a7057eb20`. The [notice](assets/n3r4zzurr0/svg-spinners/LICENSE) travels with the asset and the portable file. No other upstream code or artwork was included.

Both local entry points passed on all three engines for all nine records and 62 facet values per run. The SVG was absent by default, rendered different frames on demand and was removed on stop and on a synthetic pagehide event. The portable file’s embedded bytes and license matched the source files. Initial Chromium test code used a string predicate rejected by the page security policy. The corrected check reads native image properties without relaxing that policy. Chromium axe-core scans of the index returned no violations at the two sample widths.

In a separate reduced-motion run, navigating away with one image playing and returning left zero images in all three engines. WebKit also reported zero images during the trusted hide and visibility events. Two headless Chromium tabs did not produce a visibility change by switching focus. No background CPU or device performance is inferred from these checks.

Portable file size 52,857 bytes. SHA-256 `a4f3791f7150b9672aca5af55c0a0050c44fcd173d529729d2f1585a97f852b6`.

## 2026-12-31 · 10–12 · Continuity

| Work | Replay and limits |
| --- | --- |
| Plucked underline | Fresh pointer entry and the creator’s inspector. Compare early curves to the 480 ms region. Direct jumps did not reliably reveal a line. Right advanced the inspector and Home reset it. |
| RollDate | Range tab, December 30 through January 2. The selected run survived wheel reversal and remained intact when the next-month button brought it to the top. |
| Animated List | In Build UI’s sample, archive rows 2, 3 and 5 at 0.1×. Seven remained in order. Space selected a surviving row at 1×. |

All three are links. Two have MIT code grants and one has no verified redistribution grant. The deployed builds were not matched to commits. No performance measurements were taken.

All 12 works and 76 facet values passed at both widths in the portable file on all three engines and the checkout on Chromium. The Chromium axe scans found no violations in the sampled views.

Portable file size 62,057 bytes. SHA-256 `310339d59b71d244e6a95c5888f577ceae2f5e032f433e94671232cdfabb1a58`.

## 2026-12-31 · 13–17 · Material and action

| Work | Replay and limits |
| --- | --- |
| Boarding pass | Right reached 10%, then a drag held 54%. Continued tearing, release and Reattach gave distinct statuses. Placeholder and font terms are separate. |
| Checkboxland Pulse | The project gallery showed thumbnails only in this run. On the author’s standalone page, clicking between words, clicking a corner and pressing Space took the checked count through 78, 582, 78 and 582 across 660 cells. |
| Radial menu | Kravets’ focus demo opened five actions. Tab went to the heart. Escape left the fan open. Clicking the blank preview collapsed it. |
| Slide to Confirm | Alarm simulation only. An early release returned to zero. Right gave 10, Home gave 0 and the full slide gave 100 and Stopped before resetting. Optical refraction was not verified. |
| Realistic Red Switch | Traced a secondary Pen to Kadosh’s own tutorial, which cites Apostol’s design. Repeated the lower and upper presses and Tab in Kadosh’s original Pen. Tab left the preview. |

Five more links. Three have pinned MIT sources. Two creator Pens have mutable code and platform-level terms. Do not transfer the platform’s policy to upstream designs or separate assets.

The first WebKit run lost focus after browsing the list and exercising the filters. Isolated Enter tests passed 25 times. Instrumenting the complete route exposed 115 attempted history writes, seven errors and a browser limit of 100 writes in ten seconds. Filtering now clears an excluded selection once. Only an explicit visit sets a record fragment. Replaying the complete route produced 20 writes with zero errors. The regression suite checks the selected fragment as filters change and after Enter and Reset.

Both local entries passed on all three engines with all 17 works, both widths and 102 facet values. Chromium’s sampled axe scans reported no violations. No performance grades were inferred from the browser tests.

Portable file size 77,607 bytes. SHA-256 `e4845ca309c1aa0f33e0c614e77b9de33fbff5098a7aff07a7b7b8436e54f6ec`.

## 2026-12-31 · 18 · Moving eclipse

Operated [Hamzeh Ghoreyshi’s switch](https://interactive-day-night-toggle.vercel.app/) in Chrome. A click exposed the sun from under the moon. Reversing with Space and Enter before the clouds finished still restored daylight. Another Space settled at night. The publisher’s GitHub link, MIT notice, inline drawings, stylesheet and event paths were checked. The [reproduction notes](README.md#reproduce-the-moving-eclipse) distinguish this work from other day and night studies. The remote deployment was not byte-matched to the repository.

The extraction tool reproduced the licensed excerpt from four verified inputs. Its SHA-256 is `61db91d64e26fca6c341a3c7480ac04ff2b01204d72a0e8d6ae26d31868d7a6d`. The full MIT notice matches upstream blob `4354bcc0a9f3bd855b872f5a57e962ecc9296c35`. The preview is an isolated document with only its reviewed script enabled. It has no network dependencies.

A direct visit at 980 × 780 initially put the new frame below the viewport. Chromium could not click the control there and WebKit left the page in preload. Opening a sample now scrolls it into view by the nearest edge. The revised checks assert at least 98% frame visibility at the sampled sizes. Run `python3 tests/day_night.py ../External-Parts.html --engine chromium` and substitute `firefox` or `webkit` to compare outcomes.

All three engines passed normal and reduced-motion tests of the portable file at 980 × 780. After a reversal and another press, the checked state, sun and sky opacities, disk side and all three cloud positions agreed for night, day and night. No running scene animations were observed at the reduced endpoints. Changing entries removed the frame. An additional 320 px check in each engine observed the child frame detach when filtering to Kukov. The open original animates at rest in normal mode. No resource or frame-rate estimate follows from these checks.

Both local entry points passed in all three engines for 18 works, both suite widths and 108 facet values. Chromium axe scans of the selected index views reported no violations. This is not an accessibility audit of the embedded work. The portable file includes one intact SVG and one licensed excerpt. The other 16 items are links.

Portable file size 103,395 bytes. SHA-256 `cccd08ba158060b1090975dd71881e6f687c2f171b6fc14f333232a32527820c`.

## 2026-12-31 · 19–22 · Gesture details

| Work | Observation in the creator’s demo |
| --- | --- |
| Graph Slider | Scrubbed the first chart from 8:35 AM to 7:35 and back. Some interior samples returned to 8:05. The author credits Family and Siddhartha separately. No asset rights inferred. |
| Tuggable Light Bulb | A long pull from the bead lit the room, a short pull kept it lit and a diagonal pull turned it off. No audio assessment. |
| Particle Effects for Buttons | The original Bookmark dispersed from its bottom edge. Space on rewind restored it but left focus on a transparent control. Pixel bloom already cites the project as inspiration. The project terms restrict redistribution as supplied. |
| Animated Search Interaction | Orbit survived loss of focus. Clearing the field and moving focus away restored the lens. No query submitted. |

All four are links. The Cuberto inspiration was checked against the original Dribbble page. The two public Pens have platform terms and mutable source. No production or performance claims follow from these trials.

All 22 records and 121 facet values passed at both widths in the portable file in Chromium, Firefox and Playwright WebKit. The checkout passed in Chromium. The sampled Chromium axe checks found no violations in the local index.

Portable file size 115,286 bytes. SHA-256 `c862c5f9a27862c9a7825900c68035b15fa52eda43ebf1993e6e758172304dfb`.

## 2026-12-31 · 23–26 · Reading motion

| Work | Replay and limits |
| --- | --- |
| Radial Color Picker | The Basic example wrapped from 359 to 0. Enter closed on blue and a click reopened it near 215°. A drag and Page Up yielded approximately 90 and 100. The credited AngularJS project has a separate author and MIT notice. |
| Trefoil | Viewed mark 20 in LDRS. Size 50 to 150 and Stroke Length 0.15 to 0.25 changed the preview. Escape returned focus to Trefoil. The loader itself is passive, so its interaction score is unknown. |
| Swipeable List | With full swipe off, a short pull receded. Pulling past halfway parked two actions. Opposite trays on adjacent rows stayed open independently. No action or real data mutation was requested. |
| Download Button | Space started the simulated transfer. At 45% and 68% the three readings agreed. A click after 100% reset the simulation. The visible Downloaded and accessible Download labels diverged. |

Checked the four original sites in Chrome and pinned the relevant implementation files and MIT notices. These records are links only. No external package, portrait, font or design file is included. There are no performance measurements for these works.

The portable file passed in Chromium, Firefox and Playwright WebKit for all 26 records and 133 facet values at both widths. The checkout also passed in Chromium. Chromium axe scans found no violations in the sampled local views.

Portable file size 129,207 bytes. SHA-256 `6d286b709fcc33bbc8a4f8972d7d3a13e350c1ec92e83a599223e61e106e0a35`.

## 2026-12-31 · 27–28 · Two unmodified status drawings

- **Bell Alert Loop** by Vjacheslav Trushkin. Sampled the pinned SMIL file in Chromium from its short initial mark through a second swing. The housing finishes drawing before the alert mark. The clapper trails the body. The mark pulses while the bell holds.
- **Ball Triangle** by Sam Herbert. Watched all three rings close and reopen the empty triangle over multiple turns in Chromium. The dark backing belongs to the viewer. The pinned file still contains its white strokes and credit. No claim about the historical showcase site.

Both are viewed works. No direct gesture or performance grades. Verified the individual Git blob IDs of both drawings and both complete MIT notices before packing. Neither drawing loads other inputs. All three intact SVGs now have independent pins and file digests. For each, a local negative test rejected a changed path, author, revision, two incorrect blob IDs and two changed byte streams even when their catalog blob IDs matched the edits.

At 320 × 740 in Chromium with reduced motion requested, neither new image loaded until Enter. Both remained legible in samples with normal and forced colors. Space removed the image. These checks concern the viewer. The original artwork still runs when explicitly played.

The checkout and the portable file passed in Chromium, Firefox and Playwright WebKit for all 28 records and 138 facet values at both widths. Chromium axe scans found no violations in the sampled local views.

Portable file size 143,400 bytes. SHA-256 `ea7d055b7b7abf3505f8e7b7c335cf46b855cd51052ebbff9b4564a119f41c56`.
