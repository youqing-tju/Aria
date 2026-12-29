"""Make a single numbered contact sheet using the real Atlas thumbnails."""

import argparse
from pathlib import Path
from playwright.sync_api import sync_playwright
from browser import DESKTOP, LAB, entry

LAYOUT = """() => {
  const gallery = document.querySelector("#gallery");
  const header = document.createElement("header");
  header.append(document.querySelector(".wordmark"));
  const title = document.createElement("h1");
  title.textContent = "Motion Lab";
  const legend = document.createElement("span");
  legend.textContent = "100 interactive studies    /    10 categories";
  header.append(title, legend);
  const board = document.createElement("div");
  board.append(header, gallery);
  board.className = "board";
  document.body.append(board);
  for (const img of gallery.querySelectorAll("img"))
    if (!img.complete || !img.naturalWidth) throw Error("Missing image");
  for (const label of gallery.querySelectorAll(".name"))
    if (label.scrollWidth > label.clientWidth + 1) throw Error("Clipped " + label.textContent);
}"""

CSS = """
.board { padding: 38px 48px 36px; width: 2400px; }
.board header { display: flex; align-items: center; gap: 20px; padding-bottom: 30px; }
.board h1, .board .wordmark { font: 650 46px/1.2 system-ui,sans-serif; letter-spacing: -2px; }
.board .wordmark { gap: 12px; }
.board .mark { width: 59px; height: 59px; }
.board header span { margin-left: auto; white-space: pre; font-size: 23px; color: var(--muted); }
.board .gallery { grid-template-columns: repeat(10,minmax(0,1fr)); gap: 18px 16px; }
.board .slot { border-radius: 10px; }
.board .caption { padding: 9px 0 0; gap: 9px; }
.board .caption::before, .board .pin, .board .hint { display: none; }
.board .title-set { padding: 0; min-width: 0; }
.board .name { font-size: 16px; line-height: 1.3; white-space: nowrap; }
.board .index { font-size: 14px; padding: 0; }
"""


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--entry", default=str(LAB / "index.html"))
    parser.add_argument("--executable")
    parser.add_argument("--output", type=Path, required=True)
    args = parser.parse_args()
    if args.output.exists():
        parser.error("Use a fresh output path")
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=args.executable)
        page = browser.new_page(viewport=DESKTOP)
        page.goto(entry(args.entry))
        page.click("#atlas")
        assert page.locator(".atlas img").count() == 100
        for index in range(0, 100, 4):
            page.locator(".atlas article").nth(index).evaluate("el => el.scrollIntoView({block:'center'})")
            page.wait_for_function("""i => [...document.querySelectorAll('.atlas img')].slice(i,i+4)
              .every(img => img.complete && img.naturalWidth > 0)""", arg=index)
        page.set_viewport_size({"width": 2440, "height": 2040})
        page.add_style_tag(content=CSS)
        page.evaluate(LAYOUT)
        page.locator(".board").screenshot(path=args.output, type="jpeg", quality=92)
        browser.close()


if __name__ == "__main__":
    main()
