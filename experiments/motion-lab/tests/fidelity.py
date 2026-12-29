"""Compare a recovered baseline HTML with the reviewed gallery in one browser build."""

import argparse
from playwright.sync_api import sync_playwright
from browser import DESKTOP, LAB, entry

# Match the six poses used by the design review. No interpolation of screenshots.
FRAMES = """async () => {
  const A = AriaMotion, frames = [];
  const canvas = document.createElement("canvas");
  canvas.width = 480;
  canvas.height = 300;
  const c = canvas.getContext("2d", {alpha:false});
  const hash = async b => Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", b)))
     .map(n => n.toString(16).padStart(2, "0")).join("");
  for (const s of A.catalog) {
    const id = s.id, palettes = Object.values(A.skins[id]);
    if (palettes.length < 2) throw Error(id + " needs two palettes");
    const setup = Object.fromEntries(Object.entries(s.parameters).map(([k,v]) => [k,v.initial]));
    for (const [index, skin] of palettes.slice(0,2).entries()) {
      const model = A.models.create(id, setup), cache = {};
      model.tune();
      let step = 0;
      for (const t of [0,5,10,19,32,null]) {
        if (t === 5) model.activate();
        if (t === null) model.advance(0,true);
        else while (step < t) { model.advance(1/60,false); step++; }
        c.save();
        A.views[id](c,model.state(),setup,skin,cache);
        c.restore();
        frames.push([id,index,t,await hash(c.getImageData(0,0,480,300).data)]);
      }
    }
  }
  return frames;
}"""

THUMBNAILS = """async () => Promise.all(Array.from(document.querySelectorAll('.atlas img'), async img => {
  const result = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(img.src));
  return [img.closest("article").querySelector(".caption").dataset.id,
    Array.from(new Uint8Array(result)).map(n => n.toString(16).padStart(2, "0")).join("")];
}))"""


def capture(browser, url):
    page = browser.new_page(viewport=DESKTOP)
    errors = []
    page.on("pageerror", lambda exc: errors.append(exc.stack))
    page.on("requestfailed", lambda req: errors.append(req.url))
    page.goto(entry(url))
    page.click("#list")
    ids = page.locator(".caption").evaluate_all("els => els.map(el => el.dataset.id)")
    assert ids and len(ids) == len(set(ids))
    assert not page.evaluate("Object.keys(AriaMotion.samples()).length")
    frames = page.evaluate(FRAMES)
    assert len(frames) == 12 * len(ids)
    page.click("#atlas")
    pictures = []
    for pose in ["highlights", "before", "middle", "after"]:
        if pose != "highlights":
            page.select_option("#pose", pose)
        for index in range(0, len(ids), 4):
            page.locator(".atlas article").nth(index).evaluate("el => el.scrollIntoView({block:'center'})")
            page.wait_for_function("""i => Array.from(document.querySelectorAll('.atlas img')).slice(i,i+4)
                .every(img => img.complete && img.naturalWidth === 328)""", arg=index)
        group = page.evaluate(THUMBNAILS)
        assert [item[0] for item in group] == ids
        pictures.extend([[pose, *item] for item in group])
    assert not errors, errors
    page.close()
    print("Captured", len(ids), "IDs,", len(frames), "rendered poses and", len(pictures), "Atlas frames", flush=True)
    return ids, frames, pictures


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--entry", default=str(LAB / "index.html"))
    parser.add_argument("--baseline", required=True)
    parser.add_argument("--executable")
    parser.add_argument("--engine", choices=("chromium", "firefox", "webkit"), default="chromium")
    args = parser.parse_args()
    with sync_playwright() as pw:
        browser = getattr(pw, args.engine).launch(executable_path=args.executable)
        print("Engine", args.engine, browser.version, flush=True)
        before = capture(browser, args.baseline)
        after = capture(browser, args.entry)
        browser.close()
    for key, original, current in zip(["ID", "renderer", "thumbnail"], before, after, strict=True):
        changes = [(x, y) for x, y in zip(original, current, strict=True) if x != y]
        assert not changes, (key, len(changes), changes[:2])
    print("PASS exact order, RGBA poses and Atlas encodings in all four modes")


if __name__ == "__main__":
    main()
