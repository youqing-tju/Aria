# External parts

A field index of small interactions by other designers and developers. Each record follows one piece on its creator’s page. Different skins of the same mechanism stay together. Larger projects appear only when a specific control can be located and tested in isolation.

Open [index.html](index.html) in a browser from a local checkout. For a single file, use Python 3.10 or newer and a fresh output path.

```sh
python3 pack.py ../External-Parts.html
```

Search terms combine across titles, authors, credits, tags and notes. Try `Kukov metal`, `xjw`, or `hit-testing`. Select a work to give it a stable fragment such as `#torph-range`. When filtering hides that choice, the fragment clears. Previews do not write a new fragment on each change. Enter opens the first search result. The link at the top of the detail opens the upstream demonstration in a new tab. Reading and filtering the local notes require no connection. Original sites require network access and may change.

Use **Access** to distinguish links, offline originals and licensed excerpts. **Play original SVG** loads an unmodified upstream asset. **Try licensed excerpt** opens a reviewed component from its author’s code. Both start closed. Close the preview, change works or hide the page to unload it. The license link in the checkout opens the notice file. The portable version carries the full notice beneath the same credit.

## Editorial scope

The index has its own IDs, count and evidence. The [100 studies](../), [165 theme references](../THEMES.md) and [32 local controls](../parts/) have separate histories. An upstream credit in those collections does not make a local implementation the original work.

- Record the original project, specific creator roles, link to the demonstration, a dated observation and instructions for locating the interaction. Use a secondary mention only to locate the primary evidence.
- **Operated** requires a real input and an observed result on the original demo. **Viewed** covers observation without direct operation, such as a creator recording. **Untried** carries no numerical judgment. Test status is scoped to the gesture and variant in the note. A live page today cannot guarantee future availability.
- **Pinned source** identifies immutable files examined in the upstream repository. The site may deploy a different revision. **Creator Pen** points to an author’s editable CodePen example and its first-party context. It has no immutable revision here. **Creator account** records a first-party description when the implementation is unavailable. Never infer reuse permission from public visibility.
- **Permissive source** means a permissive code grant was found at the stated scope. Check credits, dependencies and media separately. **Project terms** calls out additional conditions. **Platform terms** links the host’s policy for public examples. Verify the individual work, its current notice, design credits and external dependencies before reuse. Those records remain links. **Unknown** means no suitable grant was verified. Missing proof leaves the work as a link. The Aria license applies to the local index code and original notes only.
- A keyboard observation, a project’s stated approach to motion reduction or a source inspection covers only that check. Integration context, accessibility, functionality and legal scope remain separate from aesthetic judgment.

## Independent review

Use the [lab anchors](../RUBRIC.md) for visual craft and creativity, motion expression and rhythm, and interaction experience. These are provisional editorial impressions from the observed cases. A playful experiment can excel on its own terms. A 9 indicates particularly clear or distinctive behavior, 7–8 a convincing result with a compromise, and 5–6 a significant limitation or need for guidance. A gesture score requires real operation. No aggregate, ranking model or shared point budget is used.

Keep performance and stability **Unknown** unless there is reproducible isolated evidence. The current schema forbids numerical performance grades. Neither perceived smoothness nor timings published by creators substitute for measurements of the selected component. These observations do not establish CPU or memory cost, native Windows behavior, game frame rates or assistive technology conformance.

## Adding evidence

Each batch in [data](data/) wraps a JSON array in a single `works.push(...[...]);` statement so a browser can read it from disk. Load files in filename order before `index.js`. Preserve IDs and publication order. Keep source URLs, observed behavior and editorial assessments separate. Use lowercase tags for material, gesture, technique, technology and context. Recheck the license at the pinned revision before including any code, dependencies or media.

The [assets directory](assets/) preserves original paths below each repository name. Include only files with permission for redistribution, a complete notice and a dependency review. Record the upstream file and license URLs at one commit and both Git blob IDs. For an intact SVG the packer checks the pinned revision, author, image and notice against an independent SHA-256 allowlist and admits only inspected declarative elements. For an excerpt it checks the local artifact, an independent SHA-256 allowlist, the complete notice and links to the reviewed inputs. A link is sufficient whenever rights or provenance remain uncertain.

### Unmodified SVGs

| Upstream file | Creator and complete notice | What to watch |
| --- | --- | --- |
| [Wind Toy](assets/n3r4zzurr0/svg-spinners/svg-smil/wind-toy.svg) | [Utkarsh Verma, MIT](assets/n3r4zzurr0/svg-spinners/LICENSE) | Curl in the gaps between blades |
| [Bell Alert Loop](assets/cyberalien/line-md/svg/bell-alert-loop.svg) | [Vjacheslav Trushkin, MIT](assets/cyberalien/line-md/license.txt) | Delayed clapper and separate pulse |
| [Ball Triangle](assets/SamHerbert/SVG-Loaders/svg-loaders/ball-triangle.svg) | [Sam Herbert, MIT](assets/SamHerbert/SVG-Loaders/LICENSE.md) | Inversion of the apparent triangle |

These images have no external dependencies. The index places a dark background behind Herbert’s white strokes. It leaves all three files intact, including comments. Each license travels with its file. The notes link to the upstream bytes. These are passive loops, so playing a preview does not earn an interaction score.

### Reproduce the moving eclipse

The [Day Night Toggle](https://github.com/HamzehGhoreyshi/interactive-day-night-toggle/tree/c47d84e47a08cbfb1e7eca49cc71015df24762eb) is Hamzeh Ghoreyshi’s published implementation. The page also credits Claude. The [instructions for reuse](https://github.com/HamzehGhoreyshi/interactive-day-night-toggle/blob/c47d84e47a08cbfb1e7eca49cc71015df24762eb/README.md) describe the standalone button and optional star count. The excerpt preserves the [stage and SVG drawings](https://github.com/HamzehGhoreyshi/interactive-day-night-toggle/blob/c47d84e47a08cbfb1e7eca49cc71015df24762eb/index.html#L12-L88), all of [style.css](https://github.com/HamzehGhoreyshi/interactive-day-night-toggle/blob/c47d84e47a08cbfb1e7eca49cc71015df24762eb/style.css) and lines 1–4, 14–22 and 27–41 of [script.js](https://github.com/HamzehGhoreyshi/interactive-day-night-toggle/blob/c47d84e47a08cbfb1e7eca49cc71015df24762eb/script.js). It omits the page footer, icon files and updates, and the request for the repository star count. No external library, font, image file or service is needed. The [MIT notice](assets/HamzehGhoreyshi/interactive-day-night-toggle/LICENSE) travels with the excerpt and is also inside its HTML.

From a local checkout of that exact upstream commit with LF line endings, run the following inside the external parts directory. The extraction tool checks each input hash and writes a fresh directory.

```sh
python3 tools/extract_day_night.py /path/to/interactive-day-night-toggle ../eclipse-check
cmp ../eclipse-check/excerpt.html assets/HamzehGhoreyshi/interactive-day-night-toggle/excerpt.html
cmp ../eclipse-check/LICENSE assets/HamzehGhoreyshi/interactive-day-night-toggle/LICENSE
```

The index creates a sandboxed frame only when requested. Its policy allows the reviewed script by hash, inline styles and no remote dependencies. It has no same-origin privilege. The original night sky twinkles while open. Reduced motion follows the upstream rules. This is a separate work from the lab’s Eclipse and the Sergi Zal reference.

Run `python3 pack.py` to validate records and compute the portable digest without writing a file. [Checks](CHECKS.md) describes the browser suite, the exact observations and its limits.
