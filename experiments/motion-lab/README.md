# Aria Motion Lab

**100 interactive studies in 10 categories**, including the [first six](preview/gallery.jpg). This is a standalone browser laboratory for a quiet desktop widget. It works offline with fictional data. The product, settings and releases are unchanged.

[![Numbered contact sheet of the one hundred studies, from an eclipse over a lake to a whale outlined in stars](preview/atlas.jpg)](preview/atlas.jpg)

## Explore work by other designers

Browse the [external parts index](external-parts/index.html) in a local checkout. Each field note links to the creator’s demonstration and records what was tried, how the work is credited and which permissions could be verified. See [the field guide](external-parts/) for offline packaging and review methods. These selections are counted separately from the studies, themes and locally authored controls.

## Try individual controls

[Open the Parts workbench](parts/index.html) for separately counted controls with downloadable HTML and JS, independent reviews, primary references and explicit value contracts. The [host guide](parts/README.md) explains how to compose them offline. See [the test record](parts/EVIDENCE.md) for browser coverage and limitations.

## Open the gallery

Open [index.html](index.html) in a local checkout. No build, server, account or package install is needed. GitHub's file viewer shows source. To make a portable copy, run `python3 tools/pack.py /path/to/Aria-Motion-100.html` with a fresh output path.

- **Tiles** lets you play up to six studies together. Play page acts on this page only. The original six occupy page one.
- **Atlas** draws static previews near the viewport. Choose Highlights, At rest, In motion or End state. Open any picture to play one study.
- **List** displays all matching names, gestures and categories without live surfaces. The inspector mounts one study on demand.

Press `/` to focus search. Try `#35`, `drag`, `time` or `original`. Paste `1, 9, 24, 29, 35, 47, 64, 69, 80, 83, 91, 100` for a short tour. Press Enter to open the first match. Combine search and category filters. Star studies, then select **Saved**. Stars stay in this browser when local storage is available. Switching layouts preserves the current values and tuning until reload. The inspector arrows follow the filtered selection. A URL ending in `#whale` opens the last study directly.

## Find a motion by feel

Use **Filters** to select several styles, inputs, techniques, use cases and rendering tags. Choose any term inside one group and combine groups to narrow the result. Try `style:paper`, `motion:fold`, `Sergi Zal` or `origin:original`. The older `original` shortcut still opens the first six. The filter editor can search its tags without changing the gallery. Apply accepts the draft and Escape discards it.

Open [**Credits, tags & review**](preview/credits.jpg) below a demo for creator links, implementation history, separate upstream rights, concrete strengths and limitations and measured timings. See the [portable records](collection/), [review protocol](RUBRIC.md) and [full assessment](ASSESSMENT.md). Filter or sort each provisional scale independently. Visual craft and creativity, rhythm, interaction, and browser performance have no total or shared point budget. Unknown sorts last. Number order and an empty filter return the default tour.

## Compare a theme

Choose **Themes** to explore [animated scenes and coordinated UI motion sets](THEMES.md). Search by creator, tag, mechanism, evidence, name or related study number. Try `clay`, `#1` or `motion:palette-cycling`. Under **Evidence & order**, narrow by code terms or the extent of preview verification, then sort by title or creator within each group. Code and media can have different terms.

For source research, paste a complete evidence URL or combine `repo:metafizzy/zdog` with `style:character`. Try `site:ciechanow.ski` for an author’s domain. The **GitHub evidence** filter separates pinned files, repository links, profiles or Gists, and entries without direct GitHub links. A file can document the engine, a license or a related example. Read its label and scope before reuse.

Open a local picture, then use the inspector arrows to cycle through that theme's comparisons. Close to return to the guide. Your study filters, saved list and order stay in place.

Expand **Compare local reviews** beneath the three studies. Switch between visual quality, rhythm, interaction and performance. Each view reads the same independent notes and trial medians as the inspector. The chosen dimension follows you to the next reference during the session. The panel stays closed until requested. External works have no local grades. Search for `touch exploration` to find the Android time picker example.

Direct links such as [#theme/canvas-cycle](index.html#theme/canvas-cycle) select the local record. These later comparisons are separate from design credits. The guide contains our own observations and locally rendered highlights. External previews open only on request. Check code and artwork permissions independently.

[![Theme guide with three local motion comparisons](preview/themes.jpg)](THEMES.md)

## A first tour

| Study | Try this | What to watch |
| --- | --- | --- |
| 01 · Eclipse switch | Drag the moon almost across the sun, then reverse. | The corona and stars respond to coverage. |
| 09 · Privacy zip | Drag the zipper across the sample code. | The slider separates two interlocking rails. |
| 24 · Constellation search | Focus the preview and type S, K, Y, then Backspace. | Matching stars move while keeping their identity. |
| 29 · Layer peel | Pull from the lower right toward the upper left. | A diagonal fold reveals the underlying report. |
| 35 · Ribbon reorder | Pull Write through all four rows and back. | Neighbors open a gap before the drop. |
| 47 · Pendulum bookmark | Switch pages twice quickly. | The weighted tip trails the bookmark. |
| 53 · Echo undo | Pull the dismissed item back to the left. | The return path points to its old position. |
| 69 · Slack line | Pull either post outward. | A fixed length of lights changes sag. |
| 80 · Cat nap | Tap the sleeping cat. | The pixel pose changes with availability. |
| 83 · Lantern hours | Move across the lanterns. | Lamps and sky share a time signal. |
| 100 · Starlight ferry | Scrub the sky or tap beyond the stars. | A chain of points closes into a whale. |

Open a caption to tune two parameters, change palette, slow down playback, read the design notes or copy a JSON preset. Open [**Trace**](preview/trace.jpg), play a gesture and scrub the captured frames. Return to live leaves the committed value alone.

Use Tab to reach a preview. Buttons accept Space and Enter. Sliders accept arrows, Home and End. Escape cancels an active drag or closes the inspector. Reduced motion follows the system and can also be enabled in the gallery. Settled, hidden and offscreen controls stop requesting frames.

## Find, reuse and verify

- [Theme field guide](THEMES.md) connects independent references for whole scenes and coordinated UI motion to individual local studies. Code and media permissions are listed separately.
- [Full source index](CATALOG.md) lists gestures, endpoints, settings and code for every study.
- [Contact sheets and checks](PROGRESS.md) cover all ten batches. [Collection checks](COLLECTION-CHECKS.md) cover interaction, idle and resource use. [Browser verification](VERIFICATION.md) includes the test setup and the original six-study baseline.
- [Standalone switch](examples/switch.html) demonstrates two-way updates outside the gallery. [Draft time editor](examples/agenda.html) demonstrates why only a validated Apply action should update a full-day schedule.
- [Integration guide](INTEGRATION.md) describes the runtime, plug-in boundaries, tradeoffs and a possible Windows adapter.
- [References and rights](REFERENCES.md) records the design sources and licensing decisions.

The lab's code and drawings are original and covered by the [repository MIT license](../../LICENSE). No third-party fonts, media, analytics, audio or animation libraries load at runtime.
