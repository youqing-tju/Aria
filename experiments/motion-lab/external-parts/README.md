# External parts

A field index of small interactions by other designers and developers. Each record follows one piece on its creator’s page. Different skins of the same mechanism stay together. Larger projects appear only when a specific control can be located and tested in isolation.

Open [index.html](index.html) in a browser from a local checkout. For a single file, use Python 3.10 or newer and a fresh output path.

```sh
python3 pack.py ../External-Parts.html
```

Search terms combine across titles, authors, credits, tags and notes. Try `Kukov metal`, `xjw`, or `hit-testing`. Select a work to give it a stable fragment such as `#torph-range`. Enter opens the first search result. The link at the top of the detail opens the upstream demonstration in a new tab. Reading and filtering the local notes require no connection. Original sites require network access and may change.

## Editorial scope

The index has its own IDs, count and evidence. The [100 studies](../), [165 theme references](../THEMES.md) and [32 local controls](../parts/) have separate histories. An upstream credit in those collections does not make a local implementation the original work.

- Record the original project, specific creator roles, link to the demonstration, a dated observation and instructions for locating the interaction. Use a secondary mention only to locate the primary evidence.
- **Operated** requires a real input and an observed result on the original demo. **Viewed** covers observation without direct operation, such as a creator recording. **Untried** carries no numerical judgment. Test status is scoped to the gesture and variant in the note. A live page today cannot guarantee future availability.
- **Pinned source** identifies immutable files examined in the upstream repository. The site may deploy a different revision. **Creator account** records a first-party description when the implementation is unavailable. Never infer reuse permission from public visibility.
- **Permissive source** means a permissive code grant was found at the stated scope. Check credits, dependencies and media separately. **Project terms** calls out additional conditions. **Unknown** means no suitable grant was verified. Missing proof leaves the work as a link. The Aria license applies to the local index code and original notes only.
- A keyboard observation, a project’s stated approach to motion reduction or a source inspection covers only that check. Integration context, accessibility, functionality and legal scope remain separate from aesthetic judgment.

## Independent review

Use the [lab anchors](../RUBRIC.md) for visual craft and creativity, motion expression and rhythm, and interaction experience. These are provisional editorial impressions from the observed cases. A playful experiment can excel on its own terms. A 9 indicates particularly clear or distinctive behavior, 7–8 a convincing result with a compromise, and 5–6 a significant limitation or need for guidance. A gesture score requires real operation. No aggregate, ranking model or shared point budget is used.

Keep performance and stability **Unknown** unless there is reproducible isolated evidence. The current schema forbids numerical performance grades. Neither perceived smoothness nor timings published by creators substitute for measurements of the selected component. These observations do not establish CPU or memory cost, native Windows behavior, game frame rates or assistive technology conformance.

## Adding evidence

Each batch in [data](data/) wraps a JSON array in a single `works.push(...[...]);` statement so a browser can read it from disk. Load files in filename order before `index.js`. Preserve IDs and publication order. Keep source URLs, observed behavior and editorial assessments separate. Use lowercase tags for material, gesture, technique, technology and context. Recheck the license at the pinned revision before including any code, dependencies or media.

Run `python3 pack.py` to validate records and compute the portable digest without writing a file. [Checks](CHECKS.md) describes the browser suite, the exact observations and its limits.
