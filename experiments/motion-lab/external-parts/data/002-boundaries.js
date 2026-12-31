works.push(...[
  {
    "id": "horizon-toggle",
    "title": "Horizon",
    "category": "Switch",
    "by": [
      [
        "Alfie Jones",
        "Theme Toggles designer and maintainer"
      ]
    ],
    "tags": [
      "minimal",
      "silhouette",
      "svg",
      "click",
      "keyboard",
      "switch",
      "horizon",
      "clip-path",
      "light-dark"
    ],
    "clue": "One sun and a fixed line tell both halves of the day.",
    "demo": "https://toggles.dev/toggles/horizon",
    "medium": "Live demo",
    "checked": "2026-12-31",
    "test": "Operated",
    "tryIt": "Use the large preview beside the installation instructions. Click the sun, press Space to bring it back, then compare two successive Enter presses.",
    "saw": "The eight-point sun sank through a narrow gap above the baseline. The lower points and most of the inner ring disappeared in order. A small crown stayed above the line. Space restored the full sun with a visible focus frame. Two Enter presses brought it back again.",
    "review": {
      "visual": [
        9,
        "The negative space around the inner disc survives the crop. Even the low state has a deliberate outline, though an isolated still could mean either dusk or dawn."
      ],
      "motion": [
        8,
        "The baseline never moves. The clipped rays make vertical travel easy to follow without replacing the symbol. The middle of the sweep carries most of the change."
      ],
      "interaction": [
        7,
        "Click and keyboard activation were repeatable. The shared name on the page header and preview makes it easy to operate the wrong one."
      ],
      "performance": [
        null,
        "No isolated timing or stability measurements."
      ]
    },
    "access": "Both buttons were named Toggle theme. The preview had visible keyboard focus but no aria-pressed value in either state checked. The React source supports a pressed state. Reduced motion was not tested live.",
    "fit": "The published React component uses a per-instance clip ID, motion-safe classes and a host-provided toggle state. Test the actual framework and styling setup before use.",
    "sourceType": "Pinned source",
    "rights": "Permissive source",
    "terms": "Theme Toggles states MIT in its README and @theme-toggles/react 5.0.5 manifest. A complete upstream notice for this revision and dependency clearance were not established. Only links are included.",
    "sources": [
      [
        "Horizon definition",
        "https://github.com/AlfieJones/theme-toggles/blob/b6f8b5f8217bcd596753230d3e051d58ee419496/packages/toggles/src/horizon/index.ts"
      ],
      [
        "React button",
        "https://github.com/AlfieJones/theme-toggles/blob/b6f8b5f8217bcd596753230d3e051d58ee419496/packages/react/src/Horizon.tsx"
      ],
      [
        "Package and license",
        "https://github.com/AlfieJones/theme-toggles/blob/b6f8b5f8217bcd596753230d3e051d58ee419496/packages/react/package.json"
      ],
      [
        "MIT declaration",
        "https://github.com/AlfieJones/theme-toggles/blob/b6f8b5f8217bcd596753230d3e051d58ee419496/README.md#license"
      ],
      [
        "Author’s design workflow",
        "https://github.com/AlfieJones/theme-toggles/blob/b6f8b5f8217bcd596753230d3e051d58ee419496/design.md"
      ],
      [
        "Alfie Jones · Theme Toggles",
        "https://dev.to/alfiejones/adding-an-animated-dark-theme-toggle-to-your-website-3018"
      ]
    ]
  },
  {
    "id": "build-ui-elastic-slider",
    "title": "Elastic Slider",
    "category": "Slider",
    "by": [
      [
        "Sam Selikoff",
        "Build UI recipe and implementation"
      ]
    ],
    "tags": [
      "elastic",
      "minimal",
      "drag",
      "keyboard",
      "range",
      "overflow",
      "spring",
      "react",
      "sound-control"
    ],
    "clue": "Drag beyond the limit. The speaker makes room for a longer track while the value stays put.",
    "demo": "https://2024-02-05-recipe-elastic-slider.vercel.app/",
    "medium": "Live demo",
    "checked": "2026-12-31",
    "test": "Operated",
    "tryIt": "Start at mid-volume and pull well past each speaker. Release outside the track. With focus on the slider, try End, Left, Home and Right.",
    "saw": "The readout in the accessibility tree went from 50 to 100. The line and right speaker stretched apart and rebounded to a full track. Dragging off the left gave a longer empty rail before settling at zero. End reached 100, Left gave 99 and Home gave 0. Right at 0 left the readout at 0.",
    "review": {
      "visual": [
        8,
        "The tiny speakers double as moving boundaries. A spare track keeps the stretch visible. There is no visible number for precise setting."
      ],
      "motion": [
        9,
        "The two ends react differently to an overshoot. The stressed end yields, then recoils past its resting point while the fill stays at the limit."
      ],
      "interaction": [
        7,
        "The drag communicates a hard boundary without a dead stop. Directional keyboard steps were asymmetric in the test."
      ],
      "performance": [
        null,
        "No isolated timing or stability measurements."
      ]
    },
    "access": "The slider exposed its number but no name in the sampled tree. The recipe applies floor rounding to a 0.01 step. This is consistent with the failed upward step at zero. Assistive technology was not tested.",
    "fit": "The recipe uses Radix Slider, Framer Motion and Heroicons. This demo adjusts its own value. System audio and media playback were outside the check.",
    "sourceType": "Pinned source",
    "rights": "Unknown",
    "terms": "The Build UI recipe and public example repository show the implementation. No applicable redistribution grant was identified in the README or package metadata. Dependencies have their own terms.",
    "sources": [
      [
        "Original Build UI recipe",
        "https://buildui.com/recipes/elastic-slider"
      ],
      [
        "Sam Selikoff · walkthrough",
        "https://www.youtube.com/watch?v=k9onbcqxDwU"
      ],
      [
        "Range implementation",
        "https://github.com/builduilabs/2024-02-05-recipe-elastic-slider/blob/b618c5ad3528afc9d209843e2d7bc76f224a57af/app/page.tsx"
      ],
      [
        "Dependency manifest",
        "https://github.com/builduilabs/2024-02-05-recipe-elastic-slider/blob/b618c5ad3528afc9d209843e2d7bc76f224a57af/package.json"
      ],
      [
        "Repository README",
        "https://github.com/builduilabs/2024-02-05-recipe-elastic-slider/blob/b618c5ad3528afc9d209843e2d7bc76f224a57af/README.md"
      ]
    ]
  },
  {
    "id": "kowalski-hold",
    "title": "Hold to Delete",
    "category": "Button",
    "by": [
      [
        "Emil Kowalski",
        "Design, tutorial and demonstration"
      ]
    ],
    "tags": [
      "minimal",
      "hold",
      "keyboard",
      "cancellation",
      "confirmation",
      "clip-path",
      "css",
      "overlay"
    ],
    "clue": "A press paints the icon and its lettering as one advancing strip. Letting go erases it.",
    "demo": "https://emilkowal.ski/ui/building-a-hold-to-delete-component",
    "medium": "Live demo",
    "checked": "2026-12-31",
    "test": "Operated",
    "tryIt": "Use the first tutorial sample. Hold briefly and release before the fill completes. Repeat with Space on the focused button.",
    "saw": "A pink edge entered from the left. Where it crossed the trash icon and the first part of the label, their ink changed to red without shifting the remaining letters. Early release cleared the tint quickly. Space repeated the partial sweep inside a dark focus outline.",
    "review": {
      "visual": [
        8,
        "The exact registration of the two text layers makes a single crisp seam. The red on pink is more delicate than the resting black text."
      ],
      "motion": [
        9,
        "The slow, even advance and the much quicker retreat make hesitation visible. The article specifies a two-second fill and a 200 ms release. These are author settings."
      ],
      "interaction": [
        8,
        "A short press was easy to abandon with the pointer or keyboard. There was no independent progress readout in the observed partial state."
      ],
      "performance": [
        null,
        "No isolated timing or stability measurements."
      ]
    },
    "access": "The first example exposed a named button and visible keyboard focus. Only the early release path was exercised. Completion and screen reader feedback are unknown.",
    "fit": "The sample demonstrates a visual hold. No data was targeted. A full action, persistence, cancellation semantics and recovery require separate validation.",
    "sourceType": "Creator account",
    "rights": "Unknown",
    "terms": "Kowalski’s public tutorial includes a playground and links to his original post. The page did not establish a license to redistribute the example or icon. The post link was traced through the tutorial and was not replayed separately.",
    "sources": [
      [
        "Creator’s linked post",
        "https://x.com/emilkowalski/status/1901689149154869746"
      ],
      [
        "Emil Kowalski",
        "https://emilkowal.ski/"
      ]
    ]
  },
  {
    "id": "wind-toy",
    "title": "Wind Toy",
    "category": "Status",
    "by": [
      [
        "Utkarsh Verma",
        "Original SVG Spinners artwork and animation"
      ]
    ],
    "tags": [
      "kinetic",
      "silhouette",
      "rotation",
      "progress",
      "loop",
      "svg",
      "smil",
      "decorative"
    ],
    "clue": "Eight curled blades read as a turning pinwheel at the size of an icon.",
    "demo": "https://github.com/n3r4zzurr0/svg-spinners/blob/abfa05c49acf005b8b1e0ef8eb25a67a7057eb20/svg-smil/wind-toy.svg",
    "medium": "Source preview",
    "checked": "2026-12-31",
    "test": "Viewed",
    "tryIt": "Play the credited SVG here, or open the original file and choose its rendered preview. Look at the small white cuts between adjacent blades.",
    "saw": "The unchanged 24-unit SMIL file played in Chromium. Tapered black blades turned clockwise together around a fixed central point. The open edges expose the white background as a second set of curved blades.",
    "review": {
      "visual": [
        8,
        "The small negative shapes keep a dense black symbol surprisingly light. Its center nearly closes at the native size."
      ],
      "motion": [
        8,
        "A single uniform rotation reads as a pinwheel because each blade curls away from the next. The symmetry makes successive poses look very similar."
      ],
      "interaction": [
        null,
        "Passive indicator. Playback controls belong to this index. There was no author-supplied input to assess."
      ],
      "performance": [
        null,
        "No isolated timing or stability measurements."
      ]
    },
    "access": "The SVG repeats indefinitely. The host must provide a text equivalent and a reduced-motion alternative. This index loads it only on request and removes it on stop or when hidden.",
    "fit": "One SVG path and a repeating SMIL rotation. The file specifies a 1.5-second turn. Read the upstream note about image zoom in WebKit before adopting it.",
    "sourceType": "Pinned source",
    "rights": "Permissive source",
    "terms": "MIT, Utkarsh Verma. The exact SMIL SVG and complete license are included. Inspection found no external URLs to load, scripts, fonts or other dependencies. The CSS version and the surrounding site are linked only.",
    "sources": [
      [
        "Upstream gallery",
        "https://github.com/n3r4zzurr0/svg-spinners#preview"
      ],
      [
        "CSS counterpart",
        "https://github.com/n3r4zzurr0/svg-spinners/blob/abfa05c49acf005b8b1e0ef8eb25a67a7057eb20/svg-css/wind-toy.svg"
      ],
      [
        "Usage notes and credit",
        "https://github.com/n3r4zzurr0/svg-spinners/blob/abfa05c49acf005b8b1e0ef8eb25a67a7057eb20/README.md"
      ],
      [
        "MIT license",
        "https://github.com/n3r4zzurr0/svg-spinners/blob/abfa05c49acf005b8b1e0ef8eb25a67a7057eb20/LICENSE"
      ]
    ],
    "asset": {
      "file": "assets/n3r4zzurr0/svg-spinners/svg-smil/wind-toy.svg",
      "blob": "0300b73acdc2c5e82676b07ac3f97f4a056fcf4f",
      "license": "assets/n3r4zzurr0/svg-spinners/LICENSE",
      "licenseBlob": "36abd508ef49414ba8be247357fad412d03d438f",
      "author": "Utkarsh Verma"
    }
  }
]);
