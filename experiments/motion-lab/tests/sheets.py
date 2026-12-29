"""Render contact sheets from deterministic snapshots of the actual study models."""

import argparse
from pathlib import Path

from playwright.sync_api import sync_playwright
from browser import LAB, entry

# A single temporary canvas is reused for all frames. No parallel live clocks.
SHEET = """group => {
  const A = AriaMotion;
  const all = A.catalog.filter(s => s.group === group);
  if (!all.length) throw Error('Unknown category ' + group);
  document.body.replaceChildren();
  const board = document.createElement("canvas");
  Object.assign(board, { width: 1200, height: 139 + all.length * 267 });
  board.style.display = 'block';
  document.body.append(board);
  const c = board.getContext("2d", { alpha: false });
  const temp = document.createElement("canvas");
  temp.width = 624;
  temp.height = 390;
  const ctx = temp.getContext("2d", { alpha: false });
  const { label, box } = A.paint;
  box(c, 0, 0, board.width, board.height, 0, "#faf9f6");
  label(c, "Aria  /  Motion Lab", 36, 43, 24, "#353434", 650, "left");
  label(c, group, 1164, 43, 25, "#353434", 600, "right");
  ["AT REST", "IN MOTION", "AFTER ONE COMMAND"].forEach((text,j) =>
    label(c, text, 36 + j * 381, 92, 14, "#5a5959", 500, "left", true));
  all.forEach((spec,i) => {
    const id = spec.id;
    const setup = Object.fromEntries(Object.entries(spec.parameters).map(([k,v])=>[k,v.initial]));
    const model = A.models.create(id,setup);
    model.tune();
    const palette = Object.values(A.skins[id])[0];
    const cache = {};
    function paint(column) {
      ctx.save();
      ctx.setTransform(1.3,0,0,1.3,0,0);
      A.views[id](ctx,model.state(),setup,palette,cache);
      ctx.restore();
      const x = 36 + column*381, y = 115 + i*267;
      c.save();
      box(c, x, y, 365, 228, 15);
      c.clip();
      c.drawImage(temp,x,y,365,228);
      c.restore();
    }
    paint(0);
    model.activate();
    const duration = (spec.original ? 440 : setup.period) * 0.269;
    for(let j=0;j<20;j++) model.advance(duration/20000,false);
    paint(1);
    model.advance(0,true);
    paint(2);
    const index = A.catalog.indexOf(spec)+1;
    const y = 362 + i*267;
    label(c, String(index).padStart(2,'0') + "   " + spec.name, 36, y, 17, "#282725", 600, "left");
    label(c, spec.hint, 417, y, 16, "#676661", 450, "left");
    label(c, spec.status(model.state()), 798, y, 16, "#2d6151", 500, "left");
  });
}"""


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--entry", default=str(LAB / "index.html"))
    parser.add_argument("--executable")
    parser.add_argument("--group", help="Optional category to isolate")
    parser.add_argument("--output", required=True, type=Path)
    args = parser.parse_args()
    args.output.mkdir(parents=True, exist_ok=True)
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=args.executable)
        page = browser.new_page(viewport={"width": 1240, "height": 1000})
        page.goto(entry(args.entry))
        groups = page.evaluate("[...new Set(AriaMotion.catalog.map(x => x.group))]")
        for group in ([args.group] if args.group else groups):
            page.evaluate(SHEET, group)
            path = args.output / (group.lower().replace(" ", "-") + ".jpg")
            page.locator("body > canvas").screenshot(path=path, quality=81)
            print("Rendered", path)
        browser.close()


if __name__ == "__main__":
    main()
