# Aria Motion Lab

A searchable collection of hands-on studies for a quiet desktop widget. This branch contains browser experiments with fictional data. It leaves the Windows product, settings and release history alone.

![Six interactive studies, including an eclipse over a lake, a mechanical focus key, an orbit of task bubbles, a magnifying time ruler, a pixel flower and a folded agenda](preview/gallery.jpg)

## Open the lab

Open [index.html](index.html) from a local checkout in a modern browser. No build, server, account or package install is needed. GitHub's file viewer shows the source. For a single portable file, run `python3 tools/pack.py /path/to/Aria-Motion-Lab.html` with a new output path.

Browse the [complete index](CATALOG.md) or [category contact sheets](PROGRESS.md). Use search for a name, action or exact number. Use the category menu to narrow results. Stars stay in local storage when available. **List** keeps only text until you open a study. **Tiles** mounts up to six examples. Play page triggers the current page only. The first page keeps the six original studies in their original order.

Play directly on a tile. Open its caption to change settings and palette, view references or copy a JSON preset. Select [**Trace**](preview/trace.jpg), try a gesture and scrub the captured frames. **Return to live** restores the current view without sending another command.

| Study | Try this | Intended use |
| --- | --- | --- |
| [Eclipse switch](src/views/eclipse.js) | Drag until a sliver of sun remains, then reverse. | Preview a theme before applying it. |
| [Focus key](src/views/keycap.js) | Approach, hold, slide away and release. | Make a focus action feel deliberate. |
| [Task orbit](src/views/orbit.js) | Pick a satellite or swipe across the front. | Choose one of four activities. |
| [Time lens](src/views/timeline.js) | Drag horizontally, then move upward to refine the time. | Retime a task without losing the rest of the morning. |
| [Pixel bloom](src/views/bloom.js) | Reopen and complete a task during the same burst. | Mark a milestone with a reversible reward. |
| [Edge pocket](src/views/pocket.js) | Pull the paper tab slowly, then flick it closed. | Peek at an agenda from the desktop edge. |

Use Tab to focus a preview. Buttons accept Space and Enter. The ruler accepts arrows, Home, End, Page Up and Page Down. Escape cancels an active drag or closes the inspector. Reduced motion follows the system and can also be enabled in the gallery. Motion and tuning stay local to the page.

## Reuse and verify

- [Standalone switch](examples/switch.html) demonstrates two-way state updates without the gallery.
- [Integration notes](INTEGRATION.md) cover the controller, plug-in boundaries, tradeoffs and a possible native port.
- [References and rights](REFERENCES.md) document each design influence and implementation decision.
- [Verification](VERIFICATION.md) contains repeatable tests, observations and outstanding Windows checks.

All runtime code and drawings are original to this experiment and covered by the [repository MIT license](../../LICENSE). No external fonts, assets, analytics, audio or animation libraries load at runtime.
