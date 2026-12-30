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
  },
  "gold-mend": {
    "visual": {
      "score": 9,
      "note": "A continuous green glaze and fine gold seams make the restored bowl a reward in its own right. The final two loose shards are similar in size."
    },
    "motion": {
      "score": 8,
      "note": "The piece comes home before the gold follows the joint. On a quick reversal the thin line can disappear before its path is clear."
    },
    "interaction": {
      "score": 8,
      "note": "Visible step counts and recoverable keys support review in either direction. The fixed four-step task has no shortcut to the end."
    },
    "performance": {
      "score": 7,
      "note": "Median first draw 1.5 ms, draw P95 0.6 ms and gap P95 29.4 ms. The largest trial gap P95 was 36.4 ms. No additional draws in the 250 ms idle or simulated pagehide windows."
    },
    "trials": [
      [
        1.5,
        0.5,
        36.4,
        36
      ],
      [
        11.4,
        0.6,
        29.4,
        36
      ],
      [
        0.8,
        0.8,
        17.2,
        38
      ]
    ],
    "engine": "Headless Chromium 152.0.7977.0",
    "protocol": "Three trials · Enter on Mend · 1360 × 960 · 1×",
    "record": "evidence/feedback.json",
    "checks": {
      "behavior": "The two stops, reverse order, interrupted presses and rapid repairs were checked against the numeric progress element.",
      "accessibility": "The progress value and button availability were checked. A live output announces the count. Screen-reader behavior is unverified.",
      "integration": "Verified a single-file export and two mounted copies with disposal in a test host. Native integration remains unverified.",
      "rights": "Original MIT implementation. The design references are linked separately. No external code, images, sound or fonts are bundled."
    }
  },
  "split-time": {
    "visual": {
      "score": 9,
      "note": "The dark leaves, metal pins and pale numerals read as a physical instrument. The hinge cuts across some strokes."
    },
    "motion": {
      "score": 9,
      "note": "Each moving face shortens to its hinge and returns with a new digit. Several parallel carries briefly create an ambiguous time in motion."
    },
    "interaction": {
      "score": 9,
      "note": "Five-minute taps handle a common step, and minute and hour keys preserve precision across midnight. Fine input relies on the keyboard."
    },
    "performance": {
      "score": 8,
      "note": "Median first draw 4.4 ms, draw P95 0.5 ms and gap P95 20.3 ms. The largest trial gap P95 was 32.2 ms. No additional draws in the 250 ms idle or simulated pagehide windows."
    },
    "trials": [
      [
        2.3,
        0.5,
        19.5,
        42
      ],
      [
        4.4,
        0.5,
        32.2,
        40
      ],
      [
        4.4,
        0.7,
        20.3,
        42
      ]
    ],
    "engine": "Headless Chromium 152.0.7977.0",
    "protocol": "Three trials · Enter on + 5 min · 1360 × 960 · 1×",
    "record": "evidence/feedback.json",
    "checks": {
      "behavior": "All 1,440 wall-clock strings passed a paused setter check. Tested malformed values, canceled presses, midnight, day ends, hour steps and rapid reversals.",
      "accessibility": "A live output exposes the complete time immediately. Both buttons have matching visible names. No screen reader or date integration was tested.",
      "integration": "Verified a single-file export and two mounted copies with disposal in a test host. Native integration remains unverified.",
      "rights": "Original MIT implementation. The design references are linked separately. No external code, images, sound or fonts are bundled."
    }
  },
  "comic-tip": {
    "visual": {
      "score": 8,
      "note": "A sharp burst, halftone ground and springy balloon make help easy to find. The saturated field can dominate a quieter layout."
    },
    "motion": {
      "score": 8,
      "note": "The pointer travels further than the bubble body near the edge. The text waits for enough room to read. Switching topics mid-flight changes the words quickly."
    },
    "interaction": {
      "score": 9,
      "note": "All three topics are visible at once. A single tap hands the bubble to a new trigger. The narrow panel fits only short tips."
    },
    "performance": {
      "score": 7,
      "note": "Median first draw 5.4 ms, draw P95 0.5 ms and gap P95 30.9 ms. The largest trial gap P95 was 49.8 ms. No additional draws in the 250 ms idle or simulated pagehide windows."
    },
    "trials": [
      [
        5.4,
        0.5,
        30.9,
        38
      ],
      [
        2.8,
        0.3,
        17.6,
        41
      ],
      [
        12.5,
        1.6,
        49.8,
        36
      ]
    ],
    "engine": "Headless Chromium 152.0.7977.0",
    "protocol": "Three trials · Enter on Ink hint · 1360 × 960 · 1×",
    "record": "evidence/feedback.json",
    "checks": {
      "behavior": "Tested lateral jumps, trigger state, outside dismissal, repeated activation and Escape with and without a pending press.",
      "accessibility": "Named buttons expose the expanded topic. A polite output carries the current hint. Announcement order on assistive technology is unverified.",
      "integration": "Verified a single-file export and two mounted copies with disposal in a test host. Native integration remains unverified.",
      "rights": "Original MIT implementation. The design references are linked separately. No external code, images, sound or fonts are bundled."
    }
  },
  "gator-tag": {
    "visual": {
      "score": 9,
      "note": "The teeth frame real controls without obscuring the word. The small ticket physically extends the mouth. The tiny upper eye highlights are easy to miss."
    },
    "motion": {
      "score": 8,
      "note": "A blink precedes the paper and the jaw lags the eyes. The pupil travel is subtle when only a few letters change."
    },
    "interaction": {
      "score": 9,
      "note": "Validation preserves the draft, focuses errors and leaves the committed value alone. The deliberately small alphabet and length suit abbreviations only."
    },
    "performance": {
      "score": 4,
      "note": "Median first draw 12.7 ms, draw P95 1.4 ms and gap P95 53.5 ms. The largest trial gap P95 was 63.5 ms. No additional draws in the 250 ms idle or simulated pagehide windows."
    },
    "trials": [
      [
        1.5,
        2.7,
        63.5,
        39
      ],
      [
        24.6,
        0.3,
        29.6,
        43
      ],
      [
        12.7,
        1.4,
        53.5,
        39
      ]
    ],
    "engine": "Headless Chromium 152.0.7977.0",
    "protocol": "Three trials · Enter on Print · 1360 × 960 · 1×",
    "record": "evidence/feedback.json",
    "checks": {
      "behavior": "Checked five invalid drafts, lower-case input, minimum and maximum lengths, duplicate submission, Escape and two canceled pointer presses.",
      "accessibility": "The input has a label, a described rule and an observed invalid state. Print works from both the field and the button. Speech and IME operation were not tested.",
      "integration": "Verified a single-file export and two mounted copies with disposal in a test host. Native integration remains unverified.",
      "rights": "Original MIT implementation. The design references are linked separately. No external code, images, sound or fonts are bundled."
    }
  },
  "night-line": {
    "visual": {
      "score": 9,
      "note": "Layered roofs, small lit windows and a late train give the trip a particular time and place. The route code is tiny at narrow widths."
    },
    "motion": {
      "score": 8,
      "note": "The grip arrives before the skyline settles, with a separate drift for the tram. A short move near the upper stop hides most of the scenery."
    },
    "interaction": {
      "score": 8,
      "note": "The three positions support both a quick peek and an explicit full list. A tap at the top cycles all the way back to closed."
    },
    "performance": {
      "score": 9,
      "note": "Median first draw 6.9 ms, draw P95 0.9 ms and gap P95 19.3 ms. The largest trial gap P95 was 20.9 ms. No additional draws in the 250 ms idle or simulated pagehide windows."
    },
    "trials": [
      [
        12.9,
        3.1,
        18.8,
        41
      ],
      [
        6.9,
        0.6,
        20.9,
        41
      ],
      [
        2.1,
        0.9,
        19.3,
        42
      ]
    ],
    "engine": "Headless Chromium 152.0.7977.0",
    "protocol": "Three trials · Enter on Night line · 1360 × 960 · 1×",
    "record": "evidence/navigation.json",
    "checks": {
      "behavior": "Pulled both ways, checked visible stops, off-grip release, Escape during a pull and repeated boundary keys without extra commits.",
      "accessibility": "Checked the expanded button, ordered stop list and keyboard positions. The simulated route and browser tests do not establish spoken output.",
      "integration": "Verified a single-file export and two mounted copies with disposal in a test host. Native integration remains unverified.",
      "rights": "Original MIT implementation. The design references are linked separately. No external code, images, sound or fonts are bundled."
    }
  },
  "sprig-menu": {
    "visual": {
      "score": 9,
      "note": "The pot, petal colors and inked leaves read as one small illustration. The tiny buds cannot name all three commands while closed."
    },
    "motion": {
      "score": 9,
      "note": "Stems unfurl on distinct beats around a stationary pot. The center opens first, though a fast slide can beat the appearance of the outer labels."
    },
    "interaction": {
      "score": 9,
      "note": "A practiced slide and a deliberate two-step choice reach the same tools. An imprecise release between blossoms cancels the gesture."
    },
    "performance": {
      "score": 7,
      "note": "Median first draw 1.9 ms, draw P95 1.5 ms and gap P95 25.4 ms. The largest trial gap P95 was 28.2 ms. No additional draws in the 250 ms idle or simulated pagehide windows."
    },
    "trials": [
      [
        1.9,
        1.4,
        20.8,
        47
      ],
      [
        4.5,
        1.7,
        28.2,
        45
      ],
      [
        1.4,
        1.5,
        25.4,
        43
      ]
    ],
    "engine": "Headless Chromium 152.0.7977.0",
    "protocol": "Three trials · Enter on Quick tools · 1360 × 960 · 1×",
    "record": "evidence/navigation.json",
    "checks": {
      "behavior": "Selected by slide and by opening first. Checked empty space, cancellation, re-entry, repeated dismissal and one change per new tool.",
      "accessibility": "Checked menu radio focus, wrapped arrows, Home, End, initial letters, Tab, Escape and outside dismissal. Screen reader narration remains unverified.",
      "integration": "Verified a single-file export and two mounted copies with disposal in a test host. Native integration remains unverified.",
      "rights": "Original MIT implementation. The design references are linked separately. No external code, images, sound or fonts are bundled."
    }
  },
  "field-stack": {
    "visual": {
      "score": 9,
      "note": "Individually drawn specimens, ruled paper and a brass label make the three records easy to tell apart. The small location line is dense."
    },
    "motion": {
      "score": 8,
      "note": "The wood lip hides the exchange and the divider stamp carries the pause. The pause can feel long when skipping through the file."
    },
    "interaction": {
      "score": 8,
      "note": "A reversible slide lets a reader compare tabs before committing. The new tab is selected before the next record has fully risen."
    },
    "performance": {
      "score": 8,
      "note": "Median first draw 4.3 ms, draw P95 0.7 ms and gap P95 22.9 ms. The largest trial gap P95 was 23.2 ms. No additional draws in the 250 ms idle or simulated pagehide windows."
    },
    "trials": [
      [
        6.5,
        0.5,
        19.6,
        42
      ],
      [
        4,
        0.9,
        22.9,
        41
      ],
      [
        4.3,
        0.7,
        23.2,
        41
      ]
    ],
    "engine": "Headless Chromium 152.0.7977.0",
    "protocol": "Three trials · Enter on Next · 1360 × 960 · 1×",
    "record": "evidence/navigation.json",
    "checks": {
      "behavior": "Checked off-strip release, Escape, cross-tab drag, wrapping arrows, Home and End. Exactly one tab owns the active stop.",
      "accessibility": "Checked a roving tab stop, the selected tab, panel name, focus transfer and task text. No screen reader session was run.",
      "integration": "Verified a single-file export and two mounted copies with disposal in a test host. Native integration remains unverified.",
      "rights": "Original MIT implementation. The design references are linked separately. No external code, images, sound or fonts are bundled."
    }
  },
  "nudge-pad": {
    "visual": {
      "score": 8,
      "note": "A small pixel bee and an LCD grid pair well with the sculpted cross. The marker needs the coordinate readout at smaller sizes."
    },
    "motion": {
      "score": 9,
      "note": "The face rocks on a short beat and a separate spring carries the bee to the outline. The two stages are less distinct for a single step."
    },
    "interaction": {
      "score": 9,
      "note": "Sliding between arms before release avoids a mistaken step and a center key resets the grid. Moving several cells takes repeated presses."
    },
    "performance": {
      "score": 8,
      "note": "Median first draw 2.5 ms, draw P95 0.7 ms and gap P95 20.2 ms. The largest trial gap P95 was 22.4 ms. No additional draws in the 250 ms idle or simulated pagehide windows."
    },
    "trials": [
      [
        1.3,
        1.1,
        20.2,
        28
      ],
      [
        2.5,
        0.7,
        20.2,
        28
      ],
      [
        5.4,
        0.4,
        22.4,
        26
      ]
    ],
    "engine": "Headless Chromium 152.0.7977.0",
    "protocol": "Three trials · Enter on Right · 1360 × 960 · 1×",
    "record": "evidence/navigation.json",
    "checks": {
      "behavior": "Reached all 25 cells. Checked boundaries, off-pad cancellation, a change of direction under capture and return to center.",
      "accessibility": "Checked named buttons, disabled edge states, arrow input and Home. Live coordinate announcements have not been tested with speech.",
      "integration": "Verified a single-file export and two mounted copies with disposal in a test host. Native integration remains unverified.",
      "rights": "Original MIT implementation. The design references are linked separately. No external code, images, sound or fonts are bundled."
    }
  },
  "frame-hop": {
    "visual": {
      "score": 9,
      "note": "The lens reflections and individually composed prints suit the side-feed camera. Finer details in the fourth print recede at contact-sheet size."
    },
    "motion": {
      "score": 8,
      "note": "The shutter, lens and paper form a brisk sequence. Extremely fast repeats can layer several landscapes before one comes to rest."
    },
    "interaction": {
      "score": 8,
      "note": "The entire body is a generous target and the output names the new print. There is no previous button, so going back means cycling around."
    },
    "performance": {
      "score": 8,
      "note": "Median first draw 2.2 ms, draw P95 2.4 ms and gap P95 18.4 ms. The largest trial gap P95 was 27.5 ms. No additional draws in the 250 ms idle or simulated pagehide windows."
    },
    "trials": [
      [
        2.2,
        1.2,
        17.8,
        53
      ],
      [
        7.5,
        2.9,
        27.5,
        51
      ],
      [
        1,
        2.4,
        18.4,
        53
      ]
    ],
    "engine": "Headless Chromium 152.0.7977.0",
    "protocol": "Three trials · Enter on Next print · 1360 × 960 · 1×",
    "record": "evidence/studio.json",
    "checks": {
      "behavior": "Covered canceled and off-target presses, eleven quick advances through wraparound and exact agreement with the directly restored card.",
      "accessibility": "Checked a named button, output text and keyboard advance with a wrapped caption in forced colors. Spoken announcements remain unverified.",
      "integration": "Verified a single-file export and two mounted copies with disposal in a test host. Native integration remains unverified.",
      "rights": "Original MIT implementation. The design references are linked separately. No external code, images, sound or fonts are bundled."
    }
  },
  "dive-bell": {
    "visual": {
      "score": 9,
      "note": "The brass rim frames two small scenes with distinct silhouettes. The ticks beside the switch can read as a depth gauge despite the binary value."
    },
    "motion": {
      "score": 9,
      "note": "The floating boat gives way to shafts of light and a small school of fish. A fast second tap can skip much of the crossing."
    },
    "interaction": {
      "score": 8,
      "note": "The large tap target and separate directional keys are forgiving. A vertical drag on the panel competes with ordinary page scrolling."
    },
    "performance": {
      "score": 7,
      "note": "Median first draw 2.5 ms, draw P95 1.5 ms and gap P95 30.1 ms. The largest trial gap P95 was 33.1 ms. No additional draws in the 250 ms idle or simulated pagehide windows."
    },
    "trials": [
      [
        1.2,
        2.1,
        18.3,
        62
      ],
      [
        5.5,
        1.3,
        30.1,
        53
      ],
      [
        2.5,
        1.5,
        33.1,
        57
      ]
    ],
    "engine": "Headless Chromium 152.0.7977.0",
    "protocol": "Three trials · Enter on Dive mode · 1360 × 960 · 1×",
    "record": "evidence/studio.json",
    "checks": {
      "behavior": "Checked full and short pulls, Escape, release outside the panel, both keyboard limits and six immediate reversals.",
      "accessibility": "Checked switch semantics, checked state and a visible On label in forced colors. Real touch assistive technology remains untested.",
      "integration": "Verified a single-file export and two mounted copies with disposal in a test host. Native integration remains unverified.",
      "rights": "Original MIT implementation. The design references are linked separately. No external code, images, sound or fonts are bundled."
    }
  },
  "studio-beam": {
    "visual": {
      "score": 9,
      "note": "A bowl and fluted vase show the cast light on different surfaces. The range is deliberately stylized and the cooler blues can look stronger than neutral white."
    },
    "motion": {
      "score": 8,
      "note": "The bead takes the lead while the pendant, shadow and glaze settle together. A short step changes the number much more clearly than the light."
    },
    "interaction": {
      "score": 9,
      "note": "The immediate reading, clamped endpoints and reversible drag support fine adjustments. The compact rail leaves little room for a single 100 K step by touch."
    },
    "performance": {
      "score": 7,
      "note": "Median first draw 4.6 ms, draw P95 1.1 ms and gap P95 25.1 ms. The largest trial gap P95 was 27.1 ms. No additional draws in the 250 ms idle or simulated pagehide windows."
    },
    "trials": [
      [
        5.4,
        1.1,
        27.1,
        46
      ],
      [
        4.6,
        0.9,
        25.1,
        47
      ],
      [
        0.7,
        1.1,
        24.7,
        50
      ]
    ],
    "engine": "Headless Chromium 152.0.7977.0",
    "protocol": "Three trials · End on Color temperature · 1360 × 960 · 1×",
    "record": "evidence/studio.json",
    "checks": {
      "behavior": "Verified native steps, both limits, clamped drags, canceled preview, rounded host input and a single event per changed gesture.",
      "accessibility": "Checked the native range, kelvin value text, Home, End, arrows and forced-color reading. Hardware input and speech remain unverified.",
      "integration": "Verified a single-file export and two mounted copies with disposal in a test host. Native integration remains unverified.",
      "rights": "Original MIT implementation. The design references are linked separately. No external code, images, sound or fonts are bundled."
    }
  },
  "ink-away": {
    "visual": {
      "score": 8,
      "note": "Two ink values and a small red seal make the two states distinct. Rough brush tips deliberately cross the type at mid-swipe."
    },
    "motion": {
      "score": 9,
      "note": "The bristles and flecks follow distance in both directions, making a canceled sweep retrace its marks. The brush can briefly obscure the action."
    },
    "interaction": {
      "score": 9,
      "note": "A fixed threshold and a persistent restore action give room to change one's mind. The direction of a restoring swipe must be learned from the prompt."
    },
    "performance": {
      "score": 8,
      "note": "Median first draw 4.2 ms, draw P95 0.9 ms and gap P95 21.9 ms. The largest trial gap P95 was 22.5 ms. No additional draws in the 250 ms idle or simulated pagehide windows."
    },
    "trials": [
      [
        4.2,
        1,
        21.9,
        47
      ],
      [
        0.8,
        0.9,
        22.5,
        46
      ],
      [
        12.8,
        0.7,
        20.9,
        47
      ]
    ],
    "engine": "Headless Chromium 152.0.7977.0",
    "protocol": "Three trials · Enter on Dismiss notice · 1360 × 960 · 1×",
    "record": "evidence/studio.json",
    "checks": {
      "behavior": "Verified short swipes, vertical exit, Escape, both directions, repeated keys and restoration with no duplicate changes.",
      "accessibility": "Checked the visible button text against the accessible name in both states and retained keyboard focus. A speech session is still outstanding.",
      "integration": "Verified a single-file export and two mounted copies with disposal in a test host. Native integration remains unverified.",
      "rights": "Original MIT implementation. The design references are linked separately. No external code, images, sound or fonts are bundled."
    }
  },
  "wool-meter": {
    "visual": {
      "score": 9,
      "note": "The stitched face uses brows, ears and a small tear to separate five responses. The middle two expressions still depend on their labels."
    },
    "motion": {
      "score": 9,
      "note": "A soft patch lifts first and the ear tips trail the face. A quick crossing can compress several expressions into one short hop."
    },
    "interaction": {
      "score": 9,
      "note": "The preview is forgiving on a long slide and commits only at release. Each of the five patches is fairly narrow on a phone."
    },
    "performance": {
      "score": 8,
      "note": "Median first draw 4.1 ms, draw P95 0.7 ms and gap P95 20.9 ms. The largest trial gap P95 was 23.4 ms. No additional draws in the 250 ms idle or simulated pagehide windows."
    },
    "trials": [
      [
        4.1,
        0.7,
        20.9,
        60
      ],
      [
        12.9,
        0.7,
        23.4,
        58
      ],
      [
        0.9,
        0.9,
        19.5,
        60
      ]
    ],
    "engine": "Headless Chromium 152.0.7977.0",
    "protocol": "Three trials · Enter on Great · 1360 × 960 · 1×",
    "record": "evidence/editor.json",
    "checks": {
      "behavior": "Checked off-strip release, Escape, cross-row dragging, both wrapping directions and six navigation keys with one roving stop.",
      "accessibility": "Checked the radio group, selected state, focus and keyboard input with a visible checked choice in forced colors. Speech remains untested.",
      "integration": "Verified a single-file export and two mounted copies with disposal in a test host. Native integration remains unverified.",
      "rights": "Original MIT implementation. The design references are linked separately. No external code, images, sound or fonts are bundled."
    }
  },
  "type-stretch": {
    "visual": {
      "score": 9,
      "note": "Hand-built letter counters and the blue edge hold together as a compact poster. The narrowest width constrains the heavier ink settings."
    },
    "motion": {
      "score": 9,
      "note": "The four letter widths settle at different rates while their sum stays locked to the blue edge. The stagger is subtle on a single key step."
    },
    "interaction": {
      "score": 8,
      "note": "A large drag surface and keyboard nudges support fine adjustment. Pressing to the left of the marked scale selects its minimum immediately."
    },
    "performance": {
      "score": 9,
      "note": "Median first draw 2.1 ms, draw P95 0.3 ms and gap P95 19.2 ms. The largest trial gap P95 was 20.4 ms. No additional draws in the 250 ms idle or simulated pagehide windows."
    },
    "trials": [
      [
        3.1,
        0.3,
        20.4,
        64
      ],
      [
        2,
        0.3,
        18.4,
        64
      ],
      [
        2.1,
        0.3,
        19.2,
        62
      ]
    ],
    "engine": "Headless Chromium 152.0.7977.0",
    "protocol": "Three trials · End on Type width · 1360 × 960 · 1×",
    "record": "evidence/editor.json",
    "checks": {
      "behavior": "Checked both ends, drag cancellation, repeated boundary keys and a change of ink width without a value event.",
      "accessibility": "Checked native slider arrows, Home and End, percentage text and the forced-color reading. No assistive hardware was used.",
      "integration": "Verified a single-file export and two mounted copies with disposal in a test host. Native integration remains unverified.",
      "rights": "Original MIT implementation. The design references are linked separately. No external code, images, sound or fonts are bundled."
    }
  },
  "flight-trim": {
    "visual": {
      "score": 8,
      "note": "Sprockets and a short sequence of birds make it easy to see what remains inside the cut. At thumbnail size the birds are nearly abstract."
    },
    "motion": {
      "score": 8,
      "note": "Linked nudges move both brackets in parallel while an individual trim follows the pointer directly. A single step is intentionally brief."
    },
    "interaction": {
      "score": 9,
      "note": "Separate sliders, dynamic limits and whole-window shifts preserve duration when needed. Two seconds is the shortest representable interval."
    },
    "performance": {
      "score": 9,
      "note": "Median first draw 1.7 ms, draw P95 1.7 ms and gap P95 19.3 ms. The largest trial gap P95 was 24.3 ms. No additional draws in the 250 ms idle or simulated pagehide windows."
    },
    "trials": [
      [
        1.7,
        1.1,
        19.3,
        29
      ],
      [
        26.5,
        2.5,
        24.3,
        26
      ],
      [
        1.4,
        1.7,
        18.3,
        29
      ]
    ],
    "engine": "Headless Chromium 152.0.7977.0",
    "protocol": "Three trials · Enter on Later · 1360 × 960 · 1×",
    "record": "evidence/editor.json",
    "checks": {
      "behavior": "Checked handle crossover, cancellation, changing bounds, ten consecutive shifts, disabled edges and rejection of five malformed ranges.",
      "accessibility": "Checked the two slider names, stable tab order, dependent limits and a forced-color range label. Touch screen reader gestures remain unverified.",
      "integration": "Verified a single-file export and two mounted copies with disposal in a test host. Native integration remains unverified.",
      "rights": "Original MIT implementation. The design references are linked separately. No external code, images, sound or fonts are bundled."
    }
  },
  "tracer-steps": {
    "visual": {
      "score": 8,
      "note": "A dark wall, distinct numbered lamps and a two-tone tube give each stop an identity. The zigzag uses more height than a plain row."
    },
    "motion": {
      "score": 9,
      "note": "The moving light leaves a short pink tail and can reverse without queuing. The leading edge can cover most of the trail on short jumps."
    },
    "interaction": {
      "score": 8,
      "note": "Direct selection and clamped arrows keep all four stops reachable. The selected label can arrive before the check marks catch up."
    },
    "performance": {
      "score": 9,
      "note": "Median first draw 3.4 ms, draw P95 1.7 ms and gap P95 18.1 ms. The largest trial gap P95 was 22 ms. No additional draws in the 250 ms idle or simulated pagehide windows."
    },
    "trials": [
      [
        3.4,
        1.7,
        17.2,
        62
      ],
      [
        0.6,
        2,
        22,
        62
      ],
      [
        4.6,
        1.1,
        18.1,
        63
      ]
    ],
    "engine": "Headless Chromium 152.0.7977.0",
    "protocol": "Three trials · Enter on Done · 1360 × 960 · 1×",
    "record": "evidence/editor.json",
    "checks": {
      "behavior": "Checked off-target release, canceled pressure, both boundaries, repeated jumps and the single current step during fast reversals.",
      "accessibility": "Checked focus, named stage buttons, the current step and the forced-color status. Live output has not been evaluated with speech.",
      "integration": "Verified a single-file export and two mounted copies with disposal in a test host. Native integration remains unverified.",
      "rights": "Original MIT implementation. The design references are linked separately. No external code, images, sound or fonts are bundled."
    }
  },
  "rose-glass": {
    "visual": {
      "score": 9,
      "note": "Leaded panes separate the three moving markers without hiding the hues. The two companion diamonds look alike until one is promoted."
    },
    "motion": {
      "score": 9,
      "note": "The three cursors stay aligned across the seam while the center changes light. Short steps leave little time to see the inner facets turn."
    },
    "interaction": {
      "score": 8,
      "note": "Companion buttons make the leading color easy to swap. The dead center is safe but the dial gives no hint where its active band begins."
    },
    "performance": {
      "score": 7,
      "note": "Median first draw 1.8 ms, draw P95 1.5 ms and gap P95 25.9 ms. The largest trial gap P95 was 32.9 ms. No additional draws in the 250 ms idle or simulated pagehide windows."
    },
    "trials": [
      [
        1.8,
        1.5,
        25.8,
        70
      ],
      [
        0.9,
        2.3,
        32.9,
        67
      ],
      [
        5.4,
        1.4,
        25.9,
        74
      ]
    ],
    "engine": "Headless Chromium 152.0.7977.0",
    "protocol": "Three trials · End on Base hue · 1360 × 960 · 1×",
    "record": "evidence/palette.json",
    "checks": {
      "behavior": "Checked both sides of north, an inert center, two companion swaps, canceled drags and clamped keyboard endpoints.",
      "accessibility": "Checked the named range, spoken-value attribute, companion names and a text triad in forced colors. Actual speech is untested.",
      "integration": "Verified a single-file export and two mounted copies with disposal in a test host. Native integration remains unverified.",
      "rights": "Original MIT implementation. The design references are linked separately. No external code, images, sound or fonts are bundled."
    }
  },
  "punch-week": {
    "visual": {
      "score": 8,
      "note": "Small paper discs, checks and ink rules distinguish selected days without relying on color. The second row of tiny holes competes with the tear line."
    },
    "motion": {
      "score": 9,
      "note": "The curling disc reveals the mark beneath and the die trails a brush stroke. Sweeping all seven cells together makes the curls hard to follow individually."
    },
    "interaction": {
      "score": 9,
      "note": "Skipped cells fill correctly and revisiting a day preserves the initial brush choice. Seven separate Tab stops cost time for keyboard users."
    },
    "performance": {
      "score": 8,
      "note": "Median first draw 10.4 ms, draw P95 1 ms and gap P95 22.5 ms. The largest trial gap P95 was 23.2 ms. No additional draws in the 250 ms idle or simulated pagehide windows."
    },
    "trials": [
      [
        1.9,
        1,
        22.5,
        31
      ],
      [
        13.7,
        1,
        22.2,
        29
      ],
      [
        10.4,
        1.4,
        23.2,
        30
      ]
    ],
    "engine": "Headless Chromium 152.0.7977.0",
    "protocol": "Three trials · Enter on Tuesday · 1360 × 960 · 1×",
    "record": "evidence/palette.json",
    "checks": {
      "behavior": "Checked one-event sweeps, backtracking, both selection directions, outside release, Escape, seven checked days and an empty pass.",
      "accessibility": "Checked full weekday names, checkbox states, keyboard activation and short single-line visible labels at 320 CSS pixels in forced colors. No speech session.",
      "integration": "Verified a single-file export and two mounted copies with disposal in a test host. Native integration remains unverified.",
      "rights": "Original MIT implementation. The design references are linked separately. No external code, images, sound or fonts are bundled."
    }
  },
  "ridge-pin": {
    "visual": {
      "score": 9,
      "note": "Contour lines, a tiny flag and an open probe separate two measurements in a small landscape. The finer ridges merge at thumbnail size."
    },
    "motion": {
      "score": 8,
      "note": "The probe follows peaks and troughs rather than cutting across the slope. The numbers reach the target before a long jump ends."
    },
    "interaction": {
      "score": 9,
      "note": "A fixed flag and signed delta support comparisons in either direction. Probing is limited to eleven sample positions."
    },
    "performance": {
      "score": 7,
      "note": "Median first draw 1.4 ms, draw P95 0.8 ms and gap P95 26.1 ms. The largest trial gap P95 was 28.5 ms. No additional draws in the 250 ms idle or simulated pagehide windows."
    },
    "trials": [
      [
        1.4,
        1.7,
        26.1,
        32
      ],
      [
        1.4,
        0.7,
        28.5,
        31
      ],
      [
        10.7,
        0.8,
        21.1,
        32
      ]
    ],
    "engine": "Headless Chromium 152.0.7977.0",
    "protocol": "Three trials · End on Probe position · 1360 × 960 · 1×",
    "record": "evidence/palette.json",
    "checks": {
      "behavior": "Checked pinned and moving indices, both clamps, cancel, duplicate pin prevention, a negative difference and repeated keys.",
      "accessibility": "Checked slider value, pin availability, keyboard controls and a forced-color reading with distance and difference. Speech remains unverified.",
      "integration": "Verified a single-file export and two mounted copies with disposal in a test host. Native integration remains unverified.",
      "rights": "Original MIT implementation. The design references are linked separately. No external code, images, sound or fonts are bundled."
    }
  },
  "soda-bar": {
    "visual": {
      "score": 9,
      "note": "An awning, angled straw and translucent ice give the two-part action a distinct counter setting. Berry and peach still benefit from written names."
    },
    "motion": {
      "score": 9,
      "note": "Ice and foam follow the falling liquid and syrup can change independently. The final bubbles disappear quickly near the base."
    },
    "interaction": {
      "score": 9,
      "note": "The menu can switch flavor without changing fill and supports first-letter choice. The arrow alone gives limited clues about the available options."
    },
    "performance": {
      "score": 7,
      "note": "Median first draw 1.3 ms, draw P95 1.4 ms and gap P95 26.8 ms. The largest trial gap P95 was 77.7 ms. No additional draws in the 250 ms idle or simulated pagehide windows."
    },
    "trials": [
      [
        1.4,
        1.8,
        25.2,
        49
      ],
      [
        1.3,
        0.8,
        26.8,
        49
      ],
      [
        0.7,
        1.4,
        77.7,
        36
      ]
    ],
    "engine": "Headless Chromium 152.0.7977.0",
    "protocol": "Three trials · Enter on Empty · 1360 × 960 · 1×",
    "record": "evidence/palette.json",
    "checks": {
      "behavior": "Checked retained fill and flavor, both primary actions, first letters, wrapping, Escape, Tab, outside dismissal and focus return.",
      "accessibility": "Checked split-button names, menu item radio states, focus and an open menu in forced colors. Touch screen readers are untested.",
      "integration": "Verified a single-file export and two mounted copies with disposal in a test host. Native integration remains unverified.",
      "rights": "Original MIT implementation. The design references are linked separately. No external code, images, sound or fonts are bundled."
    }
  }
};
