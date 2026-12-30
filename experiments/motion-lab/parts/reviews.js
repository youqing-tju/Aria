// Provisional editorial notes. Timing tiers are checked against the raw samples.
globalThis.PartReviews = {
  "twin-print": {
    "visual": {
      "score": 9,
      "note": "The lit window and aligned headland keep both plates legible at thumbnail scale. Some small stars disappear behind the fluting."
    },
    "motion": {
      "score": 9,
      "note": "A narrow mixed band and a moving glint make the two scenes share one surface. Wide ribs can interrupt the lighthouse briefly."
    },
    "interaction": {
      "score": 8,
      "note": "The full plate takes a tap or a drag, and either arrow selects a side. Short drags near the middle need the status label to predict the result."
    },
    "performance": {
      "score": 7,
      "note": "Median first draw 6.1 ms, draw P95 1.7 ms and gap P95 28.3 ms. The largest trial gap P95 was 29.2 ms. No additional draws in the 250 ms idle or simulated pagehide windows."
    },
    "trials": [
      [
        14.4,
        1.7,
        29.2,
        31
      ],
      [
        1.4,
        1.1,
        28.3,
        33
      ],
      [
        6.1,
        1.9,
        24.4,
        33
      ]
    ],
    "engine": "Headless Chromium 152.0.7977.0",
    "protocol": "Three trials · Enter on Night mode · 1360 × 960 · 1×",
    "record": "evidence/controls.json",
    "checks": {
      "behavior": "A click, a reversed drag, Escape and explicit arrow destinations were exercised. The switch emits a boolean only on a change.",
      "accessibility": "The accessible switch exposes its checked state. The painted day and night labels are small at narrow widths. Screen reader behavior is unverified.",
      "integration": "Verified a single-file export and two mounted copies with disposal in a test host. Native integration remains unverified.",
      "rights": "Original MIT implementation. The design references are linked separately. No external code, images, sound or fonts are bundled."
    }
  },
  "plus-one": {
    "visual": {
      "score": 9,
      "note": "The silhouettes, hats and matte highlights make the count readable as a group. The outside faces crowd the lip at five."
    },
    "motion": {
      "score": 8,
      "note": "The numeric answer leads the arriving guest, who compresses before the group settles. The eyes turn too briefly to read on a fast tap."
    },
    "interaction": {
      "score": 9,
      "note": "Separate add and remove caps, recoverable presses and quiet stops at both limits support repeated input. The controls intentionally stop at five."
    },
    "performance": {
      "score": 9,
      "note": "Median first draw 3.1 ms, draw P95 0.7 ms and gap P95 19.9 ms. The largest trial gap P95 was 20.8 ms. No additional draws in the 250 ms idle or simulated pagehide windows."
    },
    "trials": [
      [
        2.8,
        0.6,
        19.9,
        41
      ],
      [
        5.7,
        0.9,
        17.5,
        41
      ],
      [
        3.1,
        0.7,
        20.8,
        41
      ]
    ],
    "engine": "Headless Chromium 152.0.7977.0",
    "protocol": "Three trials · Enter on Add guest · 1360 × 960 · 1×",
    "record": "evidence/controls.json",
    "checks": {
      "behavior": "Both limits, disabled activation, releasing off the cap and Escape were checked. A committed step emits one integer.",
      "accessibility": "Named buttons retain focus at a limit and an output announces the count. No speech output was verified.",
      "integration": "Verified a single-file export and two mounted copies with disposal in a test host. Native integration remains unverified.",
      "rights": "Original MIT implementation. The design references are linked separately. No external code, images, sound or fonts are bundled."
    }
  },
  "iris-fader": {
    "visual": {
      "score": 8,
      "note": "The knurled ring, warm opening and one amber cut on the slider read as one instrument. The tiny scale marks are mostly texture at phone width."
    },
    "motion": {
      "score": 8,
      "note": "Blades rotate as the illuminated area changes. A keyboard jump puts the number at its destination ahead of the iris."
    },
    "interaction": {
      "score": 8,
      "note": "The rail tracks precisely and accepts endpoint overshoot. The lens is deliberately passive and can initially look draggable."
    },
    "performance": {
      "score": 9,
      "note": "Median first draw 8 ms, draw P95 1.2 ms and gap P95 19.9 ms. The largest trial gap P95 was 27.5 ms. No additional draws in the 250 ms idle or simulated pagehide windows."
    },
    "trials": [
      [
        1.3,
        0.7,
        27.5,
        18
      ],
      [
        8.2,
        1.2,
        19.9,
        18
      ],
      [
        8,
        2.1,
        19.4,
        18
      ]
    ],
    "engine": "Headless Chromium 152.0.7977.0",
    "protocol": "Three trials · End on Light level · 1360 × 960 · 1×",
    "record": "evidence/controls.json",
    "checks": {
      "behavior": "Tested rail touch, cancellation, overtravel, Home, End and arrow increments. The Firefox touch regression checks for exactly one commit.",
      "accessibility": "The native range exposes percent text. Keyboard and touch were checked separately. Touch screen reader gestures remain unverified.",
      "integration": "Verified a single-file export and two mounted copies with disposal in a test host. Native integration remains unverified.",
      "rights": "Original MIT implementation. The design references are linked separately. No external code, images, sound or fonts are bundled."
    }
  },
  "fold-note": {
    "visual": {
      "score": 9,
      "note": "A tiny perforated landscape and the staggered paper edges signal a folded object. The stamp loses its river at thumbnail scale."
    },
    "motion": {
      "score": 8,
      "note": "The green cover lifts as each shared crease reveals another slip. The last strip is briefly too foreshortened for reading."
    },
    "interaction": {
      "score": 9,
      "note": "Typeahead, wraparound, Escape and focus return make the paper menu steerable. It reserves the open footprint even when closed."
    },
    "performance": {
      "score": 8,
      "note": "Median first draw 2.1 ms, draw P95 1.4 ms and gap P95 20.2 ms. The largest trial gap P95 was 23.5 ms. No additional draws in the 250 ms idle or simulated pagehide windows."
    },
    "trials": [
      [
        3.5,
        1.8,
        23.5,
        29
      ],
      [
        2,
        1.4,
        20.2,
        30
      ],
      [
        2.1,
        0.8,
        18.7,
        30
      ]
    ],
    "engine": "Headless Chromium 152.0.7977.0",
    "protocol": "Three trials · Enter on Remind me, Tomorrow · 1360 × 960 · 1×",
    "record": "evidence/controls.json",
    "checks": {
      "behavior": "Tested menu selection, outside dismissal, focus return, typeahead and Tab exit without a value change.",
      "accessibility": "The menu button and three radio menu items expose the stored choice separately from focus. Assistive technology announcements remain unverified.",
      "integration": "Verified a single-file export and two mounted copies with disposal in a test host. Native integration remains unverified.",
      "rights": "Original MIT implementation. The design references are linked separately. No external code, images, sound or fonts are bundled."
    }
  },
  "pocket-plot": {
    "visual": {
      "score": 8,
      "note": "The little garden turns a checklist into a coherent pixel scene. The soil change is small enough that the tick still matters."
    },
    "motion": {
      "score": 8,
      "note": "Water and the stem rise together, then the last task opens the petals. The falling drops pass quickly at normal speed."
    },
    "interaction": {
      "score": 9,
      "note": "The three independent checkboxes support any order, including undo. An explicit count covers the less obvious growth cues. There is no bulk toggle."
    },
    "performance": {
      "score": 8,
      "note": "Median first draw 4.6 ms, draw P95 0.5 ms and gap P95 23.1 ms. The largest trial gap P95 was 24.8 ms. No additional draws in the 250 ms idle or simulated pagehide windows."
    },
    "trials": [
      [
        10.3,
        1.1,
        20.8,
        34
      ],
      [
        4.6,
        0.5,
        23.1,
        31
      ],
      [
        2.1,
        0.5,
        24.8,
        34
      ]
    ],
    "engine": "Headless Chromium 152.0.7977.0",
    "protocol": "Three trials · Enter on Water · 1360 × 960 · 1×",
    "record": "evidence/tasks.json",
    "checks": {
      "behavior": "All eight combinations and a release away from the checkbox were checked. One mask represents the three flags.",
      "accessibility": "Tab and Space reach the named checkboxes. Their checked states and the live count are separate from the drawing. Speech output was not verified.",
      "integration": "Verified a single-file export and two mounted copies with disposal in a test host. Native integration remains unverified.",
      "rights": "Original MIT implementation. The design references are linked separately. No external code, images, sound or fonts are bundled."
    }
  },
  "pencil-task": {
    "visual": {
      "score": 9,
      "note": "The ruled scrap, pencil wood and loose graphite strokes give the task a distinct handmade character. The pencil tip has little room near the edge."
    },
    "motion": {
      "score": 8,
      "note": "A wavering pencil crosses the words, then finishes the tick. The tool change at the endpoint is noticeably more abrupt than the strokes."
    },
    "interaction": {
      "score": 9,
      "note": "Scrubbing can reverse the mark before release. Click or Space performs the entire action. The fixed label leaves text sizing to an embedding host."
    },
    "performance": {
      "score": 8,
      "note": "Median first draw 6.6 ms, draw P95 0.7 ms and gap P95 21.2 ms. The largest trial gap P95 was 21.3 ms. No additional draws in the 250 ms idle or simulated pagehide windows."
    },
    "trials": [
      [
        12.7,
        0.7,
        19.4,
        26
      ],
      [
        5.3,
        0.8,
        21.3,
        27
      ],
      [
        6.6,
        0.3,
        21.2,
        27
      ]
    ],
    "engine": "Headless Chromium 152.0.7977.0",
    "protocol": "Three trials · Enter on Read 20 pages · 1360 × 960 · 1×",
    "record": "evidence/tasks.json",
    "checks": {
      "behavior": "Forward and reverse drags, rapid toggles, Escape and off-target release were checked with a single Boolean commit per change.",
      "accessibility": "The checkbox is named for the task. Space changes its checked state without a drag. Screen-reader speech was not tested.",
      "integration": "Verified a single-file export and two mounted copies with disposal in a test host. Native integration remains unverified.",
      "rights": "Original MIT implementation. The design references are linked separately. No external code, images, sound or fonts are bundled."
    }
  },
  "glass-route": {
    "visual": {
      "score": 9,
      "note": "The river and street details stay legible across the glass boundary. At high magnification the seam is easy to see."
    },
    "motion": {
      "score": 9,
      "note": "The same map passes through a rolling patch of magnification. The crossing is continuous, although a quick jump can obscure small details."
    },
    "interaction": {
      "score": 9,
      "note": "Click, drag and arrow keys agree on a single destination. Focus follows the selection. The three wide stops depend on a short list."
    },
    "performance": {
      "score": 9,
      "note": "Median first draw 12.8 ms, draw P95 0.4 ms and gap P95 19 ms. The largest trial gap P95 was 20 ms. No additional draws in the 250 ms idle or simulated pagehide windows."
    },
    "trials": [
      [
        12.8,
        0.5,
        20,
        34
      ],
      [
        15.7,
        0.3,
        19,
        34
      ],
      [
        3.1,
        0.4,
        18.6,
        35
      ]
    ],
    "engine": "Headless Chromium 152.0.7977.0",
    "protocol": "Three trials · Enter on Cove · 1360 × 960 · 1×",
    "record": "evidence/tasks.json",
    "checks": {
      "behavior": "Checked both drag cancellations, a cross-map release, wrap, Home, End and one selected stop at a time.",
      "accessibility": "The named radio group uses a moving tab stop. Keyboard focus and checked state were observed together. No speech test was performed.",
      "integration": "Verified a single-file export and two mounted copies with disposal in a test host. Native integration remains unverified.",
      "rights": "Original MIT implementation. The design references are linked separately. No external code, images, sound or fonts are bundled."
    }
  },
  "edit-reels": {
    "visual": {
      "score": 9,
      "note": "Screws, dual spools and the small landscape make a convincing cassette. Fine hub details become hard to see at narrow sizes."
    },
    "motion": {
      "score": 8,
      "note": "The poster title answers at once while the proof and tape catch up. Changes in hub speed are subtler than changes in winding size."
    },
    "interaction": {
      "score": 8,
      "note": "Undo and Redo stay in place, including at the limits. Repeated reversals work, but reaching the first edit requires several actions."
    },
    "performance": {
      "score": 9,
      "note": "Median first draw 2.3 ms, draw P95 0.3 ms and gap P95 17.7 ms. The largest trial gap P95 was 17.9 ms. No additional draws in the 250 ms idle or simulated pagehide windows."
    },
    "trials": [
      [
        6.6,
        0.4,
        17.9,
        29
      ],
      [
        2.3,
        0.3,
        17.1,
        30
      ],
      [
        1.6,
        0.3,
        17.7,
        30
      ]
    ],
    "engine": "Headless Chromium 152.0.7977.0",
    "protocol": "Three trials · Enter on Redo · 1360 × 960 · 1×",
    "record": "evidence/tasks.json",
    "checks": {
      "behavior": "Checked the two ends, repeated reversals, disabled activation, canceled presses and the edit index after each sequence.",
      "accessibility": "Named, focusable buttons expose availability. A live output names the selected edit. The filter tag has a distinct accessible name. Speech output is unverified.",
      "integration": "Verified a single-file export and two mounted copies with disposal in a test host. Native integration remains unverified.",
      "rights": "Original MIT implementation. The design references are linked separately. No external code, images, sound or fonts are bundled."
    }
  },
  "night-jelly": {
    "visual": {
      "score": 9,
      "note": "A luminous rim and short strands give the messenger a character of its own. Some small lights merge at thumbnail size."
    },
    "motion": {
      "score": 9,
      "note": "The lifted bell leads the last sway of the strands while the second message follows the first. The rim pulse is easiest to see at half speed."
    },
    "interaction": {
      "score": 8,
      "note": "Pulling, tapping and pressing Escape all have clear endpoints. Two short updates fit well, while longer lines would need a different panel."
    },
    "performance": {
      "score": 8,
      "note": "Median first draw 1 ms, draw P95 0.8 ms and gap P95 23.6 ms. The largest trial gap P95 was 26.9 ms. No additional draws in the 250 ms idle or simulated pagehide windows."
    },
    "trials": [
      [
        2.2,
        1,
        23.6,
        52
      ],
      [
        1,
        0.8,
        20,
        55
      ],
      [
        0.7,
        0.4,
        26.9,
        53
      ]
    ],
    "engine": "Headless Chromium 152.0.7977.0",
    "protocol": "Three trials · Enter on 2 updates · 1360 × 960 · 1×",
    "record": "evidence/signals.json",
    "checks": {
      "behavior": "Checked drag in both directions, canceled pulls from both states, off-panel release and four open and Escape cycles.",
      "accessibility": "A named button reports expansion and controls a two-item list. Its state and list visibility were tested. Screen-reader delivery is unverified.",
      "integration": "Verified a single-file export and two mounted copies with disposal in a test host. Native integration remains unverified.",
      "rights": "Original MIT implementation. The design references are linked separately. No external code, images, sound or fonts are bundled."
    }
  },
  "lace-link": {
    "visual": {
      "score": 9,
      "note": "The fabric, crossed fibers and brass eyes make the link visible at either end of the control. The small millimeter labels need a full-size view."
    },
    "motion": {
      "score": 8,
      "note": "The tape rolls while the three knots arrive in sequence. A one-step adjustment leaves the stitch path still, making that action less prominent."
    },
    "interaction": {
      "score": 9,
      "note": "Either side can lead once the link is closed. Limits retain focus. Joining different values always copies the left one, a choice worth explaining to users."
    },
    "performance": {
      "score": 9,
      "note": "Median first draw 0.8 ms, draw P95 0.7 ms and gap P95 17.6 ms. The largest trial gap P95 was 21.9 ms. No additional draws in the 250 ms idle or simulated pagehide windows."
    },
    "trials": [
      [
        1.2,
        0.3,
        16.9,
        42
      ],
      [
        0.8,
        0.7,
        21.9,
        42
      ],
      [
        0.6,
        0.8,
        17.6,
        42
      ]
    ],
    "engine": "Headless Chromium 152.0.7977.0",
    "protocol": "Three trials · Enter on Link margins · 1360 × 960 · 1×",
    "record": "evidence/signals.json",
    "checks": {
      "behavior": "All sixteen loose settings joined and separated consistently. Both linked limits, canceled presses and independent stepping were checked.",
      "accessibility": "A pressed state identifies the link. Four named step buttons expose their limits and a live output describes both sizes. No speech test was performed.",
      "integration": "Verified a single-file export and two mounted copies with disposal in a test host. Native integration remains unverified.",
      "rights": "Original MIT implementation. The design references are linked separately. No external code, images, sound or fonts are bundled."
    }
  },
  "mercury-drop": {
    "visual": {
      "score": 9,
      "note": "Bands of light bend through a silver neck and continue onto the satellite. The polished body can distract from the smaller notch indicators."
    },
    "motion": {
      "score": 9,
      "note": "Even a single step stretches, splits and reunites the drop. A fast run through several levels can outrun the smaller lobe."
    },
    "interaction": {
      "score": 8,
      "note": "Taps cycle while dragging, arrows and end keys offer precision. A tap on a distant notch still advances one step, which can surprise first-time users."
    },
    "performance": {
      "score": 9,
      "note": "Median first draw 1.9 ms, draw P95 0.5 ms and gap P95 19.6 ms. The largest trial gap P95 was 19.8 ms. No additional draws in the 250 ms idle or simulated pagehide windows."
    },
    "trials": [
      [
        1.9,
        0.5,
        19.6,
        70
      ],
      [
        1.8,
        0.5,
        19.8,
        68
      ],
      [
        16.4,
        0.5,
        18.7,
        69
      ]
    ],
    "engine": "Headless Chromium 152.0.7977.0",
    "protocol": "Three trials · Enter on Boost · 1360 × 960 · 1×",
    "record": "evidence/signals.json",
    "checks": {
      "behavior": "Checked the endpoints and their blocked steps, both drag directions, two cancellation paths and twelve rapid activations.",
      "accessibility": "A button announces the current boost via a live output. Direct dragging has keyboard and single-tap equivalents. Speech output remains unverified.",
      "integration": "Verified a single-file export and two mounted copies with disposal in a test host. Native integration remains unverified.",
      "rights": "Original MIT implementation. The design references are linked separately. No external code, images, sound or fonts are bundled."
    }
  },
  "bauhaus-box": {
    "visual": {
      "score": 8,
      "note": "Four distinct marks survive the change from a numbered index to a color-blocked grid. Numbers disappear in the tighter format."
    },
    "motion": {
      "score": 9,
      "note": "The rows contract sideways before expanding vertically. Staggering makes the identity transfer legible, with a brief open space between the covers."
    },
    "interaction": {
      "score": 9,
      "note": "The chosen cover and keyboard navigation survive a layout change. Four small hit targets stay distinct throughout. This geometry is specific to four covers."
    },
    "performance": {
      "score": 8,
      "note": "Median first draw 1.9 ms, draw P95 1 ms and gap P95 22.1 ms. The largest trial gap P95 was 33.4 ms. No additional draws in the 250 ms idle or simulated pagehide windows."
    },
    "trials": [
      [
        1,
        1,
        22.1,
        42
      ],
      [
        12.2,
        3.7,
        33.4,
        39
      ],
      [
        1.9,
        0.9,
        17.8,
        41
      ]
    ],
    "engine": "Headless Chromium 152.0.7977.0",
    "protocol": "Three trials · Enter on Grid view · 1360 × 960 · 1×",
    "record": "evidence/signals.json",
    "checks": {
      "behavior": "Tested selection, six immediate toggles, grid arrow jumps and a return to list view. The moving button rectangles were compared at every observed frame for overlap.",
      "accessibility": "Toggle state, individual pressed states and arrow focus are exposed independently of the art. Assistive-technology behavior has not been verified.",
      "integration": "Verified a single-file export and two mounted copies with disposal in a test host. Native integration remains unverified.",
      "rights": "Original MIT implementation. The design references are linked separately. No external code, images, sound or fonts are bundled."
    }
  }
};
