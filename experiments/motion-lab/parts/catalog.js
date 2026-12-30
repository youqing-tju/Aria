// Local implementations, design references and interaction guidance have separate scopes.
globalThis.PartCatalog = {
  "pieces": [
    {
      "no": 1,
      "id": "twin-print",
      "name": "Twin Print",
      "kind": "Switch",
      "style": "Lenticular",
      "surface": [
        "#f3e6cd",
        "#dce4f2"
      ],
      "ink": "#6f4d27",
      "summary": "A sliver of night under every rib of glass.",
      "action": "Drag the print sideways or tap to change the light.",
      "keys": "Space or Enter switches sides. The left and right arrows select day and night. Escape or release beyond the frame cancels a drag.",
      "motion": "Two illustrated coastlines share a lighthouse. Each lens reveals a different fraction of the second print. A reflection moves ahead of the thumb and dies away at either stop. Rib spacing changes the printing metaphor independently of the saved value.",
      "contract": "Boolean. The host receives true for night. This part never changes the rest of the page.",
      "still": "The release swaps the complete print in one draw. A drag keeps the current picture until release.",
      "tags": {
        "style": [
          "lenticular",
          "glass",
          "landscape"
        ],
        "interaction": [
          "drag",
          "tap",
          "keyboard"
        ],
        "motion": [
          "interlace",
          "mask",
          "spring"
        ],
        "use": [
          "theme",
          "switch"
        ],
        "technology": [
          "canvas",
          "button"
        ]
      },
      "pattern": "switch",
      "reference": {
        "name": "Lenticular Printing",
        "creator": "Parallax Printing",
        "url": "https://parallaxprinting.com/lenticular-printing",
        "relation": "Optical principle",
        "note": "The explanation of interlacing under a lens suggested a moving boundary inside every stripe. This drawing is an artistic approximation of tilt.",
        "checked": "2026-12-30",
        "scope": "No permission to republish text, code or images verified. Reference only.",
        "verification": "Primary explanation read"
      },
      "labels": [
        "Day",
        "Night"
      ],
      "relationship": "original",
      "creator": "Aria Motion Lab",
      "license": "MIT"
    },
    {
      "no": 2,
      "id": "plus-one",
      "name": "Plus One",
      "kind": "Stepper",
      "style": "Clay",
      "surface": [
        "#f5dcd3",
        "#fae3ca"
      ],
      "ink": "#824631",
      "summary": "A little room for one more guest.",
      "action": "Press the caps to add or remove a guest.",
      "keys": "Tab between the two buttons. Use Enter or Space to commit. Drag off a cap or press Escape to back out.",
      "motion": "Each guest owns a separate spring. Growth changes the occupied span, so existing faces shift to make room. Fast motion widens a face as it flattens. Eyes turn before the group regains its balance.",
      "contract": "Integer from 1 through 5. The number and accessible announcement stay exact while the portrait catches up. A limit leaves the corresponding cap focusable and unavailable.",
      "still": "Arrivals and departures place the entire group immediately. The button still indicates a held press.",
      "tags": {
        "style": [
          "clay",
          "character",
          "playful"
        ],
        "interaction": [
          "press",
          "tap",
          "keyboard"
        ],
        "motion": [
          "squash",
          "reflow",
          "spring"
        ],
        "use": [
          "count",
          "stepper"
        ],
        "technology": [
          "canvas",
          "button",
          "live-region"
        ]
      },
      "pattern": "button",
      "reference": {
        "name": "Squash and Stretch",
        "creator": "Chris Hurtt · Animation Mentor",
        "url": "https://www.animationmentor.com/blog/squash-and-stretch-the-12-basic-principles-of-animation/",
        "relation": "Animation principle",
        "note": "The tutorial contrasts compressed and elongated poses. The group arrangement, guest designs and input mapping were developed here.",
        "checked": "2026-12-30",
        "scope": "No permission to republish text, code or images verified. Reference only.",
        "verification": "Primary explanation read"
      },
      "labels": {
        "1": "1 guest",
        "2": "2 guests",
        "3": "3 guests",
        "4": "4 guests",
        "5": "5 guests"
      },
      "relationship": "original",
      "creator": "Aria Motion Lab",
      "license": "MIT"
    },
    {
      "no": 3,
      "id": "iris-fader",
      "name": "Iris Fader",
      "kind": "Slider",
      "style": "Mechanical",
      "surface": [
        "#e2e3db",
        "#fff1bf"
      ],
      "ink": "#555427",
      "summary": "Turn a percentage into an opening you can see.",
      "action": "Slide along the rail to open the metal iris.",
      "keys": "Use the arrow keys for small steps or Home and End for limits. Escape during a drag restores the previous value. Release past an end to select its limit.",
      "motion": "The polygon radius follows the square root of the level. For any fixed number of blades, the aperture area therefore tracks the percentage. A moving seam connects each corner to the rim. The fader travels linearly.",
      "contract": "Integer from 0 through 100. Commits on release or native range input. This is an illustrated level, independent of hardware brightness or any calibrated f-stop.",
      "still": "Pointer tracking remains direct. Keyboard changes snap to the new level without a trailing movement.",
      "tags": {
        "style": [
          "mechanical",
          "industrial",
          "optical"
        ],
        "interaction": [
          "drag",
          "tap",
          "keyboard"
        ],
        "motion": [
          "aperture",
          "area",
          "rotation"
        ],
        "use": [
          "level",
          "slider"
        ],
        "technology": [
          "canvas",
          "range"
        ]
      },
      "pattern": "slider",
      "reference": {
        "name": "Understanding Maximum Aperture",
        "creator": "Nikon Imaging USA",
        "url": "https://www.nikonusa.com/learn-and-explore/c/tips-and-techniques/understanding-maximum-aperture",
        "relation": "Physical principle",
        "note": "An adjustable opening controls incident light. The geometry, brass light and off-axis fader are original drawings.",
        "checked": "2026-12-30",
        "scope": "No permission to republish text, code or images verified. Reference only.",
        "verification": "Primary explanation read"
      },
      "unit": "%",
      "relationship": "original",
      "creator": "Aria Motion Lab",
      "license": "MIT"
    },
    {
      "no": 4,
      "id": "fold-note",
      "name": "Fold Note",
      "kind": "Menu",
      "style": "Paper",
      "surface": [
        "#e3ebd7",
        "#f6dfbb"
      ],
      "ink": "#365642",
      "summary": "A reminder tucked into a pocket-size letter.",
      "action": "Open the stamp and choose a reminder time.",
      "keys": "Up or Down opens the choices. Use arrows, Home, End or the first letter. Enter or Space selects. Tab leaves the menu. Escape closes it without committing.",
      "motion": "Three paper slips extend in sequence. Alternating shear and shading turn changing projected height into a zigzag fold. The checkmark marks the saved choice while the focus ring travels separately.",
      "contract": "Indices 0, 1 and 2 select an hour, tomorrow or next week. The component supplies a choice only. The host owns any scheduling and should reserve space for the open menu.",
      "still": "Open and closed layouts switch immediately. Focus and the checkmark follow the same rules.",
      "tags": {
        "style": [
          "paper",
          "postal",
          "retro"
        ],
        "interaction": [
          "tap",
          "keyboard",
          "typeahead"
        ],
        "motion": [
          "fold",
          "stagger",
          "projection"
        ],
        "use": [
          "scheduling",
          "menu"
        ],
        "technology": [
          "canvas",
          "menu-button"
        ]
      },
      "pattern": "menu-button",
      "reference": {
        "name": "Endless Accordion Number Line for Choral Counting",
        "creator": "Paula Beardell Krieg",
        "url": "https://bookzoompa.wordpress.com/2015/10/04/endless-accordion/",
        "relation": "Material study",
        "note": "A folding paper number line suggested revealing a sequence from one small stack. The stamp, typography treatment, timing and interaction were designed for this menu.",
        "checked": "2026-12-30",
        "scope": "No permission to republish text, code or images verified. Reference only.",
        "verification": "Primary explanation read"
      },
      "labels": [
        "In an hour",
        "Tomorrow",
        "Next week"
      ],
      "relationship": "original",
      "creator": "Aria Motion Lab",
      "license": "MIT"
    },
    {
      "no": 5,
      "id": "pocket-plot",
      "name": "Pocket Plot",
      "kind": "Checklist",
      "style": "Pixel",
      "surface": [
        "#e1ebbd",
        "#9edacb"
      ],
      "ink": "#29564c",
      "summary": "Three small chores, one growing picture.",
      "action": "Check sunlight, water and compost in any order.",
      "keys": "Each checkbox has its own Tab stop. Space toggles just that task. Repeat to remove it or release outside to cancel.",
      "motion": "A fixed grid carries three independent signals. The sun lifts and warms the landscape, water climbs the pot and stretches the stem, and compost adds growth. The bloom takes its cue from the least complete signal. A single missing step can close it again.",
      "contract": "A bit mask from 0 through 7. Sunlight is bit 1, water is bit 2 and compost is bit 4. Keep the three completion flags in the host. Petal count only becomes visible when the flower opens.",
      "still": "The pot, sky, water and bloom resolve in one update. The accessible count is unchanged.",
      "tags": {
        "style": [
          "pixel",
          "botanical",
          "retro"
        ],
        "interaction": [
          "tap",
          "keyboard"
        ],
        "motion": [
          "growth",
          "threshold",
          "spring"
        ],
        "use": [
          "tasks",
          "progress",
          "checklist"
        ],
        "technology": [
          "canvas",
          "checkbox",
          "live-region"
        ]
      },
      "pattern": "checkbox",
      "labels": [
        "0 of 3",
        "1 of 3",
        "1 of 3",
        "2 of 3",
        "1 of 3",
        "2 of 3",
        "2 of 3",
        "3 of 3"
      ],
      "reference": {
        "checked": "2026-12-30",
        "verification": "Primary explanation read",
        "scope": "No permission to republish text, code or images verified. Reference only.",
        "name": "The Pixel Art Tutorial",
        "creator": "cure · Pixel Joint",
        "url": "https://pixeljoint.com/forum/forum_posts.asp?TID=11299",
        "relation": "Image construction",
        "note": "The tutorial discusses connected pixel clusters and cites prior community writing. This plant is made from hand-placed grid shapes, without sprites or a downloaded palette."
      },
      "relationship": "original",
      "creator": "Aria Motion Lab",
      "license": "MIT"
    },
    {
      "no": 6,
      "id": "pencil-task",
      "name": "Pencil Task",
      "kind": "Task",
      "style": "Hand drawn",
      "surface": [
        "#f7ecd3",
        "#d3e1ea"
      ],
      "ink": "#345069",
      "summary": "A task you can cross out and rub back in.",
      "action": "Drag through the words, or tap to finish or restore.",
      "keys": "Space or Enter toggles completion. Drag across the midpoint of the writing to choose a side. Escape or release outside the paper keeps the saved state.",
      "motion": "A fixed family of uneven strokes is progressively clipped at the pencil tip. The tick appears late. A return trip uses the same geometry in reverse and sheds eraser crumbs. The resting tool hints at the next action.",
      "contract": "Boolean completion. The study uses one fixed task title. A production host needs its own label and matching accessible name, and must fit the strike to the measured text.",
      "still": "The mark and tool swap on release. During a drag the original writing remains visible.",
      "tags": {
        "style": [
          "sketch",
          "paper",
          "ink"
        ],
        "interaction": [
          "drag",
          "tap",
          "keyboard"
        ],
        "motion": [
          "drawing",
          "mask",
          "reverse"
        ],
        "use": [
          "tasks",
          "completion",
          "undo"
        ],
        "technology": [
          "canvas",
          "checkbox"
        ]
      },
      "pattern": "checkbox",
      "labels": [
        "Open",
        "Done"
      ],
      "reference": {
        "checked": "2026-12-30",
        "verification": "Primary explanation read",
        "scope": "MIT applies to the upstream implementation. Original drawings here use no library code, examples or assets.",
        "name": "Rough.js",
        "creator": "Preet Shihn and contributors",
        "url": "https://roughjs.com/",
        "source": "https://github.com/rough-stuff/rough/blob/56a2762171b1294d643501e8d14f120db6b27bd7/src/renderer.ts",
        "terms": "https://github.com/rough-stuff/rough/blob/56a2762171b1294d643501e8d14f120db6b27bd7/LICENSE",
        "relation": "Rendering comparison",
        "note": "The renderer describes a double-line approach. Here three deterministic sine traces follow one clip, so rewinding never changes the handwriting."
      },
      "relationship": "original",
      "creator": "Aria Motion Lab",
      "license": "MIT"
    },
    {
      "no": 7,
      "id": "glass-route",
      "name": "Glass Route",
      "kind": "Radio group",
      "style": "Glass",
      "surface": [
        "#cde4db",
        "#c0dfea"
      ],
      "ink": "#274757",
      "summary": "Choose a place by looking closer.",
      "action": "Slide the lens across the map, or choose a stop.",
      "keys": "Arrows select and wrap between radio stops. Home and End jump to either end. Escape during a drag or release beyond the map restores the current stop.",
      "motion": "A cached map stays still. Nested circular crops magnify its landmarks, reducing the zoom across the rim. The text underneath the moving bead reverses contrast. Labels remain flat so the chosen name never bends.",
      "contract": "Integer from 0 through 2 for Grove, Cove and Town. Selection is reported once at release or at a keyboard destination. The illustration uses fictional locations.",
      "still": "The lens jumps to the chosen point. There is no travelling magnifier while dragging.",
      "tags": {
        "style": [
          "glass",
          "optical",
          "illustrated"
        ],
        "interaction": [
          "drag",
          "tap",
          "keyboard"
        ],
        "motion": [
          "refraction",
          "zoom",
          "spring"
        ],
        "use": [
          "navigation",
          "selection",
          "radio"
        ],
        "technology": [
          "canvas",
          "radio-group",
          "clipping"
        ]
      },
      "pattern": "radio",
      "labels": [
        "Grove",
        "Cove",
        "Town"
      ],
      "reference": {
        "checked": "2026-12-30",
        "verification": "Primary explanation read",
        "scope": "No permission to republish text, code or images verified. Reference only.",
        "name": "Liquid Glass in the Browser",
        "creator": "Chris Feijoo (Kube)",
        "url": "https://kube.io/blog/liquid-glass-css-svg/",
        "source": "https://github.com/kube/kube.io/blob/bd091c537fd502f2d1d4d60817e6f05626508e6b/app/data/articles/2025_10_04_liquid_glass_css_svg/article.mdx",
        "relation": "Optical reference",
        "note": "The article discusses displacement at a glass boundary. The study approximates that change with discrete canvas crops on a hand-drawn map. It implements no SVG displacement field."
      },
      "relationship": "original",
      "creator": "Aria Motion Lab",
      "license": "MIT"
    },
    {
      "no": 8,
      "id": "edit-reels",
      "name": "Edit Reels",
      "kind": "History",
      "style": "Cassette",
      "surface": [
        "#f5c380",
        "#f5a491"
      ],
      "ink": "#673a31",
      "summary": "A visible length of undo history.",
      "action": "Undo or redo an edit and watch the poster change.",
      "keys": "Tab between the transport keys. Space or Enter takes a step. Escape while pressing or release outside the key to cancel. The unavailable end stays focusable.",
      "motion": "A fixed amount of virtual tape changes hands at each step. The sum of the packed areas stays constant, so an emptying spool must turn faster. The new edit name appears immediately while the drawing catches up.",
      "contract": "Indices 0 through 4 choose five original poster states. Connect the index to a bounded undo history. A production host owns the edit stack and must reject stale changes. The transport has no audio.",
      "still": "Both spools, the central proof and button availability jump directly to their next states.",
      "tags": {
        "style": [
          "cassette",
          "retro",
          "mechanical"
        ],
        "interaction": [
          "press",
          "tap",
          "keyboard"
        ],
        "motion": [
          "rotation",
          "area",
          "transfer"
        ],
        "use": [
          "history",
          "undo",
          "progress"
        ],
        "technology": [
          "canvas",
          "button",
          "live-region"
        ]
      },
      "pattern": "button",
      "labels": [
        "Blank card",
        "Add sky",
        "Add sun",
        "Add hills",
        "Add frame"
      ],
      "reference": {
        "checked": "2026-12-30",
        "verification": "Primary explanation read",
        "scope": "No permission to republish text, code or images verified. Reference only.",
        "name": "Mathematics of Tape Recorders",
        "creator": "Nick Berry · DataGenetics",
        "url": "https://datagenetics.com/blog/march12018/",
        "relation": "Mechanical principle",
        "note": "The explanation of tape speed and winding radii suggested a finite editing history. Spool angles here are derived from radius differences and scaled for readability. The graphics are original."
      },
      "relationship": "original",
      "creator": "Aria Motion Lab",
      "license": "MIT"
    }
  ],
  "guidance": {
    "creator": "W3C Web Accessibility Initiative · ARIA Authoring Practices Guide contributors",
    "license": "W3C Software and Document License",
    "terms": "https://github.com/w3c/aria-practices/blob/cd214bd34a458293874367971d546c7c08c0e5d7/LICENSE.md",
    "notice": "Behavioral reference. No example code or illustrations included.",
    "patterns": {
      "switch": {
        "title": "Switch Pattern",
        "url": "https://www.w3.org/WAI/ARIA/apg/patterns/switch/",
        "source": "https://github.com/w3c/aria-practices/blob/cd214bd34a458293874367971d546c7c08c0e5d7/content/patterns/switch/switch-pattern.html"
      },
      "button": {
        "title": "Button Pattern",
        "url": "https://www.w3.org/WAI/ARIA/apg/patterns/button/",
        "source": "https://github.com/w3c/aria-practices/blob/cd214bd34a458293874367971d546c7c08c0e5d7/content/patterns/button/button-pattern.html"
      },
      "slider": {
        "title": "Slider Pattern",
        "url": "https://www.w3.org/WAI/ARIA/apg/patterns/slider/",
        "source": "https://github.com/w3c/aria-practices/blob/cd214bd34a458293874367971d546c7c08c0e5d7/content/patterns/slider/slider-pattern.html"
      },
      "menu-button": {
        "title": "Menu Button Pattern",
        "url": "https://www.w3.org/WAI/ARIA/apg/patterns/menu-button/",
        "source": "https://github.com/w3c/aria-practices/blob/cd214bd34a458293874367971d546c7c08c0e5d7/content/patterns/menu-button/menu-button-pattern.html"
      },
      "checkbox": {
        "title": "Checkbox Pattern",
        "url": "https://www.w3.org/WAI/ARIA/apg/patterns/checkbox/",
        "source": "https://github.com/w3c/aria-practices/blob/cd214bd34a458293874367971d546c7c08c0e5d7/content/patterns/checkbox/checkbox-pattern.html"
      },
      "radio": {
        "title": "Radio Group Pattern",
        "url": "https://www.w3.org/WAI/ARIA/apg/patterns/radio/",
        "source": "https://github.com/w3c/aria-practices/blob/cd214bd34a458293874367971d546c7c08c0e5d7/content/patterns/radio/radio-group-pattern.html"
      }
    }
  }
};
