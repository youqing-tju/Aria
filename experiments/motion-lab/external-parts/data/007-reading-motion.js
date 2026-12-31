works.push(...[
  {
    "id": "kanev-hue",
    "title": "Radial Color Picker · closing well",
    "category": "Color input",
    "by": [
      [
        "Rosen Kanev",
        "Author of the Vue component and documentation."
      ],
      [
        "Zlati Pehlivanov",
        "Author of the earlier AngularJS picker credited by Kanev."
      ]
    ],
    "tags": [
      "radial",
      "gradients",
      "color",
      "drag",
      "keyboard",
      "selection",
      "ripple",
      "collapse",
      "vue",
      "css"
    ],
    "clue": "The palette disappears into a swatch you can reopen without losing the hue.",
    "demo": "https://radial-color-picker.github.io/vue-color-picker/examples.html",
    "medium": "Live demo",
    "checked": "2026-12-31",
    "test": "Operated",
    "tryIt": "In Basic, focus the wheel and press End, then Right. Drag into blue and press Enter. Reopen from the small well, drag to three o’clock and press Page Up.",
    "saw": "The slider went from 50 to 359 to 0. Enter sent a pale echo out of the blue center before the wheel closed. The center reopened a small, faint rainbow that grew to full size. Its marker came back near 215°. Dragging right and pressing Page Up gave about 90° and 100°.",
    "review": {
      "visual": [
        8,
        "The center doubles as a durable color sample. The white handle gets hard to see near yellow."
      ],
      "motion": [
        9,
        "The ring recedes after a pulse. On return its color builds as the diameter grows, then the little marker lands."
      ],
      "interaction": [
        9,
        "The hue crosses the red seam in a single step. Fine and coarse keys work alongside free dragging, and closing retains the choice."
      ],
      "performance": [
        null,
        "No isolated timing or stability measurements."
      ]
    },
    "access": "Chrome exposed a named radial slider, a changing numeric value and an expanded flag. End, Right, Enter and Page Up worked. Spoken feedback and reduced motion were not tested.",
    "fit": "The pinned package is version 6.0.0 for Vue 3. It imports a separate rotator. The persistent variant keeps the palette open. This review covers Basic only.",
    "sourceType": "Pinned source",
    "rights": "Permissive source",
    "terms": "MIT for the Vue project, copyright Rosen Kanev. The credited AngularJS predecessor carries a separate MIT notice from Zlati Pehlivanov. No runtime or dependencies are bundled.",
    "sources": [
      [
        "Input, collapse and styling",
        "https://github.com/radial-color-picker/vue-color-picker/blob/76d7732df988effe04b8da6fe53b8aba934f7aa5/src/ColorPicker.vue"
      ],
      [
        "Vue package and dependencies",
        "https://github.com/radial-color-picker/vue-color-picker/blob/76d7732df988effe04b8da6fe53b8aba934f7aa5/package.json"
      ],
      [
        "Credits and lineage",
        "https://github.com/radial-color-picker/vue-color-picker/blob/76d7732df988effe04b8da6fe53b8aba934f7aa5/README.md"
      ],
      [
        "Vue project MIT notice",
        "https://github.com/radial-color-picker/vue-color-picker/blob/76d7732df988effe04b8da6fe53b8aba934f7aa5/LICENSE"
      ],
      [
        "Credited AngularJS project",
        "https://github.com/talamaska/angular-radial-color-picker/blob/7a1344daf02075d22c1eb1ac1dfc1fefdb25c3a0/README.md"
      ],
      [
        "Earlier MIT notice",
        "https://github.com/talamaska/angular-radial-color-picker/blob/7a1344daf02075d22c1eb1ac1dfc1fefdb25c3a0/LICENSE"
      ]
    ]
  },
  {
    "id": "johnston-trefoil",
    "title": "LDRS · Trefoil",
    "category": "Status",
    "by": [
      [
        "Griffin Johnston",
        "UI Ball creator and author of the ldrs package."
      ]
    ],
    "tags": [
      "geometric",
      "minimal",
      "path",
      "loop",
      "status",
      "indeterminate",
      "stroke",
      "svg",
      "css",
      "web-components"
    ],
    "clue": "A short black stroke traces all three points of a knot without retracing a step.",
    "demo": "https://uiball.com/ldrs/",
    "medium": "Live demo",
    "checked": "2026-12-31",
    "test": "Viewed",
    "tryIt": "Under The Loaders, open Trefoil, number 20. Focus Size and press End. In Stroke Length press Page Up. Follow the black head through a crossing, then press Escape.",
    "saw": "The pale knot stayed put as a black dash passed over a pointed tip, curved through the middle and turned the next corner. Size moved from 50 to 150. Length moved from 0.15 to 0.25, leaving more of the previous curve in view.",
    "review": {
      "visual": [
        9,
        "A very light continuous path makes the three crossings intelligible. The tiny default size softens the sharp tips."
      ],
      "motion": [
        9,
        "The bend at each tip makes a regular beat without a visible pause. The long sides let the eye catch up."
      ],
      "interaction": [
        null,
        "The loading mark runs by itself. The actions tested here belong to the author’s configuration panel."
      ],
      "performance": [
        null,
        "No isolated timing or stability measurements."
      ]
    },
    "access": "The gallery exposed labeled sliders. Escape closed the panel and restored focus to Trefoil. An accessible loading announcement and reduced motion were not verified for the mark.",
    "fit": "Two SVG paths share a normalized length. A changing CSS dash offset moves around one path. The host owns start, stop and the loading message. No percentage is represented.",
    "sourceType": "Pinned source",
    "rights": "Permissive source",
    "terms": "MIT for ldrs, copyright 2022 Griffin Johnston. Version 1.1.9 was inspected. Only the mark is reviewed. The gallery and package are not bundled.",
    "sources": [
      [
        "Web component and drawing",
        "https://github.com/GriffinJohnston/ldrs/blob/f759f65beb8ab4f4a1f010438072180693ca01ec/src/elements/trefoil.ts"
      ],
      [
        "Dash movement",
        "https://github.com/GriffinJohnston/ldrs/blob/f759f65beb8ab4f4a1f010438072180693ca01ec/src/elements/trefoil.scss"
      ],
      [
        "Path scaling",
        "https://github.com/GriffinJohnston/ldrs/blob/f759f65beb8ab4f4a1f010438072180693ca01ec/src/lib/scaleD.ts"
      ],
      [
        "Author and version",
        "https://github.com/GriffinJohnston/ldrs/blob/f759f65beb8ab4f4a1f010438072180693ca01ec/package.json"
      ],
      [
        "MIT license",
        "https://github.com/GriffinJohnston/ldrs/blob/f759f65beb8ab4f4a1f010438072180693ca01ec/LICENSE"
      ]
    ]
  },
  {
    "id": "rozmus-two-actions",
    "title": "Swipeable List · two actions",
    "category": "Task list",
    "by": [
      [
        "Marek Rozmus and contributors",
        "React reimplementation and demo. The README identifies the earlier Sandstream project."
      ]
    ],
    "tags": [
      "layered",
      "drag",
      "swipe",
      "threshold",
      "reveal",
      "menu",
      "list",
      "tasks",
      "react"
    ],
    "clue": "The actions stretch to share your pull, then settle into two thumb-sized slots.",
    "demo": "https://marekrozmus.github.io/react-swipeable-list/",
    "medium": "Live demo",
    "checked": "2026-12-31",
    "test": "Operated",
    "tryIt": "Choose iOS style with two actions. Keep full swipe off. Pull the first row right by a third, release and repeat past halfway. Drag the second row left past halfway. Leave the action labels alone.",
    "saw": "The short pull showed two narrow strips and snapped back. A longer pull stretched Accept and Waitlist before they contracted to equal slots. Reject and Delete stayed open on the next row while the first was still open. Dragging the first back closed it alone.",
    "review": {
      "visual": [
        7,
        "The shifting widths explain how much space is available. At very short pulls the labels crowd each other."
      ],
      "motion": [
        9,
        "Wide bands compress into a compact tray after release. Watching two rows stop independently makes the direction of each action clear."
      ],
      "interaction": [
        8,
        "Releasing early cancels cleanly. Both trays can stay open at once, leaving several nearby actions exposed."
      ],
      "performance": [
        null,
        "No isolated timing or stability measurements."
      ]
    },
    "access": "The action labels appeared as text in the sampled Chrome tree. No action was invoked. Keyboard alternatives, assistive technology and physical touch were not tested.",
    "fit": "Tested the iOS-style React example at the displayed 0.5 threshold. The demo also has one-action, full-swipe and other modes outside this observation.",
    "sourceType": "Pinned source",
    "rights": "Permissive source",
    "terms": "MIT for react-swipeable-list, copyright 2021 Marek Rozmus. The pinned package lists version 1.10.0. No permission for the sample portraits is assumed. Link only.",
    "sources": [
      [
        "Two-action example",
        "https://github.com/marekrozmus/react-swipeable-list/blob/10ca0c66f7ec4aa4904a02e8dd197180dc56b125/examples/src/ios/WithTwoActions.js"
      ],
      [
        "Gesture handling",
        "https://github.com/marekrozmus/react-swipeable-list/blob/10ca0c66f7ec4aa4904a02e8dd197180dc56b125/src/SwipeableListItem.js"
      ],
      [
        "Action handling",
        "https://github.com/marekrozmus/react-swipeable-list/blob/10ca0c66f7ec4aa4904a02e8dd197180dc56b125/src/SwipeAction.js"
      ],
      [
        "Project history and contributors",
        "https://github.com/marekrozmus/react-swipeable-list/blob/10ca0c66f7ec4aa4904a02e8dd197180dc56b125/README.md"
      ],
      [
        "Predecessor identified by the project",
        "https://github.com/sandstreamdev/react-swipeable-list"
      ],
      [
        "Version",
        "https://github.com/marekrozmus/react-swipeable-list/blob/10ca0c66f7ec4aa4904a02e8dd197180dc56b125/package.json"
      ],
      [
        "MIT notice",
        "https://github.com/marekrozmus/react-swipeable-list/blob/10ca0c66f7ec4aa4904a02e8dd197180dc56b125/LICENSE"
      ]
    ]
  },
  {
    "id": "agayev-download",
    "title": "Download Button · three readings",
    "category": "Progress",
    "by": [
      [
        "Arslan Agayev",
        "Figma design, motion study and web implementation, number 05 in the author’s series."
      ]
    ],
    "tags": [
      "editorial",
      "typography",
      "progress",
      "button",
      "click",
      "keyboard",
      "morph",
      "stroke",
      "spring",
      "svg",
      "web-animations"
    ],
    "clue": "A right-aligned arrow becomes the center of a progress ring without leaving the button.",
    "demo": "https://arslanagayev.github.io/download-button-animation/",
    "medium": "Live demo",
    "checked": "2026-12-31",
    "test": "Operated",
    "tryIt": "Use the regular view. Focus Download and press Space. Watch the ring, the large percentage and the fine rule below. Click the completed pill to reset. The file is a simulation.",
    "saw": "The text slipped away and the capsule narrowed around the arrow. At 45% and 68% the orange arc and rule tracked the counter. The orange pill came back with a check and Downloaded at 100%. A click reset it to 0. A second press during collapse still led to one completed state.",
    "review": {
      "visual": [
        9,
        "One signal color ties three very different scales together. The outsized numerals need generous space."
      ],
      "motion": [
        9,
        "The centered ring grows from the arrow’s old housing. Reopening the capsule makes the result readable again without moving the target."
      ],
      "interaction": [
        8,
        "Pointer and keyboard both started the simulation. A second click after completion resets it, a useful replay action with no visible label."
      ],
      "performance": [
        null,
        "No isolated timing or stability measurements."
      ]
    },
    "access": "The button had a visible keyboard outline. Chrome exposed Downloading and Saved status text, yet the completed button’s accessible name stayed Download. Reduced motion is handled in source and was not exercised here.",
    "fit": "A simulated fraction drives the SVG dash, number and CSS rule. A host would need real progress, cancellation and failure handling. The visual Saved message does not indicate any transfer.",
    "sourceType": "Pinned source",
    "rights": "Permissive source",
    "terms": "Repository code is MIT, copyright 2026 Arslan Agayev. The page uses remote fonts and the README links to a separate design file. Their distribution rights were not assessed here. Link only.",
    "sources": [
      [
        "Design notes and prototype credit",
        "https://github.com/arslanagayev/download-button-animation/blob/f41fa00d522bd42ce8c0b36fa36b46bf99941fce/README.md"
      ],
      [
        "Markup, status and font requests",
        "https://github.com/arslanagayev/download-button-animation/blob/f41fa00d522bd42ce8c0b36fa36b46bf99941fce/index.html"
      ],
      [
        "Simulated progress and reset",
        "https://github.com/arslanagayev/download-button-animation/blob/f41fa00d522bd42ce8c0b36fa36b46bf99941fce/script.js"
      ],
      [
        "Layout",
        "https://github.com/arslanagayev/download-button-animation/blob/f41fa00d522bd42ce8c0b36fa36b46bf99941fce/style.css"
      ],
      [
        "MIT license",
        "https://github.com/arslanagayev/download-button-animation/blob/f41fa00d522bd42ce8c0b36fa36b46bf99941fce/LICENSE"
      ],
      [
        "Author’s profile",
        "https://github.com/arslanagayev"
      ],
      [
        "Design link credited by the author",
        "https://www.figma.com/design/WIxy4pyOOsibfsuUIUq12B"
      ]
    ]
  }
]);
