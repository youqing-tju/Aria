works.push(...[
  {
    "id": "rauno-graph-slider",
    "title": "Graph Slider",
    "category": "Slider",
    "by": [
      [
        "Rauno Freiberg",
        "Interactive study and technical article, May 2023."
      ],
      [
        "Family",
        "The iOS interaction credited as the idea."
      ],
      [
        "Siddhartha",
        "Graph credited by Freiberg."
      ],
      [
        "Paco and Jonnie",
        "Acknowledged for help and feedback."
      ]
    ],
    "tags": [
      "minimal",
      "editorial",
      "data",
      "chart",
      "hover",
      "drag",
      "slider",
      "time",
      "svg",
      "clip-path",
      "offset-path"
    ],
    "clue": "The dot climbs every ridge. The time stays on a level line.",
    "demo": "https://rauno.me/craft/graph-slider",
    "medium": "Live demo",
    "checked": "2026-12-31",
    "test": "Operated",
    "tryIt": "Use the first chart. Move to the middle, drag left past the start, then scrub back out to the right. Compare the label’s height with the dot.",
    "saw": "From 8:35 AM the readout moved through 8:05 and 7:44. At 7:35 the dot sat low on the left and the trace was gray. Returning to the right restored a completely blue curve at 8:35. Some interior samples returned to 8:05.",
    "review": {
      "visual": [
        9,
        "One blue edge does three jobs. It locates a sample, divides the gradient and keeps a thin reading rule visible."
      ],
      "motion": [
        9,
        "The dot’s vertical travel and the steady label make the difference between slope and time easy to follow."
      ],
      "interaction": [
        7,
        "Both limits were easy to find. A moving pointer and the time readout did not always seem locked together inside the chart."
      ],
      "performance": [
        null,
        "No isolated timing or stability measurements."
      ]
    },
    "access": "The chart exposed time text in Chrome. No slider role was apparent in the tested example. Keyboard adjustment and touch remain unverified.",
    "fit": "The author uses one SVG path for the line and the CSS travel path. The vertical rule and clipping edge use the dot’s measured position. Deliberately misaligned counterexamples appear farther down.",
    "sourceType": "Creator account",
    "rights": "Unknown",
    "terms": "The article gives partial examples and credits. No grant for redistributing this implementation or the graph was verified. The design file link is a credit from the article, with terms unchecked.",
    "sources": [
      [
        "Designer profile",
        "https://rauno.me/"
      ],
      [
        "Freiberg’s project index",
        "https://rauno.me/craft"
      ],
      [
        "Family, credited app",
        "https://family.co/"
      ],
      [
        "Graph link credited in the article",
        "https://www.figma.com/community/file/1015259660780492673"
      ]
    ]
  },
  {
    "id": "jhey-pull-cord",
    "title": "Tuggable Light Bulb",
    "category": "Switch",
    "by": [
      [
        "Jhey Tompkins",
        "Designer and developer publishing as Jhey, @jh3y."
      ]
    ],
    "tags": [
      "playful",
      "tactile",
      "light-dark",
      "pull",
      "drag",
      "elastic",
      "threshold",
      "switch",
      "morph",
      "svg",
      "gsap"
    ],
    "clue": "A pull that counts leaves a little kink in the cord.",
    "demo": "https://codepen.io/jh3y/pen/VwjgdLj",
    "medium": "Live demo",
    "checked": "2026-12-31",
    "test": "Operated",
    "tryIt": "In the preview, grab the small bead at the end. Pull down about 100 px and release. Try a 20 px tug, then pull about 70 px sideways and 45 px down. The Pen can play a click.",
    "saw": "A long pull lit the bulb and turned the slate ground warm. The cord snapped into a tight curl and uncoiled. A short tug kept the lamp on. The diagonal pull darkened the scene and left a soft wave in the string.",
    "review": {
      "visual": [
        9,
        "The little reflection, filament and cord read clearly in both rooms. In the dark the bead nearly disappears."
      ],
      "motion": [
        9,
        "The straight line tracks the tug, retracts, then buckles on release. The curl separates a successful switch from a cancelled pull."
      ],
      "interaction": [
        8,
        "Diagonal travel counts. A tentative tug is safe, though the point of commitment is hard to predict."
      ],
      "performance": [
        null,
        "No isolated timing or stability measurements."
      ]
    },
    "access": "The preview exposed a web area without a named switch in the sampled tree. Only the pointer path was tested. Audio and motion preferences were not evaluated.",
    "fit": "The Pen compares straight-line displacement at release with 50 px. Its GSAP Draggable proxy and MorphSVG cord paths are tied to a full scene.",
    "sourceType": "Creator Pen",
    "rights": "Platform terms",
    "terms": "CodePen’s public Pen policy covers author code under MIT. GSAP, the plug-ins and the separately hosted click have their own provenance. Reuse of the complete demo is unverified.",
    "sources": [
      [
        "Author’s site",
        "https://www.jhey.dev/"
      ],
      [
        "Publishing profile",
        "https://codepen.io/jh3y/"
      ],
      [
        "CodePen policy for public and private Pens",
        "https://blog.codepen.io/documentation/licensing/"
      ],
      [
        "GSAP terms, check the actual version",
        "https://gsap.com/community/standard-license/"
      ]
    ]
  },
  {
    "id": "goncalves-bookmark",
    "title": "Particle Effects for Buttons · Bookmark",
    "category": "Button",
    "by": [
      [
        "Luis Goncalves",
        "Codrops author and @lmgonzalves. The repository credits Luis Manuel."
      ],
      [
        "Cuberto",
        "The Route selection UI shot is credited as the idea for the effect."
      ]
    ],
    "tags": [
      "playful",
      "directional",
      "particles",
      "click",
      "keyboard",
      "button",
      "rewind",
      "canvas",
      "anime-js"
    ],
    "clue": "The yellow capsule starts to shed grains before its lettering goes away.",
    "demo": "https://tympanus.net/Development/ParticleEffectsButtons/",
    "medium": "Live demo",
    "checked": "2026-12-31",
    "test": "Operated",
    "tryIt": "Find the yellow Bookmark on purple, next to refresh on a wide screen. Click once, wait for it to clear, then use the panel’s rewind control. This is a simulation.",
    "saw": "The first bright grains appeared along the lower edge while Bookmark was still readable. The button vanished. Space on the focused rewind control brought a field of faint specks back into view and restored the complete yellow button.",
    "review": {
      "visual": [
        9,
        "Reusing the button color makes the debris look like its own material. The empty purple panel gives little guidance once it is gone."
      ],
      "motion": [
        9,
        "A long start lets the eye catch the first chips. The sudden loss of the pill feels different from the gradual gathering on the way back."
      ],
      "interaction": [
        6,
        "The reverse action worked but took some finding. A disappearing control gives little evidence about what was saved."
      ],
      "performance": [
        null,
        "No isolated timing or stability measurements."
      ]
    },
    "access": "Chrome exposed both buttons. After keyboard restoration, focus remained on the now transparent rewind button in this test. Full tab order and motion alternatives were not tested.",
    "fit": "The demo binds separate forward and reverse buttons to a canvas effect powered by anime.js. The lab’s earlier Pixel bloom cites this project. This record covers the original Bookmark preset only.",
    "sourceType": "Pinned source",
    "rights": "Project terms",
    "terms": "The README allows integration and work built on the resource, restricts redistribution as supplied and specifies conditions for plug-ins. The article, Cuberto shot and dependencies require separate review. Link only.",
    "sources": [
      [
        "Article, byline and inspiration",
        "https://tympanus.net/codrops/2018/04/25/particle-effects-for-buttons/"
      ],
      [
        "Route selection UI by Cuberto",
        "https://dribbble.com/shots/4075105-Route-selection-UI"
      ],
      [
        "Maintainer identity",
        "https://github.com/lmgonzalves"
      ],
      [
        "Button order",
        "https://github.com/codrops/ParticleEffectsButtons/blob/f9f96d5581048d73629104b23194835eea325f3a/index.html"
      ],
      [
        "Presets and replay",
        "https://github.com/codrops/ParticleEffectsButtons/blob/f9f96d5581048d73629104b23194835eea325f3a/js/demo.js"
      ],
      [
        "Particle effect",
        "https://github.com/codrops/ParticleEffectsButtons/blob/f9f96d5581048d73629104b23194835eea325f3a/js/particles.js"
      ],
      [
        "Project credits and terms",
        "https://github.com/codrops/ParticleEffectsButtons/blob/f9f96d5581048d73629104b23194835eea325f3a/README.md"
      ]
    ]
  },
  {
    "id": "kantner-search",
    "title": "Animated Search Interaction",
    "category": "Text input",
    "by": [
      [
        "Jon Kantner",
        "Author of the public HTML and CSS Pen."
      ]
    ],
    "tags": [
      "minimal",
      "geometric",
      "input",
      "search",
      "focus",
      "keyboard",
      "morph",
      "rotation",
      "css"
    ],
    "clue": "The handle of the magnifier straightens to become its own search button.",
    "demo": "https://codepen.io/jkantner/pen/eYmvvqQ",
    "medium": "Live demo",
    "checked": "2026-12-31",
    "test": "Operated",
    "tryIt": "Click inside the black lens. Type Orbit and click blank space. Focus the field again, select all, clear the text and click away. There is no need to submit.",
    "saw": "A pale field spread out of the ring while a tilted blue square rotated upright at its end. Orbit stayed visible after blur. Clearing the text left the field open until focus moved away. Then the blue end tipped into a short black handle.",
    "review": {
      "visual": [
        9,
        "The field, handle and tiny white magnifier explain each other. The compact state uses a wonderfully economical silhouette."
      ],
      "motion": [
        8,
        "The two pieces stay joined even halfway through rotation. The very wide expansion can pull attention away from the caret."
      ],
      "interaction": [
        8,
        "Preserving a real query across blur makes the trick useful. The collapsed handle gives little indication of where typing begins."
      ],
      "performance": [
        null,
        "No isolated timing or stability measurements."
      ]
    },
    "access": "Chrome exposed a search field with no evident accessible name and a separate Search button. Text selection and Backspace worked. Search submission was not tested.",
    "fit": "The Pen uses focus and validity selectors on a required search input, including a pattern that asks for non-whitespace. The host still needs a label and search behavior.",
    "sourceType": "Creator Pen",
    "rights": "Platform terms",
    "terms": "CodePen’s public Pen policy identifies MIT for public example code. The linked Pen is mutable. Check its current source, dependencies and credit before reuse. No code or design assets are included.",
    "sources": [
      [
        "Author’s publishing profile",
        "https://codepen.io/jkantner"
      ],
      [
        "Creator website",
        "https://jonkantner.com/"
      ],
      [
        "CodePen policy for public and private Pens",
        "https://blog.codepen.io/documentation/licensing/"
      ]
    ]
  }
]);
