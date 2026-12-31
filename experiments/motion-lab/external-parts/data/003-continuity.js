works.push(...[
  {
    "id": "plucked-underline",
    "title": "Plucked underline",
    "category": "Navigation",
    "by": [
      [
        "Juan Di Nella",
        "Interaction study, tuning and implementation at Microinteractions"
      ]
    ],
    "tags": [
      "typography",
      "minimal",
      "hover",
      "keyboard",
      "elastic",
      "hit-testing",
      "svg",
      "css",
      "links"
    ],
    "clue": "A longer word keeps moving after the short one has gone still.",
    "demo": "https://microinteractions.dev/plucked-underline/",
    "medium": "Live demo",
    "checked": "2026-12-31",
    "test": "Operated",
    "tryIt": "Move up into Get in touch from below. Then set the inspector around frame 5 and advance it toward 480 ms. Compare Bio with the long link at the same instant.",
    "saw": "A fresh entry from below revealed the line. Direct jumps between labels did not reliably show the stroke in this run. In the author’s inspector, the six curves bowed in different directions early on. Later, Bio had flattened while Get in touch still dipped.",
    "review": {
      "visual": [
        9,
        "A few pixels give the word a physical length. The smallest label barely has room to show the bend."
      ],
      "motion": [
        9,
        "Width changes the decay as well as the arc. The stagger is easiest to read when two labels share an inspection time."
      ],
      "interaction": [
        7,
        "The line leaves the target still. A fast sweep can hide the entire response."
      ],
      "performance": [
        null,
        "No isolated timing or stability measurements."
      ]
    },
    "access": "Arrow Right advanced the inspector and Home returned to zero. The Astro source reserves a flat line for keyboard focus and checks for real pointer movement. Touch and screen readers were not tested.",
    "fit": "The study avoids triggering as content scrolls beneath a still pointer. Compare Noho’s awards list, where that same change of target needs an update. The source clamps durations to 400–1200 ms.",
    "sourceType": "Pinned source",
    "rights": "Permissive source",
    "terms": "MIT for repository code, copyright 2026 Juan Di Nella. The Astro implementation and the React registry entry take different integration paths. No library utilities, site assets or fonts are bundled.",
    "sources": [
      [
        "Astro gesture handling",
        "https://github.com/juandinella/microinteractions.dev/blob/35a3a273ad7637866cacb0df53f712e1dbf60eb6/src/components/PluckedUnderline.astro"
      ],
      [
        "React registry entry",
        "https://github.com/juandinella/microinteractions.dev/blob/35a3a273ad7637866cacb0df53f712e1dbf60eb6/src/registry/plucked-underline.tsx"
      ],
      [
        "Author and code scope",
        "https://github.com/juandinella/microinteractions.dev/blob/35a3a273ad7637866cacb0df53f712e1dbf60eb6/README.md"
      ],
      [
        "MIT notice",
        "https://github.com/juandinella/microinteractions.dev/blob/35a3a273ad7637866cacb0df53f712e1dbf60eb6/LICENSE"
      ]
    ]
  },
  {
    "id": "rolldate-range",
    "title": "RollDate · a range across months",
    "category": "Calendar",
    "by": [
      [
        "Yevhen Abramov",
        "RollDate author and core maintainer"
      ]
    ],
    "tags": [
      "calendar",
      "range",
      "scroll",
      "wheel",
      "click",
      "selection",
      "grid",
      "date",
      "javascript"
    ],
    "clue": "A week can stay intact even when the year changes above it.",
    "demo": "https://rolldate.dev/demo",
    "medium": "Live demo",
    "checked": "2026-12-31",
    "test": "Operated",
    "tryIt": "In the first picker select Range. Pick a day near a month end, wheel down a little inside the calendar, then click a date in the next month. Wheel back and compare with the next-month arrow.",
    "saw": "The header changed to January as December’s rows moved up. From December 30, 2026 to January 2, 2027, the entire four-day run stayed selected on reverse scroll. The month arrow put that same week at the top.",
    "review": {
      "visual": [
        7,
        "Violet ends bracket the span clearly. The blue current day interrupts the band when it lands in the middle."
      ],
      "motion": [
        8,
        "The column positions survive the change of year. The month name can lead the visible rows, leaving some ambiguity mid-scroll."
      ],
      "interaction": [
        9,
        "Free scrolling and the arrow give two useful distances of travel. Neither lost the first endpoint or the finished range."
      ],
      "performance": [
        null,
        "No isolated timing or stability measurements."
      ]
    },
    "access": "The exposed checkbox names included weekdays and years. All four dates reported selected after scrolling back. Direct keyboard operation of dates and touch were not tested.",
    "fit": "The core attaches a wheel listener inside the picker. Check scroll handoff on a short screen and keep date selection separate from the viewed month.",
    "sourceType": "Pinned source",
    "rights": "Permissive source",
    "terms": "MIT for @rolldate/core 1.5.0, copyright 2026 Abramov Yevhen. This entry covers the core picker. It does not extend the grant to the hosted demo, other products or site artwork.",
    "sources": [
      [
        "Wheel and selection logic",
        "https://github.com/Abramov-Front-end/rolldate-core/blob/25e69d22cecb7de2b4796bf444220f5123b57a1b/dist/js/rolldate.js"
      ],
      [
        "Range and month API",
        "https://github.com/Abramov-Front-end/rolldate-core/blob/25e69d22cecb7de2b4796bf444220f5123b57a1b/dist/js/rolldate.d.ts"
      ],
      [
        "Version and author",
        "https://github.com/Abramov-Front-end/rolldate-core/blob/25e69d22cecb7de2b4796bf444220f5123b57a1b/package.json"
      ],
      [
        "MIT notice",
        "https://github.com/Abramov-Front-end/rolldate-core/blob/25e69d22cecb7de2b4796bf444220f5123b57a1b/LICENSE"
      ]
    ]
  },
  {
    "id": "build-ui-group-archive",
    "title": "Animated List · contiguous archive",
    "category": "Task list",
    "by": [
      [
        "Sam Selikoff",
        "Implementation in the Build UI recipe repository"
      ],
      [
        "Build UI",
        "Publisher and host of the walkthrough"
      ]
    ],
    "tags": [
      "tasks",
      "list",
      "selection",
      "click",
      "keyboard",
      "archive",
      "reflow",
      "clipping",
      "react",
      "framer-motion"
    ],
    "clue": "Adjacent choices share a silhouette and disappear together. A gap makes two groups.",
    "demo": "https://2023-09-10-animated-list-recipe.vercel.app/",
    "medium": "Live demo",
    "checked": "2026-12-31",
    "test": "Operated",
    "tryIt": "Set the demo to 0.1×. Select rows two, three and five. Click Archive and track the unselected row between the two groups. Return to 1× and try Space on a row.",
    "saw": "Rows two and three made a continuous blue block with one interior seam. Five stood alone. Text disappeared through the upper edges as the gaps closed. Seven tasks remained in order. Space highlighted Grocery shopping.",
    "review": {
      "visual": [
        8,
        "Outer corners identify a batch without a separate counter. The color change carries most of the selection cue."
      ],
      "motion": [
        9,
        "The two labels travel as a group despite occupying separate rows. The neighboring task moves up without switching places."
      ],
      "interaction": [
        8,
        "Nonadjacent choices survive the grouping logic and Space works on a focused task. The demo exposes no recovery action after archiving."
      ],
      "performance": [
        null,
        "No isolated timing or stability measurements."
      ]
    },
    "access": "The focused row had a visible outline. The browser reported buttons without a selected state on the highlighted rows. Screen reader output was not checked.",
    "fit": "The recipe offsets exits by 53 pixels per following selected neighbor. Wrapping labels or mixed-height rows would need a different distance.",
    "sourceType": "Pinned source",
    "rights": "Unknown",
    "terms": "Build UI credits its site as all rights reserved. No redistribution grant for this example was verified in the linked source. Public files and dependency declarations alone do not authorize copying it.",
    "sources": [
      [
        "Author walkthrough and demo link",
        "https://buildui.com/recipes/animated-list"
      ],
      [
        "Row grouping and exit calculation",
        "https://github.com/builduilabs/2023-09-10-animated-list-recipe/blob/cb7be0de105a18ec6d35641abea9c0314c5c8dd8/app/page.tsx"
      ],
      [
        "Project dependencies",
        "https://github.com/builduilabs/2023-09-10-animated-list-recipe/blob/cb7be0de105a18ec6d35641abea9c0314c5c8dd8/package.json"
      ],
      [
        "Revision and authorship",
        "https://github.com/builduilabs/2023-09-10-animated-list-recipe/commit/cb7be0de105a18ec6d35641abea9c0314c5c8dd8"
      ]
    ]
  }
]);
