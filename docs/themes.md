# Theme composition

Open **Menu > Theme** to choose a complete preset. Use **Mix components** to change just one part. The global selection lives in the [component layout](component-editor.md). An individual component can override a whole visual preset, a supported slot, or both. Re-selecting a preset resets its seven style slots. The companion choice and reduced-motion preference remain separate.

| Slot | Orbital Academy | Midnight Spells | Sugar Studio | Silver Bureau |
| --- | --- | --- | --- | --- |
| palette | lagoon | vellum | peach | ink |
| backdrop | observatory | library | playroom | city |
| buttons | pixel | brass | candy | engraved |
| timeline | orbit | stars | beads | clues |
| tasks | ticket | scroll | bubble | file |
| completion | strike | seal | press | stamp |
| motion | glide | spark | spring | quiet |

The palette provides shared colors and text treatment. The backdrop supplies the header and frame. An observatory backdrop exposes the companion selector. The button slot paints the control surface. Hit testing, keyboard shortcuts and activation live in the common controller. The timeline slot changes the visual markers at scheduled points. The task slot draws cards and empty checks. The completion slot changes the representation of a true completion flag. Motion chooses how changes settle. System accessibility preferences can override motion and decoration.

## A small custom manifest

Save the following UTF-8 JSON as `%LOCALAPPDATA%\Aria\theme.json` or in the root of the selected data directory. Use **Menu > Theme > Load local theme.json**. The file is read on that explicit action. The widget saves the resulting global values as one layout revision and retains component overrides. The example pairs candy buttons and scrolls with the academy setting, an engraved completion stamp and the original glide.

```json
{
  "format": 1,
  "name": "Study Notes",
  "palette": "lagoon",
  "backdrop": "observatory",
  "buttons": "candy",
  "timeline": "orbit",
  "tasks": "scroll",
  "completion": "stamp",
  "motion": "glide"
}
```

Change just `buttons` to `engraved` and reload. The appearance of buttons changes. The animation choice, click targets, plan, task times and completion flags are unchanged. Switch just `completion` to `strike` to see the same completed tasks crossed out.

Developers can also run `make build/preview` and `build/preview build/custom path/to/theme.json` from the source root to render a synthetic `custom-manifest.svg`. Pass a companions folder in place of the JSON path to render its four static portraits in context.

The parser accepts exactly these nine fields, a 4 KiB limit and the allowlisted names in the table. The display name uses up to 32 ASCII letters, digits, spaces, hyphens and apostrophes. Unknown keys, file paths, script fields and arbitrary colors are rejected. There is no executable plugin loader.

## Optional local portraits

The included four companions were drawn for Aria. A local pack replaces these portraits in the observatory backdrop only.

1. Quit Aria. Create `%LOCALAPPDATA%\Aria\packs\companions` or the same relative path under your isolated profile.
2. Place `pack.json` and four files named `1.png`, `2.png`, `3.png` and `4.png` directly inside it. The first entry is the default for a new profile.
3. Launch Aria and select the portrait or use **Menu > Companion**. The previously selected index persists across restarts.
4. To restore the public originals, quit and move the companions folder outside the profile.

```json
{
  "format": 1,
  "name": "My companions",
  "companions": ["North", "East", "South", "West"]
}
```

The pack name and each label use the same character rules as theme names. Provide 48 by 48 pixel, noninterlaced, static PNGs in 8-bit RGBA, each at most 64 KiB. Use standard image chunks only. Optional sRGB, gamma, chromaticity and density metadata are supported. Export without profiles or text. The loader checks boundaries and CRCs before handing images to the Windows decoder. An invalid pack falls back to the originals. Local portraits are static. Only original built-in companions have a brief selection motion.

For a harmless test, copy `assets/friend1.png` through `assets/friend4.png` into the local folder using the numeric names. Use only images you have rights to use. Keep uncleared personal art outside the repository and release archive.

## Where to extend the implementation

- `src/core/style.cpp` decodes versioned style manifests. `src/core/components.cpp` resolves per-component slots and `src/core/theme.cpp` loads the bundled themes and companion packs. The four built-in JSON files provide defaults.
- `src/ui/layout.cpp` controls geometry, interactions and conversion between a pointer position and a five-minute start.
- `src/ui/paint.cpp` supplies palettes, button surfaces and backdrops. `cards.cpp` draws the line, task bodies and completion marks.
- `src/ui/scene.cpp` composes a scene. `src/ui/access.cpp` describes its controls for accessibility. `src/win/draw.cpp` paints the same primitives on Windows.
- `src/win/input.cpp` handles edits, focus, pointer capture and menu commands. It does not read pixels to determine task state.
- `tests/components.cpp` exercises all 16,384 slot combinations and checks the dimensions and behavior of representative controls.

To regenerate the checked-in illustrations, use Node.js 22.2 or newer with the Node zlib CRC API and Inkscape 1.4, then run `make art`. Use `make previews` with Inkscape and Liberation fonts for the synthetic scene previews. These tools are never required by the Windows widget.
