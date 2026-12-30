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
  }
};
