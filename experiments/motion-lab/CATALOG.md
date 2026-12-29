# Motion index

Search by number or name in the [local gallery](index.html). Append the ID after a hash to open a study directly. Each name links to its renderer or definition. The state column shows the default and the result of one Try it command. Inspect the corresponding source for every stop.

The [integration notes](INTEGRATION.md) explain host values, presets and scheduling boundaries. See [references](REFERENCES.md) for design influences and licensing.

100 interactive studies in 10 categories.

## Atmosphere

| No. | Study | ID | Gesture | Initial → next | Tuning |
| --- | --- | --- | --- | --- | --- |
| 01 | [Eclipse switch](src/views/eclipse.js) | `#eclipse` | Tap or drag the moon | Day → Night | Spring period, Corona |
| 82 | [Weather postcard](src/studies/atmosphere.js#L33) | `#weather` | Pull the rain across town | Sunny → Shower | Spring period, Rain streaks |
| 83 | [Lantern hours](src/studies/atmosphere.js#L107) | `#lantern` | Light one lamp per hour | 18:00 → 22:00 | Spring period, Light radius |
| 84 | [Aurora curtain](src/studies/atmosphere.js#L186) | `#aurora` | Steer the northern lights | 14% east → 71% east | Spring period, Curtain depth |
| 85 | [Mist wiper](src/studies/atmosphere.js#L259) | `#wiper` | Clear the fogged window | Fogged → Clear arc | Spring period, Condensation |
| 86 | [Sunroom desk](src/studies/atmosphere.js#L340) | `#sunroom` | Move the window light | 08:00 → 14:00 | Spring period, Slat opening |
| 87 | [Passing coast](src/studies/atmosphere.js#L429) | `#vista` | Slide the train window | 4% of trip → 81% of trip | Spring period, Parallax |
| 88 | [Reed breeze](src/studies/atmosphere.js#L512) | `#breeze` | Change the wind direction | 3 · West → 3 · East | Spring period, Bend |
| 89 | [Contour field](src/studies/atmosphere.js#L597) | `#contours` | Place a field source | Source 2 · 2 → Source 4 · 3 | Spring period, Line spacing |
| 90 | [Tea infusion](src/studies/atmosphere.js#L641) | `#steep` | Lower the tea bag | Fresh water → 4 min | Spring period, Diffusion |

## Controls

| No. | Study | ID | Gesture | Initial → next | Tuning |
| --- | --- | --- | --- | --- | --- |
| 04 | [Time lens](src/views/timeline.js) | `#timeline` | Drag to scrub time | 10:15 → 11:15 | Magnification, Snap interval |
| 16 | [Detent dial](src/studies/controls.js#L15) | `#detent` | Turn to a minute stop | 15 min → 30 min | Spring period, Flutes |
| 17 | [Silk slider](src/studies/controls.js#L74) | `#silk` | Pluck a tensioned thread | 32% → 63% | Spring period, Lift |
| 18 | [Elastic scrub](src/studies/controls.js#L140) | `#elastic` | Stretch to change gain | 0 ms → +37 ms | Spring period, Fine gain |
| 19 | [Carry counter](src/studies/controls.js#L204) | `#carry` | Roll a digit wheel | 098 pages → 101 pages | Spring period, Carry window |
| 20 | [Prism picker](src/studies/controls.js#L262) | `#prism` | Sample a beam of light | Amber → Mint | Spring period, Beam width |
| 21 | [Twin brackets](src/studies/controls.js#L333) | `#bracket` | Resize a quiet window | ±15 min → ±35 min | Spring period, Fade margin |
| 22 | [Curve handle](src/studies/controls.js#L400) | `#curve` | Bend a timing curve | Handle 18% → Handle 65% | Spring period, Sample points |
| 23 | [Anchor grid](src/studies/controls.js#L459) | `#anchor` | Snap a widget into place | Center → Lower center | Spring period, Corner inset |
| 24 | [Constellation search](src/studies/controls.js#L552) | `#constellation` | Type S, K, Y or tap | All 8 → S · 4 matches | Spring period, Orbit radius |

## Feedback

| No. | Study | ID | Gesture | Initial → next | Tuning |
| --- | --- | --- | --- | --- | --- |
| 53 | [Echo undo](src/studies/feedback.js#L14) | `#echo` | Undo a dismissed task | Dismissed → Restored | Spring period, Afterimages |
| 54 | [Finish loop](src/studies/feedback.js#L79) | `#finish` | Scrub through completion | 53% → Complete | Spring period, Loop weight |
| 55 | [Hush bell](src/studies/feedback.js#L118) | `#hush` | Silence the reminder | Alerts on → Muted | Spring period, Swing |
| 56 | [Find beacon](src/studies/feedback.js#L204) | `#beacon` | Ping a device on the map | Desk → Keys | Spring period, Ping radius |
| 57 | [Tag validation](src/studies/feedback.js#L264) | `#validation` | Type MINT or tap | Empty → M | Spring period, Join depth |
| 58 | [Notice queue](src/studies/feedback.js#L324) | `#notices` | Flick away one reminder | Tea break → Water plants | Spring period, Card tilt |
| 59 | [Carbon copy](src/studies/feedback.js#L382) | `#carbon` | Copy a swatch | Original → Copied | Spring period, Arc height |
| 60 | [Packet chute](src/studies/feedback.js#L421) | `#download` | Send a file to the tray | Local → Stored | Spring period, Packet rows |
| 61 | [Proof mark](src/studies/feedback.js#L498) | `#proof` | Accept the correction | Suggested → Corrected | Spring period, Annotation lift |
| 62 | [Milestone medal](src/studies/feedback.js#L559) | `#medal` | Pin an achievement | In progress → Awarded | Spring period, Pleats |

## Navigation

| No. | Study | ID | Gesture | Initial → next | Tuning |
| --- | --- | --- | --- | --- | --- |
| 06 | [Edge pocket](src/views/pocket.js) | `#pocket` | Pull from the right | Tucked → Open | Edge flex, Damping |
| 44 | [Direction ribbon](src/studies/navigation.js#L16) | `#direction` | Follow a folded route | Start → River | Spring period, Ribbon width |
| 45 | [Pixel chapter map](src/studies/navigation.js#L89) | `#chapter` | Jump between chapters | Sowing → Leaves | Spring period, Pixel gap |
| 46 | [Scroll tide](src/studies/navigation.js#L136) | `#tide` | Raise the reading tide | 16% read → 63% read | Spring period, Wave height |
| 47 | [Pendulum bookmark](src/studies/navigation.js#L214) | `#pendulum` | Mark either page | Left page → Right page | Spring period, Cord length |
| 48 | [Alphabet rail](src/studies/navigation.js#L292) | `#alphabet` | Scrub the right margin | Section A → Section B | Spring period, Thumb reach |
| 49 | [Elastic underline](src/studies/navigation.js#L355) | `#underline` | Skip across the tabs | Notes → Saved | Spring period, Tail length |
| 50 | [Document minimap](src/studies/navigation.js#L401) | `#minimap` | Drag the overview window | Lines 5–14 → Lines 20–29 | Spring period, Column gap |
| 51 | [Folder tunnel](src/studies/navigation.js#L452) | `#tunnel` | Step into a folder | Library → Studio | Spring period, Depth ratio |
| 52 | [Reading lens](src/studies/navigation.js#L518) | `#line` | Guide the next line | Line 3 of 7 → Line 5 of 7 | Spring period, Type lift |

## Physics

| No. | Study | ID | Gesture | Initial → next | Tuning |
| --- | --- | --- | --- | --- | --- |
| 63 | [Paper gyroscope](src/studies/physics.js#L52) | `#gyro` | Turn the three axes | Face → Tilt | Spring period, Axis tilt |
| 64 | [Snow globe](src/studies/physics.js#L147) | `#globe` | Shake the glass | Dawn → Dusk | Spring period, Flakes |
| 65 | [Impulse relay](src/studies/physics.js#L222) | `#cradle` | Pass the impulse | Left held → Right held | Spring period, Release angle |
| 66 | [Spring scale](src/studies/physics.js#L263) | `#scale` | Load the hanging spring | 100 g → 200 g | Spring period, Compliance |
| 67 | [Bounce drop](src/studies/physics.js#L316) | `#bounce` | Land a fragile token | Raised → Landed | Spring period, Restitution |
| 68 | [Linked vessels](src/studies/physics.js#L368) | `#vessels` | Balance two reservoirs | 20 / 80 → 70 / 30 | Spring period, Surface tilt |
| 69 | [Slack line](src/studies/physics.js#L430) | `#cable` | Pull the supports apart | 186 px → 282 px | Spring period, Cable length |
| 70 | [Gear ratio](src/studies/physics.js#L484) | `#gears` | Drive the second wheel | 30° input → 180° input | Spring period, Driven teeth |
| 71 | [Scissor lift](src/studies/physics.js#L540) | `#lift` | Raise the toolbar | Level 2 → Level 6 | Spring period, Bar length |
| 72 | [Breathing room](src/studies/physics.js#L618) | `#packing` | Expand the central task | Overview → Focus | Spring period, Clearance |

## Pixels

| No. | Study | ID | Gesture | Initial → next | Tuning |
| --- | --- | --- | --- | --- | --- |
| 05 | [Pixel bloom](src/views/bloom.js) | `#bloom` | Tap to bloom or undo | Complete → Reopened | Spring period, Scatter |
| 73 | [Pixel courier](src/studies/pixels.js#L26) | `#courier` | Drive the dispatch van | Queued → Delivered | Spring period, Exhaust pixels |
| 74 | [Two-ink press](src/studies/pixels.js#L120) | `#dither` | Scrub the exposure | 30% exposure → 75% exposure | Spring period, Dot pitch |
| 75 | [Route finder](src/studies/pixels.js#L200) | `#pathfinder` | Sweep through a grid search | Unexplored → Path found | Spring period, Trail opacity |
| 76 | [Cell garden](src/studies/pixels.js#L262) | `#automaton` | Grow one generation at a time | Generation 9 → Generation 21 | Spring period, Even rule |
| 77 | [Pocket loom](src/studies/pixels.js#L313) | `#loom` | Weave in the pattern | Warp → Woven | Spring period, Weave repeat |
| 78 | [Flip-dot status](src/studies/pixels.js#L392) | `#flipdot` | Change the matrix sign | Open → Away | Spring period, Dot radius |
| 79 | [Isometric week](src/studies/pixels.js#L430) | `#voxel` | Extrude task totals | Mon → Fri | Spring period, Unit height |
| 80 | [Cat nap](src/studies/pixels.js#L503) | `#nap` | Wake the desk companion | Napping → Available | Spring period, Tail reach |
| 81 | [Koi decoder](src/studies/pixels.js#L607) | `#mosaic` | Resolve a tiled picture | 32 px → 8 px | Spring period, Ripple pitch |

## Playground

| No. | Study | ID | Gesture | Initial → next | Tuning |
| --- | --- | --- | --- | --- | --- |
| 91 | [Glass kaleidoscope](src/studies/playground.js#L15) | `#kaleidoscope` | Turn the crystal | Facet 7 → Facet 21 | Spring period, Mirrors |
| 92 | [Clock bridge](src/studies/playground.js#L106) | `#bridge` | Find a shared hour | 07:00 → 13:00 | Spring period, Offset |
| 93 | [Ribbon plotter](src/studies/playground.js#L167) | `#plotter` | Draw or unwind the rosette | 18% drawn → 85% drawn | Spring period, Lobes |
| 94 | [Marking menu](src/studies/playground.js#L222) | `#marking` | Flick toward a command | Pin → Copy | Spring period, Reach |
| 95 | [Rack focus](src/studies/playground.js#L291) | `#focus` | Shift the focus plane | Foreground → Platform | Spring period, Defocus |
| 96 | [Sand ledger](src/studies/playground.js#L364) | `#hourglass` | Pour the remaining time | 10 min elapsed → 45 min elapsed | Spring period, Grains |
| 97 | [Spirit level](src/studies/playground.js#L444) | `#level` | Find the horizontal | -9° → Level | Spring period, Snap zone |
| 98 | [Wind-up walker](src/studies/playground.js#L503) | `#walker` | Walk through five stops | Inbox → Review | Spring period, Step lift |
| 99 | [Three-ink mixer](src/studies/playground.js#L605) | `#triad` | Mix a color in two dimensions | 40 / 30 / 30 → 20 / 20 / 60 | Spring period, Ink strength |
| 100 | [Starlight ferry](src/studies/playground.js#L686) | `#whale` | Connect a whale in the sky | 3 / 20 links → Whale complete | Spring period, Starlight |

## Tactile

| No. | Study | ID | Gesture | Initial → next | Tuning |
| --- | --- | --- | --- | --- | --- |
| 02 | [Focus key](src/views/keycap.js) | `#keycap` | Press and release | Ready → Focusing | Magnetic pull, Damping |
| 07 | [Ink seal](src/studies/tactile.js#L14) | `#seal` | Press to stamp the note | Draft → Sealed | Spring period, Ink flecks |
| 08 | [Rocker relay](src/studies/tactile.js#L95) | `#rocker` | Press either end | Offline → Online | Spring period, Travel |
| 09 | [Privacy zip](src/studies/tactile.js#L163) | `#zip` | Unzip to reveal a code | Concealed → Revealed | Spring period, Opening |
| 10 | [Soft radio](src/studies/tactile.js#L215) | `#membrane` | Pick a scene or glide | Rain → Sun | Spring period, Neck width |
| 11 | [Night pull](src/studies/tactile.js#L310) | `#cord` | Tug and release the cord | Asleep → Reading | Spring period, Light spread |
| 12 | [Safety hatch](src/studies/tactile.js#L393) | `#guard` | Lift, arm, then cover | Guarded → Ready | Spring period, Hinge rise |
| 13 | [Tear ticket](src/studies/tactile.js#L460) | `#ticket` | Tear down the seam | Available → Redeemed | Spring period, Tooth count |
| 14 | [Magnet clasp](src/studies/tactile.js#L536) | `#clasp` | Bring two ends together | Separate → Linked | Spring period, Capture zone |
| 15 | [Origami heart](src/studies/tactile.js#L622) | `#heart` | Fold a bookmark | Flat → Saved | Spring period, Wing span |

## Transitions

| No. | Study | ID | Gesture | Initial → next | Tuning |
| --- | --- | --- | --- | --- | --- |
| 25 | [Hinge tile](src/studies/transitions.js#L52) | `#hinge` | Turn a weather tile | Forecast → Details | Spring period, Perspective |
| 26 | [Shared horizon](src/studies/transitions.js#L116) | `#hero` | Open the mountain photo | Library → Reading | Spring period, Corner radius |
| 27 | [Origin portal](src/studies/transitions.js#L185) | `#portal` | Choose where to reveal | Linen → Midnight | Spring period, Rim width |
| 28 | [Shutter change](src/studies/transitions.js#L244) | `#shutter` | Spin the display slats | Departure → Arrival | Spring period, Slats |
| 29 | [Layer peel](src/studies/transitions.js#L302) | `#peel` | Lift the lower corner | Memo → Breakdown | Spring period, Curl width |
| 30 | [Stroke grammar](src/studies/transitions.js#L370) | `#glyph` | Cycle menu, back and close | Menu → Back | Spring period, Stroke |
| 31 | [Swatch fan](src/studies/transitions.js#L432) | `#fan` | Fan a deck open | Stacked → Spread | Spring period, Spread |
| 32 | [Ripple compare](src/studies/transitions.js#L474) | `#compare` | Part the two drawings | 30% color → 75% color | Spring period, Wave depth |
| 33 | [Concertina map](src/studies/transitions.js#L559) | `#concertina` | Unfold the route | Stop card → Route map | Spring period, Fold depth |
| 34 | [Cohort morph](src/studies/transitions.js#L650) | `#cohort` | Reshape 60 sessions | Bars → Ring | Spring period, Arc lift |

## Workspace

| No. | Study | ID | Gesture | Initial → next | Tuning |
| --- | --- | --- | --- | --- | --- |
| 03 | [Task orbit](src/views/orbit.js) | `#orbit` | Pick a bubble or swipe | Write → Read | Orbit radius, Damping |
| 35 | [Ribbon reorder](src/studies/workspace.js#L16) | `#ribbon` | Drag the Write row | Write in slot 1 → Write in slot 2 | Spring period, Lift |
| 36 | [Window handoff](src/studies/workspace.js#L59) | `#handoff` | Cross the window boundary | Inbox → Planner | Spring period, Outline gap |
| 37 | [Bento resize](src/studies/workspace.js#L136) | `#bento` | Slide the shared divider | Balanced → Wide | Spring period, Gutter |
| 38 | [Reflow receipt](src/studies/workspace.js#L186) | `#receipt` | Pull out the breakdown | Total → Itemized | Spring period, Line spacing |
| 39 | [Schedule cascade](src/studies/workspace.js#L231) | `#cascade` | Stretch the focus block | 20 min → 40 min | Spring period, Buffer |
| 40 | [Lasso bundle](src/studies/workspace.js#L290) | `#lasso` | Loop three notes together | Scattered → Grouped | Spring period, Stack offset |
| 41 | [Archive slot](src/studies/workspace.js#L343) | `#archive` | Feed a page into the tray | Open note → Archived | Spring period, Lid travel |
| 42 | [Magnetic dock](src/studies/workspace.js#L402) | `#dock` | Glide over a tool | Timer → Files | Spring period, Magnification |
| 43 | [Flow around](src/studies/workspace.js#L485) | `#wrap` | Move the circular figure | 8% across → 62% across | Spring period, Clearance |
