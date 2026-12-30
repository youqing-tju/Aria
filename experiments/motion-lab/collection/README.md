# Motion collection data

The [interactive index](../CATALOG.md) and this directory use the same stable study IDs. The collection works offline with no package manager, remote font, analytics, ranking service or runtime request. The data can be extracted without loading the gallery.

## Inventory and rights

Reviewed 29 December 2026 against the [initial attribution record](https://github.com/youqing-tju/Aria/blob/413088c0d8df70d4f9af44b6888ddbc8c3f5bd70/experiments/motion-lab/REFERENCES.md) and the [complete implementation record](https://github.com/youqing-tju/Aria/blob/2deebfb14a210f14012fac5c3f87babcface6546/experiments/motion-lab/REFERENCES.md).

| Unit | Count | Evidence |
| --- | ---: | --- |
| Interactive studies | 100 | Ten groups of ten, each with an introduction commit and a pinned implementation |
| Project originals | 95 | 94 extension sketches plus the original four-slot orbit. General interaction advice and comparisons remain credited. |
| Independently reimplemented from inspiration | 5 | Eclipse switch, Focus key, Time lens, Pixel bloom and Edge pocket, with seven specific design references |
| Licensed reuse of third-party code or media | 0 | The lab draws its own assets and ships no upstream runtime code. |
| Unresolved implementation origin | 0 | The original batch commits and the project authorship record support each classification. |
| Studies with external references | 14 | Five above plus nine with context, techniques or comparisons only. The other 86 have no external item attributed. |
| Distinct external records | 19 | All 19 rechecked against primary pages, repository files or the original video. The X embed played in a live browser. |
| Page or media license unknown | 15 | Four of 19 documents have confirmed terms. A site's public availability does not grant a reuse license. |
| Linked code with explicit terms | 4 | Two MIT, one ISC and one custom restriction on redistribution as-is. None bundled. |

A project original describes the recorded creation of this implementation and motion concept. It makes no claim to have invented a familiar physical metaphor, mathematical principle or general interaction pattern. A technical or comparison link does not establish design lineage. Keep unverified material link-only. Do not download another site's assets for an offline build. The registered author of a referenced work is separate from the lab contributors. The [project MIT license](../../../LICENSE) applies to this collection's own code, observations and drawings.

## Portable records

- [studies/](studies/) contains one independent object per stable `id`, grouped for review. Keep `no`, `id` and a consumer's saved IDs stable across reordering, files and translations. `introduced` identifies the first implementation commit. Join `source` to the pinned project, revision and folder in [sources.json](sources.json).
- [sources.json](sources.json) contains creators, links, rights scopes, license evidence and the implementation record. Each study's `references` maps roles to registry IDs. The roles are inspiration, context, comparison and technical. An empty object preserves the absence of substantiated external references. The schema reserves `unverified` for incomplete provenance and blocks `licensed` until a specific reuse and notice review is added.
- [themes.json](themes.json) holds separately curated scenes and UI motion sets. Each stable ID has one kind, creators, a preview with its verification status, a primary source, evidence, distinct code and media rights, and a viewing prompt. Its `related` array maps to local studies as comparisons only. The [theme field guide](../THEMES.md) is generated from those records. An `interaction` check describes a gesture or playback observed directly in `checkNote`. A `page` check confirms the preview page or its application shell. Playback may still need a live browser, sound settings or a capable GPU. An `author-link` check confirms the referring page only. The gallery uses `#theme/<id>` to keep navigation separate from study IDs. Code status distinguishes scoped permissive notices and public domain dedications, copyleft, declarations, restrictions, conflicts and unknown terms. The media field separately records any known terms for documentation, images or other assets. GitHub file links for license evidence use checked revisions.
- The offline guide indexes destinations from the preview, source, license evidence and supporting URLs on first open. `site:` accepts a hostname and includes subdomains. `repo:` accepts an exact GitHub owner or owner/project pair, case-insensitive. A pinned file uses a full 40-digit revision under `/blob/`. The filter shows one group per row, preferring a pinned file over a project link, then a profile or Gist, then no direct GitHub link. Pages domains alone establish no repository link. These groups describe the destinations, independently of the recorded rights and preview checks.
- [tags.json](tags.json) defines stable, namespaced keys and display labels. Every study has five nonempty arrays for style, interaction, motion, use and technology. Selectors match any selected term inside a facet and require every active facet. Curated tags describe distinguishing inputs and techniques. The study action documents the exact gesture. Intent separates functional, playful and decorative studies without assigning value to usefulness.
- `review` records three separate provisional judgments, their observations and a limitation. [Browser measurements](../evidence/assessment.json) supply the fourth dimension using [the rubric](../RUBRIC.md). Missing values use JSON null. No weighted score is stored or calculated. The runtime copy includes the measured values beside each ID.
- License, input behavior, accessibility and host readiness have separate checks. The [browser verification](../VERIFICATION.md) and [integration notes](../INTEGRATION.md) document their scope. Passing the browser checks does not certify an assistive technology or a Windows host.

## Build and audit

From the lab directory with Node and Python installed, edit the JSON, regenerate the local runtime and run the checks. The optional history check requires a full clone of this branch.

```sh
node tools/metadata.cjs
node tools/metadata.cjs --check
node tools/themes.cjs
node tools/themes.cjs --check
node tools/metadata.cjs --json > /tmp/aria-motion-collection.json
python3 -B tests/provenance.py
node --test tests/*.test.cjs
```

For a new curation batch, save the previous `themes.json` outside the checkout, then run `python3 -B tests/themes.py --entry /path/to/gallery.html --changes-from /path/to/previous.json`. The browser checks every packed record against the manifest and all tag results. It visits the comparison links of changed records, including additions. A missing prior ID fails the test. Omit the last option to exercise every comparison.

The compiler verifies exact identity and order against the actual gallery, checks source line anchors, retains every previous citation, validates tags and evidence, and refuses to associate old timings with a changed engine. The generated [metadata script](../src/metadata.js) lets the single-file gallery run directly from disk. The `--json` export includes the join tables, not any visitor data.

## Future portability

A future separate repository could carry this directory, the shared renderer modules, evidence and MIT notice, retaining the history pins. A later opt-in local recommender could use the five tag sets and intent to diversify choices without uploading history. Neither feature is implemented. Different downloaded HTML filenames may have separate storage. A future explicit favorites JSON exchange should export stable IDs only, preview merges and unknown IDs, and test restore across two differently named offline files with disjoint storage. Current stars continue to use the existing local key.
