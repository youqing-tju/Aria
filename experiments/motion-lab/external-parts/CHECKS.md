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
