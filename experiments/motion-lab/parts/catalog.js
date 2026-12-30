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
    },
    {
      "no": 17,
      "id": "night-line",
      "name": "Night Line",
      "kind": "Snap drawer",
      "style": "City pop",
      "surface": [
        "#f2b7b3",
        "#9b97e5"
      ],
      "ink": "#29224e",
      "summary": "Uncover a route against a sunset skyline.",
      "action": "Pull the grip up to peek, then open the whole line.",
      "keys": "Tap, Enter or Space cycles the three stops. Up and Down move to a neighbor. Home, End and Escape reach the extremes or collapse. Escape while pulling or release beyond the drawer to cancel.",
      "motion": "The grip moves with the finger. The sky, near buildings and tram travel at different rates on a slower spring. Two station rows emerge at the middle position. The final station appears at full height.",
      "contract": "An integer from 0 to 2 denotes collapsed, two stops visible or the complete list. The sample tram, places and times are fictional. The host can replace the rows and their semantic list with its own data. Keep the grip distinct from a scrolling region.",
      "still": "A tap changes stops instantly. The grip follows a drag directly and the visible list has the same rows at rest.",
      "tags": {
        "style": [
          "city-pop",
          "dusk",
          "illustrated"
        ],
        "interaction": [
          "pull",
          "tap",
          "keyboard"
        ],
        "motion": [
          "parallax",
          "snap",
          "spring"
        ],
        "use": [
          "drawer",
          "schedule",
          "navigation"
        ],
        "technology": [
          "canvas",
          "button",
          "list"
        ]
      },
      "pattern": "disclosure",
      "labels": [
        "Closed",
        "Two stops",
        "Full line"
      ],
      "reference": {
        "checked": "2026-12-30",
        "verification": "Read the creator's article, project README and license",
        "scope": "Vaul uses MIT terms and its README marks it unmaintained. The article and media are separate. No code or media is embedded.",
        "name": "Building a drawer component",
        "creator": "Emil Kowalski",
        "url": "https://emilkowal.ski/ui/building-a-drawer-component",
        "source": "https://github.com/emilkowalski/vaul/blob/3e97aac6a38e4481bade71d7233ed6002e80f9b0/README.md",
        "terms": "https://github.com/emilkowalski/vaul/blob/3e97aac6a38e4481bade71d7233ed6002e80f9b0/LICENSE.md",
        "relation": "Drawer interaction reference",
        "note": "Kowalski discusses drag latency and momentum. This small non-scrolling itinerary uses a dedicated grip and three positional stops, making short pulls predictable without a velocity threshold."
      },
      "relationship": "original",
      "creator": "Aria Motion Lab",
      "license": "MIT"
    },
    {
      "no": 18,
      "id": "sprig-menu",
      "name": "Sprig Menu",
      "kind": "Shortcut menu",
      "style": "Botanical",
      "surface": [
        "#faf3c8",
        "#b9d6aa"
      ],
      "ink": "#1c513d",
      "summary": "Grow a tool palette from three small buds.",
      "action": "Press and slide to a flower or tap to open the menu.",
      "keys": "Open with Enter or Space. Move by arrow, Home, End or the initial of a tool. Activate a flower to select it. Escape, Tab and an outside press dismiss the menu. A release between flowers discards the slide.",
      "motion": "Each stem bends toward its own target and opens on a different spring. The flower under a continuous press grows an outer ring. The pot stays in place while its plus rotates into a close mark.",
      "contract": "Indices 0, 1 and 2 choose Note, Pin and Timer. Only a changed selection emits an event. Opening and closing are local. Treat this as a tool selector, with repeated use of the same command handled separately.",
      "still": "The menu and selection resolve immediately. Press-slide-release and the two-step route still work.",
      "tags": {
        "style": [
          "botanical",
          "folk-art",
          "playful"
        ],
        "interaction": [
          "press",
          "slide",
          "tap",
          "keyboard"
        ],
        "motion": [
          "growth",
          "stagger",
          "spring"
        ],
        "use": [
          "menu",
          "shortcut",
          "selection"
        ],
        "technology": [
          "canvas",
          "menu",
          "button"
        ]
      },
      "pattern": "menu-button",
      "labels": [
        "Note",
        "Pin",
        "Timer"
      ],
      "reference": {
        "checked": "2026-12-30",
        "verification": "Checked the Android project README and full terms",
        "scope": "Apache 2.0 covers the Android project. Its demo media, names and icons are outside this implementation.",
        "name": "Floating Action Button Speed Dial",
        "creator": "Roberto Leinardi and contributors",
        "url": "https://github.com/leinardi/FloatingActionButtonSpeedDial",
        "source": "https://github.com/leinardi/FloatingActionButtonSpeedDial/blob/20daccfd1ed718f3dfbf18ce2712090ededd9fdc/README.md",
        "terms": "https://github.com/leinardi/FloatingActionButtonSpeedDial/blob/20daccfd1ed718f3dfbf18ce2712090ededd9fdc/LICENSE",
        "relation": "Action menu reference",
        "note": "The project presents several actions from one expandable control. Here three tools grow on individual stems, with local pointer capture and a keyboard menu."
      },
      "relationship": "original",
      "creator": "Aria Motion Lab",
      "license": "MIT"
    },
    {
      "no": 19,
      "id": "field-stack",
      "name": "Field Stack",
      "kind": "Task tabs",
      "style": "Naturalist",
      "surface": [
        "#f8d6a0",
        "#c39968"
      ],
      "ink": "#423629",
      "summary": "A tiny field cabinet for three task horizons.",
      "action": "Slide along the tabs or choose a field card directly.",
      "keys": "Left and Right select adjacent tabs and wrap. Home and End jump to the first or last. Tab reaches the selected panel. During a drag, Escape or release off the strip restores the original selection.",
      "motion": "A card drops behind a wooden rail before another rises. The two identities change places only while hidden. A third choice can replace a concealed card, so a reversal never has to finish a queued sequence.",
      "contract": "Indices 0 through 2 select Now, Next or Later. The drawing and semantic panels share the titles, locations and times. Treat a tab change as a view selection. The host retains real task identity and scheduling data.",
      "still": "The active tab, its illustration and its text switch in one update. Pointer previews are still reversible.",
      "tags": {
        "style": [
          "naturalist",
          "stationery",
          "wood"
        ],
        "interaction": [
          "drag",
          "tap",
          "keyboard"
        ],
        "motion": [
          "occlusion",
          "slide",
          "rotation"
        ],
        "use": [
          "tasks",
          "tabs",
          "navigation"
        ],
        "technology": [
          "canvas",
          "tablist",
          "button"
        ]
      },
      "pattern": "tabs",
      "labels": [
        "Now",
        "Next",
        "Later"
      ],
      "reference": {
        "checked": "2026-12-30",
        "verification": "Read the original SwiftUI project's interaction notes and license declaration",
        "scope": "The README declares MIT. A full grant for the referenced materials was not verified. Design reference only.",
        "name": "Card Deck Interactions",
        "creator": "framara",
        "url": "https://github.com/framara/CardDeckInteractions",
        "source": "https://github.com/framara/CardDeckInteractions/blob/54c077cf56b1cb8e890527f13e968b92b004953d/README.md",
        "terms": "https://github.com/framara/CardDeckInteractions/blob/54c077cf56b1cb8e890527f13e968b92b004953d/README.md#license",
        "relation": "Deck behavior",
        "note": "The author discusses separating a stack and preserving card identity. This task file uses bespoke paper tabs and local depth order. No Swift code, wallet designs or card images are reproduced."
      },
      "relationship": "original",
      "creator": "Aria Motion Lab",
      "license": "MIT"
    },
    {
      "no": 20,
      "id": "nudge-pad",
      "name": "Nudge Pad",
      "kind": "Position control",
      "style": "Handheld",
      "surface": [
        "#c0d5d0",
        "#c4bfd9"
      ],
      "ink": "#292c45",
      "summary": "Rock a cross key to place a tiny pixel marker.",
      "action": "Nudge one cell or slide to change direction before release.",
      "keys": "Tab to an available arm and press Space or Enter, or use any arrow key. Center or Home restores C3. An off-pad release or Escape cancels the press. Arrows stop at the edge of the grid.",
      "motion": "The face shears toward a pressed arm and springs up on release. A fresh outline identifies the requested cell while a pixel bee follows on separate horizontal and vertical tracks. Fast changes can bend the path.",
      "contract": "A row-major integer from 0 to 24 maps A1 to E5. The center is 12. The host can translate the index into an alignment point. The four directions do not wrap at an edge.",
      "still": "The cell, marker and coordinate move together. The face responds to direct pressure and releases without a bounce.",
      "tags": {
        "style": [
          "handheld",
          "pixel",
          "tactile"
        ],
        "interaction": [
          "press",
          "slide",
          "keyboard"
        ],
        "motion": [
          "tilt",
          "spring",
          "tracking"
        ],
        "use": [
          "alignment",
          "position",
          "stepper"
        ],
        "technology": [
          "canvas",
          "button",
          "live-region"
        ]
      },
      "pattern": "button",
      "labels": [
        "A1",
        "B1",
        "C1",
        "D1",
        "E1",
        "A2",
        "B2",
        "C2",
        "D2",
        "E2",
        "A3",
        "B3",
        "C3",
        "D3",
        "E3",
        "A4",
        "B4",
        "C4",
        "D4",
        "E4",
        "A5",
        "B5",
        "C5",
        "D5",
        "E5"
      ],
      "reference": {
        "checked": "2026-12-30",
        "verification": "Read the project README and package manifest",
        "scope": "The package declares MIT. No separate full license text was verified here. No code, imagery or styling is imported.",
        "name": "React Tilt Button",
        "creator": "archisvaze",
        "url": "https://github.com/archisvaze/react-tilt-button",
        "source": "https://github.com/archisvaze/react-tilt-button/blob/20adb0d5e5c23b1e319a5223425db6470dee7fbf/README.md",
        "terms": "https://github.com/archisvaze/react-tilt-button/blob/20adb0d5e5c23b1e319a5223425db6470dee7fbf/package.json",
        "relation": "Tactile control reference",
        "note": "The README describes a face that tilts under the pointer and cancels on outside release. This separate implementation uses a rocking directional pad, four distinct actions and a miniature display."
      },
      "relationship": "original",
      "creator": "Aria Motion Lab",
      "license": "MIT"
    },
    {
      "no": 21,
      "id": "frame-hop",
      "name": "Frame Hop",
      "kind": "Advance button",
      "style": "Instant film",
      "surface": [
        "#eee0bd",
        "#c7b7ad"
      ],
      "ink": "#40302d",
      "summary": "A shutter that feeds a new little landscape.",
      "action": "Press the camera to slide a postcard out of its side.",
      "keys": "Space or Enter advances one frame. Press and drag away, or press Escape before releasing, to cancel. The fourth print wraps to the beacon.",
      "motion": "The shutter depresses, the lens contracts and a print slides over the last one as it slips away. Each new press takes over the paper feed immediately. Interrupted prints keep their pose as they settle. The stack holds up to four prior poses, without storing any image data.",
      "contract": "A zero-based index selects Beacon, Valley, Saturn or Poppies. The pictures are procedural and local. This is a cyclic next button with a visual preview. It does not access a camera or save a photo.",
      "still": "The print and frame indicator advance together without a lens pulse or paper travel.",
      "tags": {
        "style": [
          "instant-film",
          "retro",
          "illustrated"
        ],
        "interaction": [
          "press",
          "tap",
          "keyboard"
        ],
        "motion": [
          "feed",
          "rotation",
          "spring"
        ],
        "use": [
          "button",
          "gallery",
          "pagination"
        ],
        "technology": [
          "canvas",
          "button",
          "live-region"
        ]
      },
      "pattern": "button",
      "labels": [
        "Beacon",
        "Valley",
        "Saturn",
        "Poppies"
      ],
      "reference": {
        "checked": "2026-12-30",
        "verification": "Read the creator's tutorial and the matching project README",
        "scope": "Unknown for reuse. No license grant for the tutorial, drawings or code was verified. The linked camera and brand remain external.",
        "name": "How I recreated a Polaroid camera with CSS gradients only",
        "creator": "Sarah L. Fossheim",
        "url": "https://fossheim.io/writing/posts/css-polaroid-camera/",
        "source": "https://github.com/sarahfossheim/polaroid-css/blob/fa51dcff8dc1e5ca02e1ae08e99e529e3bcea1c2/README.md",
        "relation": "Surface technique",
        "note": "Fossheim studies how light changes across a camera body. This fictional side-feed device uses original proportions and a drawn glass assembly. It rotates through four local landscapes without accessing a camera."
      },
      "relationship": "original",
      "creator": "Aria Motion Lab",
      "license": "MIT"
    },
    {
      "no": 22,
      "id": "dive-bell",
      "name": "Dive Bell",
      "kind": "Switch",
      "style": "Nautical",
      "surface": [
        "#d8efdd",
        "#7abbb7"
      ],
      "ink": "#184452",
      "summary": "Trade a sailboat for a school of bright fish.",
      "action": "Pull the brass lever down to dive or tap anywhere on the panel.",
      "keys": "Use Space or Enter to toggle. Down or End dives. Up or Home returns to the surface. Escape during a pull or release beyond the panel cancels.",
      "motion": "A short brass slide leads the motion. Two offset wave profiles pass across a clipped observation port. Fish and light shafts arrive behind the water. The swell depends on position and stops at rest.",
      "contract": "A Boolean selects dive mode. The four ticks describe the position of the switch. During a drag the text still reports the committed value. The host can use the flag for its own view mode.",
      "still": "The lever, sea and fish move only with direct input. A completed tap switches the entire view immediately.",
      "tags": {
        "style": [
          "nautical",
          "brass",
          "illustrated"
        ],
        "interaction": [
          "pull",
          "tap",
          "keyboard"
        ],
        "motion": [
          "wave",
          "parallax",
          "spring"
        ],
        "use": [
          "switch",
          "mode",
          "environment"
        ],
        "technology": [
          "canvas",
          "button",
          "clip"
        ]
      },
      "pattern": "switch",
      "labels": [
        "Surface",
        "Dive"
      ],
      "reference": {
        "checked": "2026-12-30",
        "verification": "Read the project overview, progress documentation and full license",
        "scope": "The SwiftUI project carries the MIT license. No project code, media or assets are bundled.",
        "name": "Wave",
        "creator": "richardjorne",
        "url": "https://github.com/richardjorne/Wave",
        "source": "https://github.com/richardjorne/Wave/blob/a8e2de24e7907087788464054edcdaf25eff214f/README.md",
        "terms": "https://github.com/richardjorne/Wave/blob/a8e2de24e7907087788464054edcdaf25eff214f/LICENSE",
        "relation": "Water motion reference",
        "note": "The project illustrates stacking water surfaces to express a changing fill. Here one captured switch drives a waterline through a small observation port. The resting sea has no continuous wave loop."
      },
      "relationship": "original",
      "creator": "Aria Motion Lab",
      "license": "MIT"
    },
    {
      "no": 23,
      "id": "studio-beam",
      "name": "Studio Beam",
      "kind": "Kelvin slider",
      "style": "Studio",
      "surface": [
        "#d5c5b6",
        "#a4aac6"
      ],
      "ink": "#363140",
      "summary": "Light a still life from warm amber to cool blue.",
      "action": "Drag the glass bead and watch the cast shadow and glaze.",
      "keys": "Use the arrow keys in 100 K steps. Home and End reach the scale limits. Escape during a drag restores the committed number. Pointer positions past the rail clamp to its ends.",
      "motion": "The bead and number read out the proposed value immediately. A slower hanging light moves the cone, reflected color and cast shadow across two ceramic forms. Beam width is a separate visual setting.",
      "contract": "An integer in kelvin from 2200 to 7200, rounded to 100 K. An explicit release commits a drag. Native keyboard input commits each step. The six hand-chosen color stops are an illustration and must not be used for color calibration.",
      "still": "The light tracks each proposed reading directly without swinging behind it. Releasing or canceling keeps the same numeric contract.",
      "tags": {
        "style": [
          "studio",
          "optical",
          "glass"
        ],
        "interaction": [
          "drag",
          "tap",
          "keyboard"
        ],
        "motion": [
          "lighting",
          "tracking",
          "spring"
        ],
        "use": [
          "slider",
          "temperature",
          "lighting"
        ],
        "technology": [
          "canvas",
          "range",
          "gradient"
        ]
      },
      "pattern": "slider",
      "unit": " K",
      "reference": {
        "checked": "2026-12-30",
        "verification": "Checked the Kelvin slider documentation, project README, package author and full terms",
        "scope": "The project uses MPL 2.0. This experiment does not bundle iro.js or reproduce its color conversion or widget code.",
        "name": "iro.js · Kelvin slider",
        "creator": "James Daniel and contributors",
        "url": "https://iro.js.org/advanced.html",
        "source": "https://github.com/jaames/iro.js/blob/9f0ae6c8dc22fd819885731966357f06fa0b4943/README.md",
        "terms": "https://github.com/jaames/iro.js/blob/9f0ae6c8dc22fd819885731966357f06fa0b4943/LICENSE.txt",
        "relation": "Temperature control",
        "note": "The guide gives a Kelvin channel a bounded scale. The local control uses an illustrative palette and a moving pool of light. It does not compute a calibrated black-body color."
      },
      "relationship": "original",
      "creator": "Aria Motion Lab",
      "license": "MIT"
    },
    {
      "no": 24,
      "id": "ink-away",
      "name": "Ink Away",
      "kind": "Undo notice",
      "style": "Ink wash",
      "surface": [
        "#f5e8c9",
        "#c2c6ad"
      ],
      "ink": "#254f45",
      "summary": "Dismiss a notice with a dry brush, then paint it back.",
      "action": "Sweep left to hide the notice or right to restore it.",
      "keys": "Tap, Enter or Space changes the current state. Left hides and Right restores. Escape, a short swipe or a release above or below the card rolls back.",
      "motion": "A brush traces a broken boundary cut from the drag distance. Paper fibers, flecks and wash share that boundary. Scrub backward to reveal the same marks in reverse. The restore action never expires.",
      "contract": "True hides a fictional save notice. False restores it. A horizontal move of at least 82 logical pixels in the requested direction commits. Dismissal has no effect on any data. The host should supply an accurate message and own its persistence.",
      "still": "A swipe still follows the fingertip. A tap or key switches directly to the destination and canceled swipes restore it at once.",
      "tags": {
        "style": [
          "ink-wash",
          "landscape",
          "paper"
        ],
        "interaction": [
          "swipe",
          "tap",
          "keyboard"
        ],
        "motion": [
          "mask",
          "reveal",
          "spring"
        ],
        "use": [
          "notice",
          "undo",
          "dismiss"
        ],
        "technology": [
          "canvas",
          "button",
          "clip"
        ]
      },
      "pattern": "button",
      "labels": [
        "Visible",
        "Hidden"
      ],
      "reference": {
        "checked": "2026-12-30",
        "verification": "Read the creator's swipe discussion, project README, author metadata and full terms",
        "scope": "The Sonner project is MIT licensed. The article and demonstration media are separate. No code or artwork is bundled.",
        "name": "Building a toast component",
        "creator": "Emil Kowalski",
        "url": "https://emilkowal.ski/ui/building-a-toast-component",
        "source": "https://github.com/emilkowalski/sonner/blob/0d32cb4cdab9bba16d373bd2b73450c1ae4a321b/README.md",
        "terms": "https://github.com/emilkowalski/sonner/blob/0d32cb4cdab9bba16d373bd2b73450c1ae4a321b/LICENSE.md",
        "relation": "Dismissal gesture",
        "note": "Kowalski describes a momentum-sensitive swipe. This sample has a fixed travel threshold, a brush that follows distance in either direction and a persistent way to undo."
      },
      "relationship": "original",
      "creator": "Aria Motion Lab",
      "license": "MIT"
    },
    {
      "no": 25,
      "id": "wool-meter",
      "name": "Wool Meter",
      "kind": "Mood scale",
      "style": "Needle felt",
      "surface": [
        "#ffe0bd",
        "#e2bfde"
      ],
      "ink": "#4d3342",
      "summary": "Five answers, one expressive stitched face.",
      "action": "Choose a patch or slide along the row to preview a feeling.",
      "keys": "The selected patch is the single Tab stop. Use any arrow to wrap between answers. Home and End jump to the first and last. Escape while sliding or release outside the strip to cancel.",
      "motion": "The eyes, mouth and brow track the proposed feeling. The ears move on a softer spring and the patch lifts before the face settles. A small tear belongs only to the lowest response.",
      "contract": "One integer from 0 through 4 records a single response. Radio selection and host events change on release or keyboard selection. A pointer preview does not submit a survey or store any personal data.",
      "still": "The face and lifted patch follow the proposal directly. Release or cancellation resolves the radio selection without a bounce.",
      "tags": {
        "style": [
          "felt",
          "sewn",
          "character"
        ],
        "interaction": [
          "slide",
          "tap",
          "keyboard"
        ],
        "motion": [
          "expression",
          "squash",
          "spring"
        ],
        "use": [
          "rating",
          "feedback",
          "selection"
        ],
        "technology": [
          "canvas",
          "radio",
          "button"
        ]
      },
      "pattern": "radio",
      "labels": [
        "Low",
        "Meh",
        "Okay",
        "Good",
        "Great"
      ],
      "reference": {
        "checked": "2026-12-30",
        "verification": "Checked the project's rating behavior and full terms",
        "scope": "The Android project uses Apache 2.0. Its code, example images and specific faces are not included.",
        "name": "Smiley Rating",
        "creator": "sujithkanna and contributors",
        "url": "https://github.com/sujithkanna/SmileyRating",
        "source": "https://github.com/sujithkanna/SmileyRating/blob/8672206af4a1dc13b37dd6bda5defe0ea052754b/README.md",
        "terms": "https://github.com/sujithkanna/SmileyRating/blob/8672206af4a1dc13b37dd6bda5defe0ea052754b/LICENSE",
        "relation": "Expressive feedback",
        "note": "The reference uses animated faces to choose a rating. Here an original felt creature reacts to a set of five labeled radio choices, with separate preview and selection."
      },
      "relationship": "original",
      "creator": "Aria Motion Lab",
      "license": "MIT"
    },
    {
      "no": 26,
      "id": "type-stretch",
      "name": "Type Stretch",
      "kind": "Width control",
      "style": "Swiss poster",
      "surface": [
        "#dfd6b7",
        "#ef9977"
      ],
      "ink": "#29211e",
      "summary": "Pull four custom letters open like an accordion.",
      "action": "Drag the blue edge or tap a width across the word.",
      "keys": "Use the arrows for one percentage point, Home for 60% and End for 140%. Drag outside to clamp. Escape during the drag restores the original width.",
      "motion": "The blue edge follows the pointer while the four letters redistribute the space behind it. Unequal springs briefly compress individual counters. The total width stays tied to the edge and the ink has a separate limit.",
      "contract": "An integer from 60 to 140 describes a relative width setting. A host can map it into a supported font axis after checking that font's range. These four vector constructions are not a font file.",
      "still": "The word adopts its final proportions on each proposal without intermediate compression.",
      "tags": {
        "style": [
          "swiss",
          "type",
          "poster"
        ],
        "interaction": [
          "drag",
          "tap",
          "keyboard"
        ],
        "motion": [
          "stretch",
          "redistribution",
          "spring"
        ],
        "use": [
          "typography",
          "width",
          "slider"
        ],
        "technology": [
          "canvas",
          "range",
          "paths"
        ]
      },
      "pattern": "slider",
      "unit": "%",
      "reference": {
        "checked": "2026-12-30",
        "verification": "Checked the axis list, project description and license section",
        "scope": "Unknown. The README license heading describes the project's purpose without granting reuse. No font data or project code is included.",
        "name": "Variable Fonts Playground",
        "creator": "sugrarin",
        "url": "https://github.com/sugrarin/fonts-playground",
        "source": "https://github.com/sugrarin/fonts-playground/blob/d5ee2f6703fb90308c2f27f51a7f8ef468a413be/README.md",
        "relation": "Type adjustment",
        "note": "The playground exposes a font's width and weight as independent axes. This experiment draws four bespoke letterforms from geometry and changes their counters as the word expands."
      },
      "relationship": "original",
      "creator": "Aria Motion Lab",
      "license": "MIT"
    },
    {
      "no": 27,
      "id": "flight-trim",
      "name": "Flight Trim",
      "kind": "Range editor",
      "style": "Contact strip",
      "surface": [
        "#c8eaee",
        "#859bbc"
      ],
      "ink": "#192940",
      "summary": "Trim a little flight between two amber brackets.",
      "action": "Drag either end or move the entire selection one second.",
      "keys": "Tab reaches Start time, End time, Earlier and Later in order. Use arrows or Home and End on either slider. Space or Enter shifts the interval using the buttons. Escape during a drag restores both ends.",
      "motion": "A pair of gates reveals the selected frames of a procedurally drawn bird in flight. Linked button steps translate both gates on matched springs. Direct trimming leaves the other side in place.",
      "contract": "The value is a pair of two-digit seconds separated by an ASCII hyphen, for example 02-09. It represents a half-open interval in a 12-second sample. The minimum span is two seconds. The host retains the actual clip. This control does not play or edit media.",
      "still": "The handles still move directly. Linked shifts jump to the new interval while preserving its span.",
      "tags": {
        "style": [
          "cinematic",
          "film",
          "illustrated"
        ],
        "interaction": [
          "drag",
          "press",
          "keyboard"
        ],
        "motion": [
          "clip",
          "tracking",
          "translation"
        ],
        "use": [
          "range",
          "timeline",
          "editor"
        ],
        "technology": [
          "canvas",
          "range",
          "button"
        ]
      },
      "pattern": "multi-thumb",
      "unit": " s",
      "reference": {
        "checked": "2026-12-30",
        "verification": "Checked the official value model, project license and component source header",
        "scope": "The React Spectrum project uses Apache 2.0. Its components, design assets and documentation are not distributed here.",
        "name": "RangeSlider",
        "creator": "Adobe and React Spectrum contributors",
        "url": "https://react-spectrum.adobe.com/RangeSlider",
        "source": "https://github.com/adobe/react-spectrum/blob/5b5b089cd856dbf76a2b893fb75a588fb381838c/packages/react-aria-components/src/Slider.tsx",
        "terms": "https://github.com/adobe/react-spectrum/blob/5b5b089cd856dbf76a2b893fb75a588fb381838c/LICENSE",
        "relation": "Paired controls",
        "note": "The official slider models an interval with a start and an end. Here two native controls bound a selected interval. A single string carries both endpoints in one change."
      },
      "relationship": "original",
      "creator": "Aria Motion Lab",
      "license": "MIT"
    },
    {
      "no": 28,
      "id": "tracer-steps",
      "name": "Tracer Steps",
      "kind": "Stage selector",
      "style": "Neon sign",
      "surface": [
        "#c0a2cf",
        "#7d86bb"
      ],
      "ink": "#272039",
      "summary": "Route a two-tone light through a small print shop.",
      "action": "Choose a step before the trailing light catches up.",
      "keys": "Choose any numbered stop with a tap, Space or Enter. Left and Right select neighboring steps. Home and End jump across the sign. Escape during a press or release away to cancel.",
      "motion": "A pink trail connects two moving positions on a continuous bent tube. The leading edge illuminates each numbered node in turn. Reversing leaves their separate velocities intact and the light never flashes in a loop.",
      "contract": "Indices 0 to 3 denote Draft, Ink, Proof and Done. This is a freely navigable view of local steps. The current button is marked immediately. The host is responsible for validation before relying on any completion state.",
      "still": "The selected stop, completed checks and lit path appear together. Direct pressure can still sink the numbered key.",
      "tags": {
        "style": [
          "neon",
          "signage",
          "night"
        ],
        "interaction": [
          "press",
          "tap",
          "keyboard"
        ],
        "motion": [
          "trail",
          "path",
          "spring"
        ],
        "use": [
          "stepper",
          "progress",
          "navigation"
        ],
        "technology": [
          "canvas",
          "button",
          "paths"
        ]
      },
      "pattern": "button",
      "labels": [
        "Draft",
        "Ink",
        "Proof",
        "Done"
      ],
      "reference": {
        "checked": "2026-12-30",
        "verification": "Read the project overview, stepper feedback notes and full terms",
        "scope": "The project uses Apache 2.0. This control uses no Android code, icons, fonts or demo assets.",
        "name": "Android Material Stepper",
        "creator": "StepStone and contributors",
        "url": "https://github.com/stepstone-tech/android-material-stepper",
        "source": "https://github.com/stepstone-tech/android-material-stepper/blob/c847fbfa6c1691560d7a2286dc0432f4ae38741e/README.md",
        "terms": "https://github.com/stepstone-tech/android-material-stepper/blob/c847fbfa6c1691560d7a2286dc0432f4ae38741e/LICENSE",
        "relation": "Sequential progress",
        "note": "The project distinguishes individual steps from progress through the whole sequence. This sample lights one continuous tube, with a separate indicator for the current stop."
      },
      "relationship": "original",
      "creator": "Aria Motion Lab",
      "license": "MIT"
    },
    {
      "no": 29,
      "id": "rose-glass",
      "name": "Rose Glass",
      "kind": "Harmony dial",
      "style": "Stained glass",
      "surface": [
        "#dbc081",
        "#947ba2"
      ],
      "ink": "#281c30",
      "summary": "Turn a leaded window to choose three related hues.",
      "action": "Trace the outer ring or move either companion hue to the top.",
      "keys": "Use the arrows in 15° steps. Home reaches 0° and End reaches 345°. The two companion buttons rotate the same set. Scrub past north to cross the seam. Escape during a drag or release off the window to cancel.",
      "motion": "Twenty-four pieces of glass form a fixed dial. A round cursor and two diamonds move as one triad, taking the shorter path around the circle. Light changes under the inner panes as the colors turn.",
      "contract": "One integer angle from 0 to 345 in 15° steps. The other two hues are offsets of 120° and 240° modulo 360. This illustrates hue harmony. Test actual text and surface combinations for contrast before using any resulting palette.",
      "still": "Drag tracking remains direct. Keys and companion selections update the three angles without spinning.",
      "tags": {
        "style": [
          "stained-glass",
          "ornamental",
          "jewel"
        ],
        "interaction": [
          "rotate",
          "drag",
          "keyboard"
        ],
        "motion": [
          "rotation",
          "lighting",
          "wrap"
        ],
        "use": [
          "palette",
          "color",
          "dial"
        ],
        "technology": [
          "canvas",
          "range",
          "button"
        ]
      },
      "pattern": "slider",
      "unit": "°",
      "reference": {
        "checked": "2026-12-30",
        "verification": "Checked the project demonstration, README, manifest declaration and terms",
        "scope": "The project declares WTFPL version 2. No implementation, branding or examples are embedded.",
        "name": "Reinvented Color Wheel",
        "creator": "luncheon and contributors",
        "url": "https://luncheon.github.io/reinvented-color-wheel/",
        "source": "https://github.com/luncheon/reinvented-color-wheel/blob/bfbe2fd383ad13169014141445cfff00f25ac23e/README.md",
        "terms": "https://github.com/luncheon/reinvented-color-wheel/blob/bfbe2fd383ad13169014141445cfff00f25ac23e/LICENSE",
        "relation": "Circular hue input",
        "note": "The reference offers direct hue selection on a wheel. This study uses radial panes to control a single angle, draws two harmonies from it and displays numeric degrees for non-color feedback."
      },
      "relationship": "original",
      "creator": "Aria Motion Lab",
      "license": "MIT"
    },
    {
      "no": 30,
      "id": "punch-week",
      "name": "Punch Week",
      "kind": "Weekday picker",
      "style": "Printed pass",
      "surface": [
        "#fed8a8",
        "#a8dacc"
      ],
      "ink": "#163b3a",
      "summary": "Punch a row of days with one sweep.",
      "action": "Start on a blank day to select or a punched day to clear.",
      "keys": "Tab between the seven days. Space or Enter changes one. During a sweep, Escape or a release outside the row restores every day touched. Cross a day twice to keep the same brush setting.",
      "motion": "A paper disc curls up to expose each selection. The first checkbox fixes the brush state for the whole stroke. The die catches up to fast movement and the preview count stays in step with the punches.",
      "contract": "A seven-bit integer mask uses Monday as the lowest bit and Sunday as the highest. A completed drag emits at most one change. The host must own locale, recurrence rules and any scheduled data. Adjusting the perforations never changes the mask.",
      "still": "Every proposed hole appears immediately. A canceled pass restores the original holes in one update.",
      "tags": {
        "style": [
          "ticket",
          "paper",
          "retro"
        ],
        "interaction": [
          "paint",
          "drag",
          "keyboard"
        ],
        "motion": [
          "lift",
          "tracking",
          "spring"
        ],
        "use": [
          "calendar",
          "schedule",
          "selection"
        ],
        "technology": [
          "canvas",
          "checkbox",
          "button"
        ]
      },
      "pattern": "checkbox",
      "labels": [
        "No days",
        "M · · · · · ·",
        "· T · · · · ·",
        "M T · · · · ·",
        "· · W · · · ·",
        "M · W · · · ·",
        "· T W · · · ·",
        "M T W · · · ·",
        "· · · T · · ·",
        "M · · T · · ·",
        "· T · T · · ·",
        "M T · T · · ·",
        "· · W T · · ·",
        "M · W T · · ·",
        "· T W T · · ·",
        "M T W T · · ·",
        "· · · · F · ·",
        "M · · · F · ·",
        "· T · · F · ·",
        "M T · · F · ·",
        "· · W · F · ·",
        "M · W · F · ·",
        "· T W · F · ·",
        "M T W · F · ·",
        "· · · T F · ·",
        "M · · T F · ·",
        "· T · T F · ·",
        "M T · T F · ·",
        "· · W T F · ·",
        "M · W T F · ·",
        "· T W T F · ·",
        "Weekdays",
        "· · · · · S ·",
        "M · · · · S ·",
        "· T · · · S ·",
        "M T · · · S ·",
        "· · W · · S ·",
        "M · W · · S ·",
        "· T W · · S ·",
        "M T W · · S ·",
        "· · · T · S ·",
        "M · · T · S ·",
        "· T · T · S ·",
        "M T · T · S ·",
        "· · W T · S ·",
        "M · W T · S ·",
        "· T W T · S ·",
        "M T W T · S ·",
        "· · · · F S ·",
        "M · · · F S ·",
        "· T · · F S ·",
        "M T · · F S ·",
        "· · W · F S ·",
        "M · W · F S ·",
        "· T W · F S ·",
        "M T W · F S ·",
        "· · · T F S ·",
        "M · · T F S ·",
        "· T · T F S ·",
        "M T · T F S ·",
        "· · W T F S ·",
        "M · W T F S ·",
        "· T W T F S ·",
        "M T W T F S ·",
        "· · · · · · S",
        "M · · · · · S",
        "· T · · · · S",
        "M T · · · · S",
        "· · W · · · S",
        "M · W · · · S",
        "· T W · · · S",
        "M T W · · · S",
        "· · · T · · S",
        "M · · T · · S",
        "· T · T · · S",
        "M T · T · · S",
        "· · W T · · S",
        "M · W T · · S",
        "· T W T · · S",
        "M T W T · · S",
        "· · · · F · S",
        "M · · · F · S",
        "· T · · F · S",
        "M T · · F · S",
        "· · W · F · S",
        "M · W · F · S",
        "· T W · F · S",
        "M T W · F · S",
        "· · · T F · S",
        "M · · T F · S",
        "· T · T F · S",
        "M T · T F · S",
        "· · W T F · S",
        "M · W T F · S",
        "· T W T F · S",
        "M T W T F · S",
        "Weekend",
        "M · · · · S S",
        "· T · · · S S",
        "M T · · · S S",
        "· · W · · S S",
        "M · W · · S S",
        "· T W · · S S",
        "M T W · · S S",
        "· · · T · S S",
        "M · · T · S S",
        "· T · T · S S",
        "M T · T · S S",
        "· · W T · S S",
        "M · W T · S S",
        "· T W T · S S",
        "M T W T · S S",
        "· · · · F S S",
        "M · · · F S S",
        "· T · · F S S",
        "M T · · F S S",
        "· · W · F S S",
        "M · W · F S S",
        "· T W · F S S",
        "M T W · F S S",
        "· · · T F S S",
        "M · · T F S S",
        "· T · T F S S",
        "M T · T F S S",
        "· · W T F S S",
        "M · W T F S S",
        "· T W T F S S",
        "Every day"
      ],
      "reference": {
        "checked": "2026-12-30",
        "verification": "Read the drag behavior, package author, license declaration and Creative Commons deed",
        "scope": "The README and package manifest specify CC BY 4.0. The gesture is a conceptual reference. No library code, text or demo assets are used.",
        "name": "Drag Check JS",
        "creator": "Seph Soliman",
        "url": "https://github.com/scarlac/drag-check-js",
        "source": "https://github.com/scarlac/drag-check-js/blob/290304ff5b38c67a81c29e4ffa6998f3be554bbf/README.md",
        "relation": "Checkbox gesture",
        "note": "Soliman describes painting checkboxes in one drag. This seven-day strip detects crossed cells even on a fast move and sends a single mask on release. A cancellation discards the entire pass.",
        "terms": "https://creativecommons.org/licenses/by/4.0/"
      },
      "relationship": "original",
      "creator": "Aria Motion Lab",
      "license": "MIT"
    },
    {
      "no": 31,
      "id": "ridge-pin",
      "name": "Ridge Pin",
      "kind": "Profile probe",
      "style": "Alpine map",
      "surface": [
        "#eee2bd",
        "#8bc6b5"
      ],
      "ink": "#173f40",
      "summary": "Compare two heights along a tiny mountain trail.",
      "action": "Move along the ridge and pin a point to measure from it.",
      "keys": "Use arrows to move one sample. Home and End choose either end of the profile. Press Pin here to move the reference. Escape during a drag restores the probe. Dragging beyond either end clamps it.",
      "motion": "A foreground mark traces the ridge and a slower flag relocates when pinned. The region between them stays highlighted. Height differences change sign when the probe crosses the reference elevation.",
      "contract": "A string such as 5@2 holds the current sample index and the fixed index, each from 0 to 10. A sample is half a kilometer apart from its neighbor. The profile is fictional. Map these indices to the host's own series before calculating a real difference.",
      "still": "A pin or key jumps to the requested data point. Dragging still tracks the closest horizontal sample.",
      "tags": {
        "style": [
          "cartography",
          "alpine",
          "illustrated"
        ],
        "interaction": [
          "scrub",
          "pin",
          "keyboard"
        ],
        "motion": [
          "tracking",
          "path",
          "comparison"
        ],
        "use": [
          "chart",
          "inspection",
          "data"
        ],
        "technology": [
          "canvas",
          "range",
          "button"
        ]
      },
      "pattern": "slider",
      "unit": " · probe@flag",
      "reference": {
        "checked": "2026-12-30",
        "verification": "Read the official pointerX explanation, matching source documentation and license",
        "scope": "Observable Plot uses the ISC license. This local chart contains neither the library nor an example dataset.",
        "name": "Pointer transform",
        "creator": "Observable and Plot contributors",
        "url": "https://observablehq.com/plot/interactions/pointer",
        "source": "https://github.com/observablehq/plot/blob/fddb8ce10b4a7dc459038321178d02ffa53dc2e8/docs/interactions/pointer.md",
        "terms": "https://github.com/observablehq/plot/blob/fddb8ce10b4a7dc459038321178d02ffa53dc2e8/LICENSE",
        "relation": "Chart inspection",
        "note": "The pointer transform prioritizes position along one axis. Here a scrub chooses the nearest position on a small elevation profile and a pinned sample stays in view while the probe moves."
      },
      "relationship": "original",
      "creator": "Aria Motion Lab",
      "license": "MIT"
    },
    {
      "no": 32,
      "id": "soda-bar",
      "name": "Soda Bar",
      "kind": "Split action",
      "style": "Soda fountain",
      "surface": [
        "#ffe8a7",
        "#ffb6ae"
      ],
      "ink": "#532b3d",
      "summary": "Pour a soda and change its flavor independently.",
      "action": "Empty or fill the glass, then use the arrow for a flavor.",
      "keys": "The main button uses Space or Enter. The adjacent Flavor button opens with Space, Enter, Up or Down. Use arrows, Home, End or an initial to move. Choose with Enter. Tab, Escape and an outside press dismiss.",
      "motion": "The menu rises behind the split button. Liquid, ice, bubbles and foam follow fill height. The syrup channels mix independently when the selected flavor changes. No bubble timer remains at rest.",
      "contract": "Indices 0, 1 and 2 describe empty peach, melon and berry. Add 3 for a full glass. Opening the menu is local. Selecting a flavor retains fill, and pouring or emptying retains flavor. No order is submitted.",
      "still": "The menu, glass and selected color change directly. The primary action and the flavor selection remain separate.",
      "tags": {
        "style": [
          "diner",
          "pastel",
          "playful"
        ],
        "interaction": [
          "tap",
          "menu",
          "keyboard"
        ],
        "motion": [
          "fill",
          "mix",
          "reveal"
        ],
        "use": [
          "split-button",
          "menu",
          "settings"
        ],
        "technology": [
          "canvas",
          "menu",
          "button"
        ]
      },
      "pattern": "menu-button",
      "labels": [
        "Peach · empty",
        "Melon · empty",
        "Berry · empty",
        "Peach · full",
        "Melon · full",
        "Berry · full"
      ],
      "reference": {
        "checked": "2026-12-30",
        "verification": "Read the split button example, project status, package author and license",
        "scope": "The retired Shoelace project carries MIT terms. Its website and demonstration assets are separate. This control uses no library code.",
        "name": "Shoelace · Split Buttons",
        "creator": "Cory LaViska and contributors",
        "url": "https://shoelace.style/components/button-group#split-buttons",
        "source": "https://github.com/shoelace-style/shoelace/blob/25bd8ec776609670a932f21390be59a495df497d/src/components/button-group/button-group.component.ts",
        "terms": "https://github.com/shoelace-style/shoelace/blob/25bd8ec776609670a932f21390be59a495df497d/LICENSE.md",
        "relation": "Split action reference",
        "note": "The guide pairs a primary action with a separate labeled menu trigger. This soda counter lets the primary button change the fill while a companion button picks the flavor. Neither command requires the other."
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
      },
      "tabs": {
        "title": "Tabs Pattern",
        "url": "https://www.w3.org/WAI/ARIA/apg/patterns/tabs/",
        "source": "https://github.com/w3c/aria-practices/blob/cd214bd34a458293874367971d546c7c08c0e5d7/content/patterns/tabs/tabs-pattern.html"
      },
      "multi-thumb": {
        "title": "Slider (Multi-Thumb) Pattern",
        "url": "https://www.w3.org/WAI/ARIA/apg/patterns/slider-multithumb/",
        "source": "https://github.com/w3c/aria-practices/blob/cd214bd34a458293874367971d546c7c08c0e5d7/content/patterns/slider-multithumb/slider-multithumb-pattern.html"
      }
    }
  }
};
