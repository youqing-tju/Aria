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
