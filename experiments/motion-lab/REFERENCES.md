# Design references and rights

Reviewed on 29 December 2026. The gallery, formulas as implemented, control drawings, landscapes, glyphs and pixel routes were written for this lab. The [repository MIT license](../../LICENSE) covers these files. The preview is a browser capture of this code. The operating system supplies fonts at display time.

The references below informed design choices. No source files, screenshots, videos, textures, typefaces, logos, private images or code snippets from them are included. A public demonstration conveys an idea. This project claims no license to redistribute its media. Any third-party license listed below belongs to the cited upstream project.

The [source registry](collection/sources.json) and [per-study records](collection/studies/) distinguish external inspirations, general context, technical sources and later comparisons. The [inventory](collection/README.md) counts both studies and reference records. The six studies below were the first six by date. The term “original” in older gallery shortcuts refers to that batch.

The original X embed was viewed in the first round. After a text-only recheck failed, a live browser confirmed the author, the post dated 27 December 2026 and playback of the 12-second clip. The light falls as the moon crosses the sun and stars sweep into arcs. Apoorv Darshan's repository has an [MIT notice](https://github.com/apoorvdarshan/eclipse-toggle/blob/f8d686c20eb53c384facf3fdeb6eaadd75d97399/LICENSE). His credit to @matteodotsui is an indirect attribution. The Codrops article credits Luis Goncalves while the [repository credits Luis Manuel](https://github.com/codrops/ParticleEffectsButtons/blob/f9f96d5581048d73629104b23194835eea325f3a/README.md#license) and restricts redistribution as-is. These findings affect attribution and link scope only. No media, code or port from those projects ships here.

The [theme guide](THEMES.md) collects later comparisons with whole scenes and coordinated interfaces. The pictures in the guide are stills of this lab's studies. Each source has separate rights checks for code and media. For example, Canvas Cycle excludes the paintings from its engine grant, and Folio 2025 includes conflicting file and package declarations. No external theme is bundled.

## Collection extensions

The additional studies in the [index](CATALOG.md) are original motion sketches. Their physical references include a rubber stamp, rocker switch, zipper, lamp cord, interlock, ticket, magnetic connector and folded paper. The soft selector uses an independently constructed union of circular paths and a tapered neck. The engineering references below apply across the collection. No new third-party assets or runtime libraries were used. Contact sheets are rendered directly from these study definitions. Generated colors, noise and paths use the same MIT license as the study code.

### Layout and identity

- [Mike Bostock on object constancy](https://bost.ocks.org/mike/constancy/) is a useful comparison for Cohort morph and Ribbon reorder. Keep an element's identity while moving between layouts. The lab uses stable array indices and independent geometry for the same sixty sessions.
- [Paul Lewis on FLIP](https://aerotwist.com/blog/flip-your-animations/) and [Chrome's View Transition API overview](https://developer.chrome.com/docs/web-platform/view-transitions/) provide two alternatives for Shared horizon in DOM applications. The canvas study computes both layouts directly. No snapshots or library code are imported.
- [MDN on shape-outside](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/shape-outside) describes standard exclusion shapes around floats. Flow around draws both sides by computing circle chords for each line. It illustrates geometry only. A text editor would need selection, shaping, script direction and line breaking.

### Mechanical sketches

[Wolfram MathWorld on the catenary](https://mathworld.wolfram.com/Catenary.html) provides the ideal cable shape used in Slack line. [Glenn Fiedler on spring physics](https://gafferongames.com/post/spring_physics/) provides a reference for force, damping and equilibrium. The studio retains the lab's own analytical solver. The other mechanical studies use original projections of elementary geometry, free fall, volume balance and contact separation. Their phase is a reversible parameter. A viewer-controlled spring maps elapsed time to that parameter. The sketches illustrate motion principles and are unsuitable for instrument calibration. No external source code or artwork was copied.

### Programmed pixels

- [Red Blob Games on graph search](https://www.redblobgames.com/pathfinding/a-star/introduction.html) illustrates a frontier, distances and paths. Route finder uses unit steps and its own grid, queue and predecessor map.
- [MathWorld on Rule 30](https://mathworld.wolfram.com/Rule30.html) describes elementary cellular automata. Cell garden interprets an even rule number one neighborhood at a time.
- [Joel Yliluoma on dithering](https://bisqwit.iki.fi/story/howto/dither/jy/) discusses alternatives to ordered thresholding. Two-ink press uses the standard small Bayer matrix with an original procedural landscape. No external image, font, color sample or implementation is included. The van, cat, fish and status letters are drawn from original cell definitions or procedural formulas.

## First six studies

| Study | Reference and observation | Independent implementation and rights |
| --- | --- | --- |
| Eclipse switch | [Sergi Zal's original post](https://x.com/sergizal/status/2137166712927592644) and [public video embed](https://platform.twitter.com/embed/Tweet.html?id=2137166712927592644) show the moon masking a light and a field of stars becoming visible. The 12-second embed was viewed directly. [Apoorv Darshan's Eclipse Toggle](https://apoorvdarshan.com/projects/eclipse-toggle) explores continuous drag and shared lighting. | A spherical gradient occluder moves over a hand-drawn lake with procedural ridges. Two cached skies blend using the overlap area of two discs. A moving highlight marks the last visible edge. No reuse rights assumed for either demonstration. |
| Focus key | [Olivier Larose's magnetic button](https://blog.olivierlarose.com/tutorials/magnetic-button) links pointer offset to attraction. [Josh Comeau's 3D button](https://www.joshwcomeau.com/animation/3d-button/) separates the button face from its base. His [shadow study](https://www.joshwcomeau.com/css/designing-shadows/) explores elevation with layered shadows. | The hit target stays fixed. A bounded radial falloff moves the cap and a separate pressure spring changes travel. Two polygons separate into pause bars. Articles used as design references only. |
| Task orbit | [Rauno Freiberg on interaction design](https://rauno.me/craft/interaction-design) discusses how gestures communicate intent. [D3's collision constraint](https://github.com/d3/d3/blob/main/docs/d3-force/collide.md) provides a useful comparison for circles moving in free space. | A four-slot ellipse and depth ordering replace pairwise collision work. Rear bubbles can pass behind front ones. The article is a visual reference. The unused d3-force repository carries an [ISC notice](https://github.com/d3/d3-force/blob/main/LICENSE). |
| Time lens | [Mike Bostock's fisheye demonstration](https://bost.ocks.org/mike/fisheye/) illustrates preserving context during local magnification. [WAI's slider pattern](https://www.w3.org/WAI/ARIA/apg/patterns/slider/) informed the keyboard contract. | Each side of the cursor uses a normalized rational projection. The inverse selects the displayed tick. The lower ruler stays linear and vertical pointer displacement controls precision. No D3 plug-in, code or figure is included. |
| Pixel bloom | [Luis Gonçalves on Codrops](https://tympanus.net/codrops/2018/04/25/particle-effects-for-buttons/) and the [related repository](https://github.com/codrops/ParticleEffectsButtons) explore breaking solid UI into particles. | Cells are generated from radial petal masks, a hand-authored leaf and deterministic routes. A single scalar reverses every cell. The article and demo were treated as references only. No redistribution rights assumed. |
| Edge pocket | [Emil Kowalski's drawer notes](https://emilkowal.ski/ui/building-a-drawer-component) describe resistance, release velocity and the cost of large gesture updates. The related [Vaul project](https://github.com/emilkowalski/vaul) has an [MIT license](https://github.com/emilkowalski/vaul/blob/3e97aac6a38e4481bade71d7233ed6002e80f9b0/LICENSE.md). | A curved grip follows the pointer height. Four clipped canvas strips shear and shade in alternating directions. A bounded release projection decides the endpoint. No Vaul code, dependency or visual asset is included. |

## Engineering references

- [Popmotion's spring documentation](https://github.com/Popmotion/popmotion/blob/master/README.md) motivated comparing spring controls against fixed durations. The lab evaluates a closed-form damped oscillator, using frequency and damping ratio. There is no Popmotion dependency. The upstream package has an [MIT license](https://github.com/Popmotion/popmotion/blob/master/packages/popmotion/LICENSE.md).
- [W3C SCR40](https://www.w3.org/WAI/WCAG21/Techniques/client-side-script/SCR40) informed the use of the reduced-motion preference in JavaScript. [MDN on pointer capture](https://developer.mozilla.org/en-US/docs/Web/API/Element/setPointerCapture) informed cancellation and release handling.
- [Page visibility](https://developer.mozilla.org/en-US/docs/Web/API/Page_Visibility_API), [intersection observation](https://developer.mozilla.org/en-US/docs/Web/API/Intersection_Observer_API) and [animation frame scheduling](https://developer.mozilla.org/en-US/docs/Web/API/Window/requestAnimationFrame) cover different conditions. The runtime checks all three.
- See the [native adapter proposal](INTEGRATION.md#possible-windows-bridge) for the relevant Microsoft APIs. Those are future integration options.

## Tool boundary

Playwright, Chromium, Firefox, WebKit, axe-core, psutil and the Node test runner are development tools. The repository includes the test scripts and measurement data. It does not vendor those tools or require them to open the gallery. The offline packer includes the repository license in an HTML comment.
