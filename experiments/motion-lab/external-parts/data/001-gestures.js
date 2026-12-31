works.push(...[
  {
    "id": "elastic-progress",
    "title": "Elastic Progress",
    "category": "Progress",
    "by": [
      [
        "Lucas Bebber",
        "Interaction and code for Codrops"
      ],
      [
        "xjw",
        "Original Download concept"
      ]
    ],
    "tags": [
      "elastic",
      "playful",
      "svg",
      "click",
      "keyboard",
      "progress",
      "morph",
      "gsap"
    ],
    "clue": "The arrow becomes a counter. Its circular rim becomes the line it lands on.",
    "demo": "https://tympanus.net/Development/ElasticProgress/",
    "medium": "Live demo",
    "checked": "2026-12-31",
    "test": "Operated",
    "tryIt": "Click the small green down arrow and watch the rim. On the larger blue up arrow, try Space with the control focused.",
    "saw": "The green ring opened into a sling. The arrow folded into a 0% flag above it. The line straightened, then Done arrived above the right end. The blue variant tipped the label through an upside-down pose. Both runs finished.",
    "review": {
      "visual": [
        9,
        "The narrow white line makes an entire scene from one circle and a single arrow. The blue version costs a little legibility at the apex."
      ],
      "motion": [
        9,
        "The rim loads, releases and settles before the fill advances. The pause separates launch from throughput."
      ],
      "interaction": [
        8,
        "Both inputs reached an unambiguous finish. The long flourish before a usable reading would be conspicuous on a short job."
      ],
      "performance": [
        null,
        "No isolated timing or stability measurements."
      ]
    },
    "access": "Space started the blue sample. Its progress indicator advanced from zero to one. Cancellation, repeat announcements and reduced motion remain untested.",
    "fit": "The demo simulates loading. Real transfer events, retries and network errors were outside this test. Its page uses jQuery 1.11.3 and TweenMax 1.17.0.",
    "sourceType": "Pinned source",
    "rights": "Project terms",
    "terms": "The pinned README permits building on the project and prohibits redistribution as-is. The specific terms take priority over the current Codrops default. Rights to the concept and historical dependencies remain unresolved.",
    "sources": [
      [
        "Author walkthrough",
        "https://tympanus.net/codrops/2015/09/23/elastic-progress/"
      ],
      [
        "xjw · Download",
        "https://dribbble.com/shots/1887815-Download"
      ],
      [
        "Progress source",
        "https://github.com/codrops/ElasticProgress/blob/2055f0e6533efdeb3ba3b6ca6419c3ecaa7ed551/src/elastic-progress.js"
      ],
      [
        "Demo dependencies",
        "https://github.com/codrops/ElasticProgress/blob/2055f0e6533efdeb3ba3b6ca6419c3ecaa7ed551/demo/index.html"
      ],
      [
        "Project terms",
        "https://github.com/codrops/ElasticProgress/blob/2055f0e6533efdeb3ba3b6ca6419c3ecaa7ed551/README.md#license"
      ],
      [
        "Codrops policy",
        "https://tympanus.net/codrops/licensing/"
      ]
    ]
  },
  {
    "id": "torph-range",
    "title": "Torph range labels",
    "category": "Slider",
    "by": [
      [
        "Lochie Axon",
        "Torph and slider example"
      ],
      [
        "Alex (@alexvanderzon)",
        "Site design assistance"
      ],
      [
        "Benji Taylor",
        "Text method credited by the project"
      ]
    ],
    "tags": [
      "playful",
      "typography",
      "collision",
      "drag",
      "keyboard",
      "range",
      "react",
      "spring"
    ],
    "clue": "Two price tags lean away from each other as the range closes.",
    "demo": "https://torph.lochie.me/examples",
    "medium": "Live demo",
    "checked": "2026-12-31",
    "test": "Operated",
    "tryIt": "Use the paired yellow dollar labels in Examples. Move Minimum toward Maximum, step left once with the keyboard, then pull back.",
    "saw": "With the upper price fixed at $68, the lower price moved from $32 to $54. Both tags tipped outwards, leaving the stems pointed at their respective thumbs. Left gave $53. Pulling back to $43 relaxed the tilt.",
    "review": {
      "visual": [
        9,
        "Two slanted tags form a tiny, strongly legible silhouette. The stems keep each changing amount connected to its own handle."
      ],
      "motion": [
        9,
        "The rotation anticipates crowding. The much calmer return at a wider gap gives the collision a sense of pressure without a separate warning."
      ],
      "interaction": [
        8,
        "The stationary value remains readable and its thumb stays put. Picking out the lower thumb becomes more delicate at the narrow end."
      ],
      "performance": [
        null,
        "No isolated timing or stability measurements."
      ]
    },
    "access": "Minimum and Maximum were named sliders. Left decremented the minimum by one. Touch input and the reduced-motion path were not exercised.",
    "fit": "The site example combines React, Torph and a haptics hook. The package alone handles text. The paired label physics live in the example.",
    "sourceType": "Pinned source",
    "rights": "Permissive source",
    "terms": "MIT, Lochie Axon, 2025. The repository and torph 0.2.0 package declare the code license. Preserve notices. The site, fonts and transitive dependencies have no blanket clearance here.",
    "sources": [
      [
        "Paired slider example",
        "https://github.com/lochie/torph/blob/0450bb445b52b8bf92dcc55d23277c6df8c84a08/site/src/surfaces/demos/slider.tsx"
      ],
      [
        "Text engine",
        "https://github.com/lochie/torph/blob/0450bb445b52b8bf92dcc55d23277c6df8c84a08/packages/torph/src/lib/text-morph/index.ts"
      ],
      [
        "Package 0.2.0",
        "https://github.com/lochie/torph/blob/0450bb445b52b8bf92dcc55d23277c6df8c84a08/packages/torph/package.json"
      ],
      [
        "MIT notice",
        "https://github.com/lochie/torph/blob/0450bb445b52b8bf92dcc55d23277c6df8c84a08/LICENSE"
      ],
      [
        "Project credits",
        "https://github.com/lochie/torph/blob/0450bb445b52b8bf92dcc55d23277c6df8c84a08/README.md"
      ],
      [
        "Family Values",
        "https://benji.org/family-values"
      ]
    ]
  },
  {
    "id": "noho-awards",
    "title": "Noho awards list",
    "category": "Navigation",
    "by": [
      [
        "Eugene Morev",
        "Digital design"
      ],
      [
        "Alex Ivanov",
        "Creative front-end development"
      ]
    ],
    "tags": [
      "editorial",
      "minimal",
      "scroll",
      "hover",
      "list",
      "hit-testing",
      "pointer"
    ],
    "clue": "Scroll the paper under a still pointer. The next award picks up the highlight.",
    "demo": "https://noho.ink/#about-section",
    "medium": "Live demo",
    "checked": "2026-12-31",
    "test": "Operated",
    "tryIt": "Find Awards & Recognitions in About. Rest the pointer over Best of NeoCon. Scroll a single row down and back without moving the pointer.",
    "saw": "The light backing under Best of NeoCon and its small arrow tile moved to the shorter Good Design Award entry. Reversing the scroll restored the first row. A later still showed no backing. The observation covers the handoff during scrolling.",
    "review": {
      "visual": [
        8,
        "The light strip fits the words closely. Its separate arrow tile gives the link a crisp end, though the two pale surfaces are easy to miss."
      ],
      "motion": [
        8,
        "The text stays on the page while the active shape changes length under the pointer. A soft contrast change is the only cue on a fast pass."
      ],
      "interaction": [
        8,
        "No wiggle was needed to find the new target. The neat reversal is more apparent with a slow wheel than during a long scroll."
      ],
      "performance": [
        null,
        "No isolated timing or stability measurements."
      ]
    },
    "access": "Pointer and wheel only. No award link was followed. Focus, keyboard and touch equivalents are unverified.",
    "fit": "The creators describe checking list visibility and coalescing scroll events with requestAnimationFrame. This observation covers the awards interaction alone. The unrelated product model did not fully display.",
    "sourceType": "Creator account",
    "rights": "Unknown",
    "terms": "The authors document this independent redesign on Codrops. No license for the implementation or project assets was established. The article is evidence of authorship and technique only.",
    "sources": [
      [
        "Creators · Awards under a still cursor",
        "https://tympanus.net/codrops/2026/10/15/noho-redesign/"
      ]
    ]
  },
  {
    "id": "react-dial-knob",
    "title": "React Dial Knob",
    "category": "Dial",
    "by": [
      [
        "Pavel Kukov",
        "Knob and React skins"
      ],
      [
        "@Hyungsub08",
        "Donut CSS reference"
      ],
      [
        "simurai",
        "Silver CSS reference"
      ]
    ],
    "tags": [
      "skeuomorphic",
      "metal",
      "radial",
      "svg",
      "drag",
      "keyboard",
      "react",
      "stepped"
    ],
    "clue": "One input wears a mint arc, brushed metal or a bold black and white face.",
    "demo": "https://pavelkukov.github.io/react-dial-knob/?path=/story/knob-skins--donut",
    "medium": "Live demo",
    "checked": "2026-12-31",
    "test": "Operated",
    "tryIt": "On Donut drag clockwise from the right toward the bottom. Focus the dial and try Up. Open Silver and HighContrast from the source links to compare the indicators.",
    "saw": "Donut moved from 3 to 5 on a ten-step scale. A click on the right set 3, then Up reached 4. On Silver a clockwise drag from the top moved 0 to 30 and Down gave 29. HighContrast moved from 0 to 89 on a counterclockwise drag. White and Basic were not tried.",
    "review": {
      "visual": [
        8,
        "Silver keeps a small dark index against bright concentric reflections. Donut makes the span easier to judge with an uninterrupted arc."
      ],
      "motion": [
        7,
        "The pin tracks angular steps directly. The jump across twelve on HighContrast makes a large numeric change from a small physical turn."
      ],
      "interaction": [
        8,
        "Dragging and vertical arrow steps complement each other. The large center number stays visible when a pointer covers the pin. The keyboard mapping takes discovery."
      ],
      "performance": [
        null,
        "No isolated timing or stability measurements."
      ]
    },
    "access": "Left and Right left Donut at 5. Up and Down changed values in the tested cases. The HighContrast name is a skin label. Contrast ratios and assistive technology are unverified.",
    "fit": "Kukov marks this project unmaintained. The 1.3.0 manifest targets React 17. Validate wrap, range and focus behavior on the intended host.",
    "sourceType": "Pinned source",
    "rights": "Permissive source",
    "terms": "MIT, Pavel Kukov, 2020, for the repository code. Donut and Silver cite separate CSS works. The links preserve the repository credits. Rights for those specific upstream revisions and a complete demo bundle remain unchecked.",
    "sources": [
      [
        "Silver demo",
        "https://pavelkukov.github.io/react-dial-knob/?path=/story/knob-skins--silver"
      ],
      [
        "HighContrast demo",
        "https://pavelkukov.github.io/react-dial-knob/?path=/story/knob-skins--high-contrast"
      ],
      [
        "Knob core",
        "https://github.com/pavelkukov/react-dial-knob/blob/a5b89ad1af7d7db329dc85f9d651fc9765e728b3/src/Knob.tsx"
      ],
      [
        "Donut skin",
        "https://github.com/pavelkukov/react-dial-knob/blob/a5b89ad1af7d7db329dc85f9d651fc9765e728b3/src/skins/Donut.tsx"
      ],
      [
        "Silver skin",
        "https://github.com/pavelkukov/react-dial-knob/blob/a5b89ad1af7d7db329dc85f9d651fc9765e728b3/src/skins/Silver.tsx"
      ],
      [
        "HighContrast skin",
        "https://github.com/pavelkukov/react-dial-knob/blob/a5b89ad1af7d7db329dc85f9d651fc9765e728b3/src/skins/HighContrast.tsx"
      ],
      [
        "MIT notice",
        "https://github.com/pavelkukov/react-dial-knob/blob/a5b89ad1af7d7db329dc85f9d651fc9765e728b3/LICENSE.txt"
      ],
      [
        "Maintenance and credits",
        "https://github.com/pavelkukov/react-dial-knob/blob/a5b89ad1af7d7db329dc85f9d651fc9765e728b3/README.md"
      ],
      [
        "Package 1.3.0",
        "https://github.com/pavelkukov/react-dial-knob/blob/a5b89ad1af7d7db329dc85f9d651fc9765e728b3/package.json"
      ],
      [
        "Donut CSS credit",
        "https://codepen.io/Hyungsub08/pen/yLBPJKW"
      ],
      [
        "Silver CSS credit",
        "https://codepen.io/simurai/pen/DwJdq"
      ]
    ]
  },
  {
    "id": "flipside",
    "title": "Flipside",
    "category": "Button",
    "by": [
      [
        "Hakim El Hattab",
        "Design and implementation"
      ]
    ],
    "tags": [
      "geometric",
      "perspective",
      "click",
      "confirmation",
      "fold",
      "css",
      "directional"
    ],
    "clue": "Choose an edge. A small action flips into a question around that axis.",
    "demo": "https://hakim.se/flipside/",
    "medium": "Live demo",
    "checked": "2026-12-31",
    "test": "Operated",
    "tryIt": "On this demonstration only, click near the left edge, then choose No. Repeat near the top. Watch the surface in profile and where the choices land.",
    "saw": "The red front narrowed horizontally from a side press and flattened vertically from a top press. A larger pale panel swung through, overshot and settled. No returned to the red face twice. On the side pass the growing Yes area crossed the original pointer location.",
    "review": {
      "visual": [
        8,
        "A tiny red face and its much larger pale reverse are instantly distinguishable. The two blue choices have unequal visual weight."
      ],
      "motion": [
        9,
        "The choice of hinge, foreshortening and slight recoil carry the original click into the panel. The widening face makes room for the question at just the right time."
      ],
      "interaction": [
        6,
        "Cancellation worked both times. A second click at the original spot could hit the affirmative choice. The demo gives that choice strong emphasis."
      ],
      "performance": [
        null,
        "No isolated timing or stability measurements."
      ]
    },
    "access": "The initial face appeared as text in the accessibility tree. Yes and No appeared as buttons even before opening. After cancellation the tree still reported focus on No. Keyboard activation was not tested.",
    "fit": "The demo exposes a directional flip. No affirmative action or deletion was attempted. Focus return and protection against repeated activation need independent review.",
    "sourceType": "Pinned source",
    "rights": "Unknown",
    "terms": "The linked public experiment contains readable HTML, CSS and script. No applicable grant was established in the project README or the reviewed Flipside files. Treat as reference only.",
    "sources": [
      [
        "Markup and author",
        "https://github.com/hakimel/css/blob/e1682cb1fec880e9bf740a36cf777a2eef9b2499/flipside/index.html"
      ],
      [
        "Direction selection",
        "https://github.com/hakimel/css/blob/e1682cb1fec880e9bf740a36cf777a2eef9b2499/flipside/script.js"
      ],
      [
        "Transition styles",
        "https://github.com/hakimel/css/blob/e1682cb1fec880e9bf740a36cf777a2eef9b2499/flipside/style.css"
      ],
      [
        "Repository overview",
        "https://github.com/hakimel/css/blob/e1682cb1fec880e9bf740a36cf777a2eef9b2499/README.md"
      ]
    ]
  }
]);
