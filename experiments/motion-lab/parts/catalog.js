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
    },
    {
      "no": 9,
      "id": "night-jelly",
      "name": "Night Jelly",
      "kind": "Disclosure",
      "style": "Bioluminescent",
      "surface": [
        "#b7ddf3",
        "#b1a5e9"
      ],
      "ink": "#22254d",
      "summary": "Pull two messages out of the midnight zone.",
      "action": "Tap the jelly or drag down. Pull up to fold away.",
      "keys": "Enter or Space toggles the two updates. Escape during a drag reverts it. Escape when open closes the list. Release outside to cancel.",
      "motion": "A flexible bell rises as the header clears the text. A single bright point travels around the rim. A second, slower track tugs on the tendrils. The jelly comes to rest after both tracks settle.",
      "contract": "One Boolean controls expansion. Opening the list does not mark messages as read. Replace the sample strings in the local news array and keep the accessible list in sync. Use a scrolling disclosure for long messages.",
      "still": "The header, bell, chevron and list resolve together on activation. A drag still follows direct input.",
      "tags": {
        "style": [
          "bioluminescent",
          "deep-sea",
          "character"
        ],
        "interaction": [
          "pull",
          "tap",
          "keyboard"
        ],
        "motion": [
          "phase",
          "spring",
          "reveal"
        ],
        "use": [
          "notification",
          "disclosure",
          "status"
        ],
        "technology": [
          "canvas",
          "button",
          "list"
        ]
      },
      "pattern": "disclosure",
      "labels": [
        "Folded",
        "Expanded"
      ],
      "reference": {
        "checked": "2026-12-30",
        "verification": "Primary explanation read",
        "scope": "MBARI publishes a copyright notice. Permission for its imagery is unverified. Link only.",
        "name": "Deep-sea crown jelly",
        "creator": "Monterey Bay Aquarium Research Institute",
        "url": "https://www.mbari.org/animal/deep-sea-crown-jelly/",
        "relation": "Biological inspiration",
        "note": "The animal account describes a rotating blue alarm signal. This imagined, softly lit messenger borrows the idea of traveling light, with its own shapes, colors and timing."
      },
      "relationship": "original",
      "creator": "Aria Motion Lab",
      "license": "MIT"
    },
    {
      "no": 10,
      "id": "lace-link",
      "name": "Lace Link",
      "kind": "Linked inputs",
      "style": "Needlework",
      "surface": [
        "#ffe1b9",
        "#df9f92"
      ],
      "ink": "#542244",
      "summary": "Stitch two print margins together.",
      "action": "Link the sides, then try a plus or minus key.",
      "keys": "Space or Enter joins the margins at the left value, then separates them without losing the shared setting. Tab moves between the link and four step buttons. Release outside or press Escape during a press to cancel.",
      "motion": "Pairs of stranded threads reach across brass eyes on a twill ground. Staggered crossings join two number tapes. Each window shifts by a physical length, independent of the time it takes the seam to close.",
      "contract": "Each side has four steps of 2, 4, 6 and 8 mm. For independent zero-based indices use left + 4 × right. Linked values use 16 + the shared index. Linking copies the left margin to the right. Save both dimensions atomically. The cloth never changes a document itself.",
      "still": "The seam, numbers, pressed state and available steps change together.",
      "tags": {
        "style": [
          "textile",
          "needlework",
          "tactile"
        ],
        "interaction": [
          "tap",
          "press",
          "keyboard"
        ],
        "motion": [
          "stitch",
          "coupling",
          "stagger"
        ],
        "use": [
          "layout",
          "stepper",
          "link"
        ],
        "technology": [
          "canvas",
          "button",
          "live-region"
        ]
      },
      "pattern": "button",
      "labels": [
        "2 / 2 mm",
        "4 / 2 mm",
        "6 / 2 mm",
        "8 / 2 mm",
        "2 / 4 mm",
        "4 / 4 mm",
        "6 / 4 mm",
        "8 / 4 mm",
        "2 / 6 mm",
        "4 / 6 mm",
        "6 / 6 mm",
        "8 / 6 mm",
        "2 / 8 mm",
        "4 / 8 mm",
        "6 / 8 mm",
        "8 / 8 mm",
        "Both 2 mm",
        "Both 4 mm",
        "Both 6 mm",
        "Both 8 mm"
      ],
      "reference": {
        "checked": "2026-12-30",
        "verification": "Primary explanation read",
        "scope": "The school restricts reproduction. No part of the site, instructions or diagrams is bundled.",
        "name": "Laced herringbone stitch",
        "creator": "Royal School of Needlework · RSN Stitch Bank",
        "url": "https://rsnstitchbank.org/stitch/laced-herringbone-stitch",
        "relation": "Textile reference",
        "terms": "https://rsnstitchbank.org/terms/",
        "note": "A second thread accenting crossings suggested a visual link. The moving cords, three knots and margin drums are original UI symbols. This is not a sewing guide."
      },
      "relationship": "original",
      "creator": "Aria Motion Lab",
      "license": "MIT"
    },
    {
      "no": 11,
      "id": "mercury-drop",
      "name": "Silver Pop",
      "kind": "Reaction",
      "style": "Liquid metal",
      "surface": [
        "#c9d5ff",
        "#f0c2fa"
      ],
      "ink": "#302254",
      "summary": "Break a chrome drop into two, then let it heal.",
      "action": "Tap to cycle through boosts or drag to a notch.",
      "keys": "Space or Enter cycles from off through three and back. Left and Right move one level. Home and End reach the limits. Press Escape during a drag or release outside the frame to discard a preview.",
      "motion": "Two weighted centers move at different speeds. Along each vertical slice the combined field decreases with height. Bisection finds the silver edge. Separate bands of reflected light bend around the lobes as they part and meet.",
      "contract": "An integer from 0 through 3 is a reaction level. Use 0 to withdraw it. The callback fires only after release or a command, so a host can change a local preference without transmitting intermediate boosts.",
      "still": "Both drops arrive together and the text and notches report the same level. Direct dragging stays available.",
      "tags": {
        "style": [
          "chrome",
          "liquid",
          "iridescent"
        ],
        "interaction": [
          "tap",
          "drag",
          "keyboard"
        ],
        "motion": [
          "metaball",
          "reflection",
          "spring"
        ],
        "use": [
          "reaction",
          "feedback",
          "intensity"
        ],
        "technology": [
          "canvas",
          "button",
          "live-region"
        ]
      },
      "pattern": "button",
      "labels": [
        "Off",
        "One",
        "Two",
        "Three"
      ],
      "reference": {
        "checked": "2026-12-30",
        "verification": "Read the article and the pinned companion README",
        "scope": "The author's companion repository grants MIT terms for its software. Article and illustration rights are separate. No upstream code or assets included.",
        "name": "Metaballs and Marching Squares",
        "creator": "Jamie Wong",
        "url": "https://jamie-wong.com/2014/08/19/metaballs-and-marching-squares/",
        "source": "https://github.com/jlfwong/metaballs/blob/2caead5e5d9363ebba518529dd80dbc25b07d3da/README.md",
        "terms": "https://github.com/jlfwong/metaballs/blob/2caead5e5d9363ebba518529dd80dbc25b07d3da/README.md",
        "relation": "Field geometry",
        "note": "Wong explains a general contouring method. The centers here share an axis, so the original implementation can solve a single height per column without a grid of cases."
      },
      "relationship": "original",
      "creator": "Aria Motion Lab",
      "license": "MIT"
    },
    {
      "no": 12,
      "id": "bauhaus-box",
      "name": "Form Index",
      "kind": "View toggle",
      "style": "Geometric print",
      "surface": [
        "#efd888",
        "#e4b385"
      ],
      "ink": "#342018",
      "summary": "One collection in two layouts. Keep your place.",
      "action": "Select a print, then switch between list and grid.",
      "keys": "Tab to Grid view and toggle with Space or Enter. Tab to a cover and activate it, or follow the arrow keys through the artwork. Up and Down jump a row in the current layout. A canceled press keeps the selection.",
      "motion": "The same four covers change bounds between an index and a contact sheet. Each pair separates horizontally before using the full row height. The two rows move at slightly different rates and retain momentum through a reversal. Each real button tracks its cover.",
      "contract": "Value 0–3 selects an item in the list. Add 4 for grid mode. Changing the layout preserves the low two bits. Replace the sample ordering with stable document IDs before storing a selection.",
      "still": "The layout and hit targets change together without an intermediate arrangement. The selected cover keeps its check.",
      "tags": {
        "style": [
          "geometric",
          "print",
          "bauhaus"
        ],
        "interaction": [
          "tap",
          "press",
          "keyboard"
        ],
        "motion": [
          "layout",
          "shared-element",
          "stagger"
        ],
        "use": [
          "layout",
          "selection",
          "view"
        ],
        "technology": [
          "canvas",
          "button",
          "live-region"
        ]
      },
      "pattern": "button",
      "labels": [
        "List · Orbit",
        "List · Flight",
        "List · Stairs",
        "List · Echo",
        "Grid · Orbit",
        "Grid · Flight",
        "Grid · Stairs",
        "Grid · Echo"
      ],
      "reference": {
        "checked": "2026-12-30",
        "verification": "Read the article and its license footer",
        "scope": "The article footer lists CC BY 3.0 for content and Apache 2.0 for code examples, subject to its exceptions. Only the concept is referenced here.",
        "name": "FLIP Your Animations",
        "creator": "Paul Lewis · Aerotwist",
        "url": "https://aerotwist.com/blog/flip-your-animations/",
        "terms": "https://aerotwist.com/blog/flip-your-animations/",
        "relation": "Layout technique",
        "note": "Lewis describes working from first and last boxes. This control calculates both from its own small grid, draws original posters and moves the semantic hit targets without measuring the page."
      },
      "relationship": "original",
      "creator": "Aria Motion Lab",
      "license": "MIT"
    },
    {
      "no": 13,
      "id": "gold-mend",
      "name": "Gold Mend",
      "kind": "Progress",
      "style": "Glazed ceramic",
      "surface": [
        "#ebdfc5",
        "#d9b991"
      ],
      "ink": "#443424",
      "summary": "A quiet record of four steps, joined in gold.",
      "action": "Mend the bowl one piece at a time. Undo any step.",
      "keys": "Tab between Mend and Back. Use Enter or Space. Release outside or cancel a press with Escape. The first and last values have quiet stops.",
      "motion": "Each shard rotates around its own attachment point, then a warm seam traces its edge. The lacquer lines stay visible as a record of progress. Back runs the same construction in reverse.",
      "contract": "An integer from 0 to 4 represents completed steps. In a read-only progress view the host should remove the step actions and set the value from actual job events. The artwork does not estimate remaining time.",
      "still": "Each joint and the numeric reading settle immediately. The progress element remains available.",
      "tags": {
        "style": [
          "ceramic",
          "kintsugi",
          "gold"
        ],
        "interaction": [
          "press",
          "tap",
          "keyboard"
        ],
        "motion": [
          "assembly",
          "stroke",
          "rotation"
        ],
        "use": [
          "progress",
          "stepper",
          "feedback"
        ],
        "technology": [
          "canvas",
          "button",
          "progress"
        ]
      },
      "labels": [
        "0 of 4",
        "1 of 4",
        "2 of 4",
        "3 of 4",
        "4 of 4"
      ],
      "pattern": "button",
      "reference": {
        "checked": "2026-12-30",
        "verification": "Primary explanation read",
        "scope": "No permission to republish text, code or images verified. Reference only.",
        "name": "Kintsugi · Japanese repair technique",
        "creator": "Japan House London",
        "url": "https://www.japanhouselondon.uk/read-and-watch/kintsugi/",
        "relation": "Material reference",
        "note": "The article describes lacquer joins finished with powdered gold. The bowl, fracture paths and sequence here were designed for a four-step indicator. They are not a record of a real restoration."
      },
      "relationship": "original",
      "creator": "Aria Motion Lab",
      "license": "MIT"
    },
    {
      "no": 14,
      "id": "split-time",
      "name": "Split Time",
      "kind": "Time field",
      "style": "Departure board",
      "surface": [
        "#e2d4ab",
        "#86b8b5"
      ],
      "ink": "#1b3e42",
      "summary": "Turn midnight over on four mechanical leaves.",
      "action": "Use the five-minute keys to cross midnight.",
      "keys": "Tab between the two keys. Space or Enter steps five minutes. Left or Right changes one minute, Shift adds an hour instead. Home and End reach 00:00 and 23:59. Cancel a press with Escape or an outside release.",
      "motion": "Each changed digit presents two fixed half faces behind a turning leaf. A cosine compresses the leaf to its hinge before revealing the next lower half. A reversal keeps the moving leaf. A third target replaces its less visible face.",
      "contract": "A strict HH:MM string covers all 1,440 wall-clock minutes. The control wraps at midnight. A host must own dates, time zones, ambiguous clock changes and scheduling authorization. Editing this sample never moves a real booking.",
      "still": "All four digits switch directly. Minute steps, hour steps and wrap are unchanged.",
      "tags": {
        "style": [
          "mechanical",
          "station",
          "retro"
        ],
        "interaction": [
          "press",
          "keyboard",
          "tap"
        ],
        "motion": [
          "hinge",
          "projection",
          "stagger"
        ],
        "use": [
          "time",
          "stepper",
          "schedule"
        ],
        "technology": [
          "canvas",
          "button",
          "live-region"
        ]
      },
      "pattern": "button",
      "reference": {
        "checked": "2026-12-30",
        "verification": "Read the pinned hardware project overview and license",
        "scope": "The project declares Apache 2.0. No files, glyph designs, hardware plans or media are reused.",
        "name": "Split-Flap Display",
        "creator": "Scott Bezek and the splitflap contributors",
        "url": "https://github.com/scottbez1/splitflap",
        "source": "https://github.com/scottbez1/splitflap/blob/87b17c531ca57b0bf10e86754e9d6b404b11a131/README.md",
        "terms": "https://github.com/scottbez1/splitflap/blob/87b17c531ca57b0bf10e86754e9d6b404b11a131/LICENSE.txt",
        "relation": "Physical mechanism",
        "note": "The project shows a modular physical character display. This time field uses four local projections and a system typeface. It has no hardware or timer dependency."
      },
      "relationship": "original",
      "creator": "Aria Motion Lab",
      "license": "MIT"
    },
    {
      "no": 15,
      "id": "comic-tip",
      "name": "Press Tips",
      "kind": "Toggletip",
      "style": "Comic print",
      "surface": [
        "#ffe793",
        "#ff9c79"
      ],
      "ink": "#34233a",
      "summary": "Three small print hints share one speech balloon.",
      "action": "Open a hint, then switch directly to either side.",
      "keys": "Tab between Bleed, Ink and Fold. Activate with Space or Enter. Press again, hit Escape while on a key or click outside the part to dismiss. A canceled press leaves the current hint alone.",
      "motion": "A white speech balloon unfolds from its pointer. At either edge the body stops short of the border while the tail follows its trigger. Lateral velocity bends the join as one topic hands off to another.",
      "contract": "Use 0 for closed and 1, 2 or 3 for a short help message. This is temporary UI state. Keep essential instructions in the form and use an actual dialog for interactive content.",
      "still": "The bubble, trigger highlight and live message move to the new topic immediately. There is no hover delay.",
      "tags": {
        "style": [
          "comic",
          "halftone",
          "print"
        ],
        "interaction": [
          "tap",
          "keyboard",
          "dismiss"
        ],
        "motion": [
          "anchor",
          "spring",
          "morph"
        ],
        "use": [
          "help",
          "hint",
          "feedback"
        ],
        "technology": [
          "canvas",
          "button",
          "live-region"
        ]
      },
      "pattern": "button",
      "labels": [
        "Closed",
        "Bleed",
        "Ink",
        "Fold"
      ],
      "reference": {
        "checked": "2026-12-30",
        "verification": "Primary explanation read",
        "scope": "No permission to republish text, code or images verified. Reference only.",
        "name": "Tooltips & Toggletips",
        "creator": "Heydon Pickering · Inclusive Components",
        "url": "https://inclusive-components.design/tooltips-toggletips/",
        "relation": "Interaction principle",
        "note": "The article distinguishes on-demand help from hover or focus tooltips. These buttons update one polite output. The graphic uses a separate, locally drawn tail and never relies on hover."
      },
      "relationship": "original",
      "creator": "Aria Motion Lab",
      "license": "MIT"
    },
    {
      "no": 16,
      "id": "gator-tag",
      "name": "Gator Tag",
      "kind": "Text entry",
      "style": "Cartoon",
      "surface": [
        "#ffedb6",
        "#f6a879"
      ],
      "ink": "#443123",
      "summary": "Type a small word. A little press makes a label.",
      "action": "Try MINT, then type your own word and print it.",
      "keys": "Use Tab to reach the text field and Print. Type two to five ASCII letters. Press Enter in the field or activate Print. Escape in the field restores the previous label. Release away from Print to cancel.",
      "motion": "The pupils respond to the caret. A blink, a slower jaw and an emerging paper label answer a valid print. Invalid input keeps the field in focus and repeats the visible length and alphabet rule.",
      "contract": "The initial value is an empty string. The sample draft is MINT. Only an explicit valid submission emits two to five uppercase ASCII letters. Changes to the draft and rejected input stay local. No printer, account or network is involved.",
      "still": "The eyes and slip reach their destinations directly. Errors still have focus, a visible rule, an invalid state and an announced message.",
      "tags": {
        "style": [
          "cartoon",
          "character",
          "toy"
        ],
        "interaction": [
          "type",
          "press",
          "keyboard"
        ],
        "motion": [
          "tracking",
          "spring",
          "reveal"
        ],
        "use": [
          "form",
          "validation",
          "feedback"
        ],
        "technology": [
          "canvas",
          "button",
          "textbox",
          "live-region"
        ]
      },
      "pattern": "button",
      "labels": [
        "Draft"
      ],
      "reference": {
        "checked": "2026-12-30",
        "verification": "Primary explanation read",
        "scope": "No permission to republish text, code or images verified. Reference only.",
        "name": "Animated login screen design",
        "creator": "JcToon · Rive",
        "url": "https://rive.app/blog/animated-login-screen-design",
        "relation": "Responsive character reference",
        "note": "The author discusses directing a character's gaze as a person types. This original reptile prints a short tag, using native text selection and drawn shapes. No rig, character art or animation files are included."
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
      },
      "disclosure": {
        "title": "Disclosure Pattern",
        "url": "https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/",
        "source": "https://github.com/w3c/aria-practices/blob/cd214bd34a458293874367971d546c7c08c0e5d7/content/patterns/disclosure/disclosure-pattern.html"
      }
    }
  }
};
