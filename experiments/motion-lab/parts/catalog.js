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
      }
    }
  }
};
