works.push(...[
  {
    "id": "boarding-pass-stub",
    "title": "Boarding pass · perforated stub",
    "category": "Card",
    "by": [
      [
        "Justin Levine",
        "Author of the React boarding pass and tear simulation"
      ]
    ],
    "tags": [
      "paper",
      "tactile",
      "travel",
      "drag",
      "keyboard",
      "tear",
      "clipping",
      "spring",
      "card",
      "react"
    ],
    "clue": "A short pull breaks only part of a seam. A second pull starts with that damage still on the paper.",
    "demo": "https://boarding-pass-eosin.vercel.app/",
    "medium": "Live demo",
    "checked": "2026-12-31",
    "test": "Operated",
    "tryIt": "Focus Tear off stub. Press Right once, drag the upper half a short way right, then release. Pull farther and use Reattach.",
    "saw": "Right gave 10% torn. A short pull left a tilted stub and a 54% status. A longer pull changed the text through coming free to torn off and set the stub down nearby. Reattach restored the seam and disabled itself.",
    "review": {
      "visual": [
        9,
        "The printed geometry makes a tiny skew at the seam legible. The tooth pattern is much quieter than the barcode."
      ],
      "motion": [
        9,
        "The top opens while the foot still holds. The drop after separation reads as a second movement with a different weight."
      ],
      "interaction": [
        9,
        "Letting go halfway preserves work. Incremental keys and a dedicated reset make the irreversible-looking tear safe to explore."
      ],
      "performance": [
        null,
        "No isolated timing or stability measurements."
      ]
    },
    "access": "Right, pointer drags and Reattach were exercised. The changing percentage is exposed through a polite live region. No spoken output or touch input was checked.",
    "fit": "The controlled component separates tear progress from release. Its gesture records the peak distance. A host would need an explicit decision about which stage counts as confirmation.",
    "sourceType": "Pinned source",
    "rights": "Permissive source",
    "terms": "MIT for the code, copyright 2026 Justin Levine. Logoipsum’s placeholder terms and IBM Plex Mono’s SIL Open Font License apply separately. The sample ticket is fictional. No logos, type, barcode or source are bundled.",
    "sources": [
      [
        "Component and input paths",
        "https://github.com/jal-co/boarding-pass/blob/b3a6895b70714667fe2fb61f61bb4fddeff93b2e/src/boarding-pass/BoardingPass.tsx"
      ],
      [
        "Paper geometry",
        "https://github.com/jal-co/boarding-pass/blob/b3a6895b70714667fe2fb61f61bb4fddeff93b2e/src/boarding-pass/tear.ts"
      ],
      [
        "Host and motion settings",
        "https://github.com/jal-co/boarding-pass/blob/b3a6895b70714667fe2fb61f61bb4fddeff93b2e/src/App.tsx"
      ],
      [
        "MIT notice",
        "https://github.com/jal-co/boarding-pass/blob/b3a6895b70714667fe2fb61f61bb4fddeff93b2e/LICENSE"
      ],
      [
        "Asset provenance",
        "https://github.com/jal-co/boarding-pass/blob/b3a6895b70714667fe2fb61f61bb4fddeff93b2e/THIRD_PARTY.md"
      ],
      [
        "Logoipsum terms",
        "https://logoipsum.com/license"
      ],
      [
        "Font notice",
        "https://github.com/jal-co/boarding-pass/blob/b3a6895b70714667fe2fb61f61bb4fddeff93b2e/src/boarding-pass/assets/ibm-plex-mono-LICENSE.txt"
      ]
    ]
  },
  {
    "id": "checkboxland-pulse",
    "title": "Checkboxland · Pulse",
    "category": "Feedback",
    "by": [
      [
        "Bryan Braun",
        "Author of Checkboxland and its Pulse demonstration"
      ]
    ],
    "tags": [
      "pixel",
      "playful",
      "typography",
      "grid",
      "ripple",
      "inversion",
      "click",
      "keyboard",
      "checkbox",
      "javascript"
    ],
    "clue": "The same tiny checkmarks draw a word, erase its background and bring it back.",
    "demo": "https://www.bryanbraun.com/checkboxland/docs/demos/pulse/",
    "medium": "Live demo",
    "checked": "2026-12-31",
    "test": "Operated",
    "tryIt": "Click a cell in the gap between the words. Let the circle reach both edges, click near a corner, then press Space once the text is back.",
    "saw": "The 44 × 15 grid began with 78 of 660 cells checked. A disk expanded from the click until the words were holes in a blue field with 582 checks. The corner pulse restored the original lettering and 78 checks. Space inverted the field again.",
    "review": {
      "visual": [
        9,
        "One native mark does three jobs as pixel, pattern and pointer target. The reversed letters retain their strokes at the far edge."
      ],
      "motion": [
        9,
        "The boundary cuts through each letter without moving it. A start near one edge creates a much longer finish on the other side."
      ],
      "interaction": [
        7,
        "Where you press matters. Waiting for a corner wave to finish can take attention away from the next input."
      ],
      "performance": [
        null,
        "No isolated timing or stability measurements."
      ]
    },
    "access": "Space worked on the focused cell. The browser exposed 660 individual checkboxes. No single accessible name conveyed the invitation spelled out by the grid.",
    "fit": "This is an experiment in decorative feedback. The source tests distance across a matrix on an interval per pulse. Cell counts describe state only and say nothing about frame cost.",
    "sourceType": "Pinned source",
    "rights": "Permissive source",
    "terms": "MIT for the Checkboxland repository, copyright 2022 Bryan Braun. The pinned package declares 1.6.0. This review covers the Pulse demo only. No other demo, font data or media is included.",
    "sources": [
      [
        "Pulse propagation",
        "https://github.com/bryanbraun/checkboxland/blob/a36d3dfb735f7c6a71e95a4bfa9c6f9caa80ab6f/docs/demos/pulse/demo.js"
      ],
      [
        "Standalone page",
        "https://github.com/bryanbraun/checkboxland/blob/a36d3dfb735f7c6a71e95a4bfa9c6f9caa80ab6f/docs/demos/pulse/index.html"
      ],
      [
        "Project documentation",
        "https://www.bryanbraun.com/checkboxland/"
      ],
      [
        "Release manifest",
        "https://github.com/bryanbraun/checkboxland/blob/a36d3dfb735f7c6a71e95a4bfa9c6f9caa80ab6f/package.json"
      ],
      [
        "MIT notice",
        "https://github.com/bryanbraun/checkboxland/blob/a36d3dfb735f7c6a71e95a4bfa9c6f9caa80ab6f/LICENSE"
      ]
    ]
  },
  {
    "id": "una-radial-menu",
    "title": "Radial menu · five beats",
    "category": "Menu",
    "by": [
      [
        "Una Kravets",
        "Author of the CSS geometry demonstration and tutorial"
      ],
      [
        "Pinterest",
        "Mobile interaction cited as inspiration by Kravets"
      ]
    ],
    "tags": [
      "radial",
      "pastel",
      "focus",
      "click",
      "keyboard",
      "stagger",
      "trigonometry",
      "css",
      "menu"
    ],
    "clue": "A lone plus opens into a fan. The first button is already in place while the last is still on its way.",
    "demo": "https://codepen.io/una/pen/VwGRpXN",
    "medium": "Live demo",
    "checked": "2026-12-31",
    "test": "Operated",
    "tryIt": "In the result pane click the plus. Move away, Tab to the first item, try Escape, then click empty space in the preview.",
    "saw": "A pink heart left the center first, to the right. Four other buttons filled a semicircle counterclockwise. The fan stayed open after pointer exit. Tab outlined the heart. Escape left it in place. Clicking outside the group collapsed it in stages.",
    "review": {
      "visual": [
        8,
        "Five pastel disks sit on a crisp arc. The emoji styles depend on the font available to the page."
      ],
      "motion": [
        9,
        "The spacing between arrivals lets the eye track a sweep even though each icon takes a short route from the center."
      ],
      "interaction": [
        6,
        "Focus can move into the fan. Escape did not dismiss it here and the collapsed items were already in the accessibility tree."
      ],
      "performance": [
        null,
        "No isolated timing or stability measurements."
      ]
    },
    "access": "The Pen itself warns about accessibility. This check covers the focus-within demonstration. The tutorial’s separate popover approach was not exercised. No menu command was invoked.",
    "fit": "The Pen spaces five targets by 45 degrees with 100 ms delay increments. A real host must consider available space, target size and keyboard dismissal.",
    "sourceType": "Creator Pen",
    "rights": "Platform terms",
    "terms": "CodePen states MIT for public Pen code. This is a mutable Pen linked by its author, with an external Noto Emoji font import. No per-revision notice or separate font clearance was verified. Link only.",
    "sources": [
      [
        "Kravets on geometry, inspiration and popovers",
        "https://una.im/radial-menu/"
      ],
      [
        "Author on CodePen",
        "https://codepen.io/una"
      ],
      [
        "CodePen policy for public and private Pens",
        "https://blog.codepen.io/documentation/licensing/"
      ]
    ]
  },
  {
    "id": "slide-stop-alarm",
    "title": "Slide to Confirm · wake-up screen",
    "category": "Slider",
    "by": [
      [
        "Bilal Abdullah Gürşen",
        "Creator of Liquid Glass UI and the confirmation track"
      ]
    ],
    "tags": [
      "tactile",
      "glass",
      "drag",
      "keyboard",
      "spring",
      "confirmation",
      "threshold",
      "slider",
      "react"
    ],
    "clue": "The stop symbol goes for a short ride on a miss and changes the sentence on a full pass.",
    "demo": "https://liquidglass.onemorethink.dev/docs/slide-to-confirm",
    "medium": "Live demo",
    "checked": "2026-12-31",
    "test": "Operated",
    "tryIt": "Use only the alarm preview beside Snooze. Pull Slide to stop partway and release. Try Right and Home on the focused track. Drag all the way to the other end.",
    "saw": "The short pull uncovered the instruction again as the thumb returned. Right moved the exposed value to 10 and Home to 0. At 100, Stopped appeared in the space behind the thumb. The preview then reset.",
    "review": {
      "visual": [
        7,
        "The black square stays recognizable on a white disk. This run did not establish the lens refraction described in the project."
      ],
      "motion": [
        8,
        "The spring back after a miss and the pause after a completed slide give the two outcomes different timing. The automatic reset is easy to miss."
      ],
      "interaction": [
        9,
        "The large handle, keyboard steps and plain success word make a partial attempt easy to distinguish from completion."
      ],
      "performance": [
        null,
        "No isolated timing or stability measurements."
      ]
    },
    "access": "The focused slider showed a blue outline and exposed values. No screen reader, error state or device gesture was tested.",
    "fit": "The implementation uses UI SDK and a rendering layer. Reaching the end can confirm before release. Review that timing before using the pattern for a consequential action.",
    "sourceType": "Pinned source",
    "rights": "Permissive source",
    "terms": "MIT for the repository code, copyright 2026 Bilal Abdullah Gürşen. UI SDK, React, icons and other dependencies have separate scopes. This link does not include any of those packages or verify the deployed graphics backend.",
    "sources": [
      [
        "Track, callbacks and threshold",
        "https://github.com/bilalgursen/liquid-glass/blob/64e81488d06060c6e5d3a4625a25d8fcf31afc0b/src/components/liquid-glass/glass-slide-to-confirm.tsx"
      ],
      [
        "Project notes",
        "https://github.com/bilalgursen/liquid-glass/blob/64e81488d06060c6e5d3a4625a25d8fcf31afc0b/README.md"
      ],
      [
        "Dependencies",
        "https://github.com/bilalgursen/liquid-glass/blob/64e81488d06060c6e5d3a4625a25d8fcf31afc0b/package.json"
      ],
      [
        "MIT notice",
        "https://github.com/bilalgursen/liquid-glass/blob/64e81488d06060c6e5d3a4625a25d8fcf31afc0b/LICENSE"
      ]
    ]
  },
  {
    "id": "realistic-red-switch",
    "title": "Realistic Red Switch",
    "category": "Switch",
    "by": [
      [
        "Yoav Kadosh",
        "CSS interpretation and first-person tutorial"
      ],
      [
        "Voicu Apostol",
        "3D Red Switch design on Dribbble, credited by Kadosh"
      ]
    ],
    "tags": [
      "skeuomorphic",
      "mechanical",
      "light",
      "rocker",
      "switch",
      "click",
      "perspective",
      "gradients",
      "css"
    ],
    "clue": "The lamp can go dark while a narrow reflection stays on the raised lip.",
    "demo": "https://codepen.io/ykadosh/pen/ExNOmZx",
    "medium": "Live demo",
    "checked": "2026-12-31",
    "test": "Operated",
    "tryIt": "In the original Pen click near the white O. Watch the upper rim as the red grid dims. Click near I to relight it. Try Tab after a press.",
    "saw": "The foot receded, the top edge swung toward the viewer and the bright matrix died down inside a red shell. On return the face tipped before the center lit up. The housing stayed still.",
    "review": {
      "visual": [
        9,
        "A fine grid, reflection and dark inner bevel make the plastic read as translucent. The red shell retains its color without the light."
      ],
      "motion": [
        9,
        "Tilt and illumination finish at different moments. The brief residual light sells a physical switch. The lit CSS also schedules ongoing flicker."
      ],
      "interaction": [
        6,
        "The two poses are easy to read with a pointer. The control itself was absent from the tab sequence in this run."
      ],
      "performance": [
        null,
        "No isolated timing or stability measurements."
      ]
    },
    "access": "The embedded result exposed no checkbox. Tab after the click moved out of the preview. The author’s SCSS hides the input with display: none. No reduced-motion behavior was established.",
    "fit": "Useful as a study of layered lighting. Production use would require a working focus path, an accessible name and a policy for idle flicker.",
    "sourceType": "Creator Pen",
    "rights": "Platform terms",
    "terms": "CodePen states MIT for public Pen code. The original visual design has its own author and no redistribution grant was verified for the Dribbble work. The Pen has no pinned revision here. Only links are included.",
    "sources": [
      [
        "Kadosh’s tutorial and direct attribution",
        "https://dev.to/ykadosh/how-i-made-this-realistic-red-switch-pure-css-49g2"
      ],
      [
        "Apostol’s original design",
        "https://dribbble.com/shots/14172039-3D-Red-Switch"
      ],
      [
        "Pen embedded by the author",
        "https://codepen.io/ykadosh/embed/ExNOmZx?default-tab=result&embed-version=2&height=600"
      ],
      [
        "CodePen policy for public and private Pens",
        "https://blog.codepen.io/documentation/licensing/"
      ]
    ]
  }
]);
